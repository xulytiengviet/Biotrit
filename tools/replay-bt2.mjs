import {createReadStream} from "node:fs";
import {BT2Stream,ESP32Adapter,feedPipeline} from "../src/hardware.mjs";
import {BioTritPipeline} from "../src/pipeline.mjs";
const file=process.argv[2];
if(!file)throw Error("usage: node tools/replay-bt2.mjs capture.bt2 [--allow-synthetic]");
const parser=new BT2Stream(),adapter=new ESP32Adapter({rateHz:1000,scale:[1],offset:[0],unit:"count",allowSynthetic:process.argv.includes("--allow-synthetic"),maxJitterUs:1500});
const pipeline=new BioTritPipeline({rateHz:1000,channels:[{id:"bench",highHz:20,lowHz:200,clipLevel:4095}],window:256,hop:128});
let frames=0,windows=0,rejected=0,gaps=0;
for await(const chunk of createReadStream(file)){for(const p of parser.push(chunk)){frames++;const b=adapter.push(p);if(b.status!=="ok"){rejected++;continue;}if(b.discontinuity)gaps++;windows+=feedPipeline(pipeline,b).length;}}
console.log(JSON.stringify({frames,windows,rejected,gaps,crcOrFormatErrors:parser.errors,discardedBytes:parser.discarded,trailingBytes:parser.buf.length,status:"no model; bench replay only"}));
if(!frames||parser.errors||rejected||parser.buf.length)process.exitCode=1;
