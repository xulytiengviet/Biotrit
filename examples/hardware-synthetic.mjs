import {encodeBT2,BT2Stream,ESP32Adapter,feedPipeline} from "../src/hardware.mjs";
import {BioTritPipeline} from "../src/pipeline.mjs";
const parser=new BT2Stream(),adapter=new ESP32Adapter({rateHz:1000,scale:[1],offset:[0],unit:"count",allowSynthetic:true});
const pipeline=new BioTritPipeline({rateHz:1000,channels:[{id:"bench",highHz:20,lowHz:200,clipLevel:4095}],window:128,hop:64});
let windows=0,gaps=0;for(let i=0;i<512;i++){if(i===256)continue;const b=encodeBT2({seq:i,timeUs:i*1000,rateHz:1000,raw:[i%200-100],synthetic:true});for(const p of [...parser.push(b.slice(0,7)),...parser.push(b.slice(7))]){const block=adapter.push(p);if(block.discontinuity)gaps++;windows+=feedPipeline(pipeline,block).length;}}
if(gaps!==1||windows!==5)throw Error("unexpected gap/window count "+JSON.stringify({gaps,windows}));
console.log(JSON.stringify({source:"synthetic only",gaps,windows,model:"none"}));
