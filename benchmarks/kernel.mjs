import {dotW158A8,packTrits,unpackTrits} from "../src/core.mjs";
const n=32768,w=Int8Array.from({length:n},(_,i)=>i%3-1),a=Int8Array.from({length:n},(_,i)=>i%255-127),loops=100;
for(let i=0;i<10;i++)dotW158A8(w,a);
let checksum=0;const start=performance.now();for(let i=0;i<loops;i++)checksum+=dotW158A8(w,a);const elapsed=performance.now()-start;const packed=packTrits(w);if(unpackTrits(packed,n).some((v,i)=>v!==w[i]))throw Error("roundtrip");console.log(JSON.stringify({source:"synthetic kernel only",runtime:process.version,n,loops,ms:elapsed,checksum,packedBytes:packed.length},null,2));
