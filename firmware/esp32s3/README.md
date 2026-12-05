# ESP32-S3 bench firmware
ESP-IDF 5.4.x, target esp32s3. Default source synthetic sawtooth; optional menuconfig BioTrit bench ADC uses ADC1 channel 0 and is strictly for non-human signal generators. No human electrodes or direct body connection. No patient monitoring. No PSRAM required by this code; actual memory footprint and timing must be measured.
```sh
idf.py set-target esp32s3
idf.py build
idf.py -p PORT flash
```
UART0 921600 8N1, BT2 binary stream (not text monitor). Capture raw serial bytes with a binary-capable tool; boot output can precede valid frames. Do not use terminal logging that changes newline or encodings. Use host parser or capture.py. Actual rate is subject to FreeRTOS scheduling and UART backpressure. Sequence gaps indicate skipped nominal slots; timestamps reflect actual captures. Not DMA, not clinical AFE, not verified on board. For production sEMG use certified/independently reviewed isolated acquisition and external AFE; use hardware-timed sampling, anti-aliasing and clock validation.
