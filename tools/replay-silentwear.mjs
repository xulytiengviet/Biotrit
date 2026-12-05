import {createReadStream} from "node:fs";
import {readFile} from "node:fs/promises";
import {createInterface} from "node:readline";
import {parseSilentWearRow,feedPipeline} from "../src/hardware.mjs";
import {SEMGAdapter} from "../src/semg.mjs";
import {BioTritPipeline} from "../src/pipeline.mjs";
const [file,configPath]=process.argv.slice(2);if(!file||!configPath)throw Error("usage: node tools/replay-silentwear.mjs export.jsonl config.json");
const c=JSON.parse(await readFile(configPath,"utf8"));
const adapter=new SEMGAdapter({rateHz:c.rateHz,channelIds:c.columns,scale:c.scale,offset:c.offset,unit:c.unit,source:"silentwear-replay"});
const pipeline=new BioTritPipeline({rateHz:c.rateHz,channels:c.columns.map((id,i)=>({id,highHz:c.highHz,lowHz:c.lowHz,clipLevel:c.clipLevel[i]})),window:c.window,hop:c.hop});
let rows=0,windows=0,gaps=0;
for await(const line of createInterface({input:createReadStream(file),crlfDelay:Infinity})){
 if(!line.trim())continue;
 const r=parseSilentWearRow(JSON.parse(line),c);const b=adapter.push({sampleIndex:r.sampleIndex,timeUs:r.timeUs,raw:r.raw});
 if(b.status!=="ok")throw Error("invalid replay sequence");
 if(b.discontinuity)gaps++;windows+=feedPipeline(pipeline,b).length;rows++;
}
if(!rows)throw Error("empty replay");console.log(JSON.stringify({rows,windows,gaps,source:"silentwear-replay",status:"no_model",gold:false}));
