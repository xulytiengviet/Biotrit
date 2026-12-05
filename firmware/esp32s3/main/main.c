#include <stdint.h>
#include <stdbool.h>
#include "sdkconfig.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/uart.h"
#include "esp_timer.h"
#include "esp_err.h"
#include "esp_adc/adc_oneshot.h"
#include "bt2.h"
#define RATE 1000u
#define PERIOD_US 1000u
void app_main(void){
    // Bench only. UART0 is a binary link; boot logs may precede frames.
    const uart_config_t uart={.baud_rate=921600,.data_bits=UART_DATA_8_BITS,.parity=UART_PARITY_DISABLE,.stop_bits=UART_STOP_BITS_1,.flow_ctrl=UART_HW_FLOWCTRL_DISABLE,.source_clk=UART_SCLK_DEFAULT};
    ESP_ERROR_CHECK(uart_param_config(UART_NUM_0,&uart));
    ESP_ERROR_CHECK(uart_driver_install(UART_NUM_0,1024,4096,0,NULL,0));
#if CONFIG_BIOTRIT_BENCH_ADC
    adc_oneshot_unit_handle_t adc;
    const adc_oneshot_unit_init_cfg_t init={.unit_id=ADC_UNIT_1};
    const adc_oneshot_chan_cfg_t cfg={.atten=ADC_ATTEN_DB_12,.bitwidth=ADC_BITWIDTH_12};
    ESP_ERROR_CHECK(adc_oneshot_new_unit(&init,&adc));
    ESP_ERROR_CHECK(adc_oneshot_config_channel(adc,ADC_CHANNEL_0,&cfg));
#endif
    uint32_t seq=0;int64_t deadline=esp_timer_get_time();uint8_t frame[32];
    for(;;){
        int64_t now=esp_timer_get_time();
        if(now<deadline){vTaskDelay(1);continue;}
        // Report missed nominal sample slots by advancing sequence; no fake samples.
        uint64_t missed=(uint64_t)(now-deadline)/PERIOD_US;
        seq+=(uint32_t)missed;deadline+=(int64_t)(missed+1)*PERIOD_US;
        int32_t raw;
#if CONFIG_BIOTRIT_BENCH_ADC
        int value=0;if(adc_oneshot_read(adc,ADC_CHANNEL_0,&value)!=ESP_OK){seq++;continue;}raw=value;
        const uint8_t synthetic=0;
#else
        raw=(int32_t)(seq%200u)-100;
        const uint8_t synthetic=1;
#endif
        uint64_t stamp=(uint64_t)esp_timer_get_time();
        size_t n=bt2_encode(frame,sizeof frame,seq++,stamp,RATE,&raw,1,synthetic);
        // UART driver can block; next iteration accounts for missed deadlines.
        if(n) (void)uart_write_bytes(UART_NUM_0,frame,n);
    }
}
