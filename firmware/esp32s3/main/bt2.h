#ifndef BIOTRIT_BT2_H
#define BIOTRIT_BT2_H
#include <stdint.h>
#include <stddef.h>
static inline void bt2_le32(uint8_t *p,uint32_t v){for(unsigned i=0;i<4;i++)p[i]=(uint8_t)(v>>(8*i));}
static inline uint32_t bt2_crc(const uint8_t *p,size_t n){uint32_t c=UINT32_C(0xffffffff);for(size_t i=0;i<n;i++){c^=p[i];for(unsigned j=0;j<8;j++)c=(c>>1)^((c&1)?UINT32_C(0xedb88320):0);}return c^UINT32_C(0xffffffff);}
static inline size_t bt2_encode(uint8_t *out,size_t cap,uint32_t seq,uint64_t us,uint32_t rate,const int32_t *raw,uint8_t n,uint8_t synthetic){
 if(!out||!raw||n<1||n>32||synthetic>1||rate<1||rate>192000||cap<28u+4u*n)return 0;
 out[0]=66;out[1]=84;out[2]=50;out[3]=33;out[4]=1;out[5]=synthetic;out[6]=n;out[7]=0;
 bt2_le32(out+8,seq);bt2_le32(out+12,(uint32_t)us);bt2_le32(out+16,(uint32_t)(us>>32));bt2_le32(out+20,rate);
 for(unsigned i=0;i<n;i++)bt2_le32(out+24+4*i,(uint32_t)raw[i]);
 size_t len=28u+4u*n;bt2_le32(out+len-4,bt2_crc(out,len-4));return len;
}
#endif
