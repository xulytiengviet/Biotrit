#include "../firmware/esp32s3/main/bt2.h"
#include <assert.h>
#include <stdio.h>
int main(void){uint8_t b[36];int32_t raw[]={INT32_MIN,INT32_MAX};size_t n=bt2_encode(b,sizeof b,42,123456,1000,raw,2,1);assert(n==36);assert(bt2_crc((const uint8_t*)"123456789",9)==0xcbf43926u);assert(bt2_encode(b,4,42,1,1000,raw,2,1)==0);for(size_t i=0;i<n;i++)printf("%02x",b[i]);puts("");return 0;}
