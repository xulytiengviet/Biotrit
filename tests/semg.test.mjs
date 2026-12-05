import assert from "node:assert/strict";
import {SEMGAdapter} from "../src/semg.mjs";
import {BioTritPipeline} from "../src/pipeline.mjs";
import {feedPipeline} from "../src/hardware.mjs";
const a=new SEMGAdapter({rateHz:1000,channelIds:["c"],scale:[2],offset:[1],unit:"count"});
const p=new BioTritPipeline({rateHz:1000,channels:[{id:"c",highHz:20,lowHz:200,clipLevel:100}],window:4,hop:2});
let windows=[];for(let i=0;i<10;i++){if(i===4)continue;const b=a.push({sampleIndex:i,timeUs:i*1000,raw:[i]});if(i===5)assert.equal(b.missingSamples,1);windows.push(...feedPipeline(p,b));}
assert.equal(windows.length,2);assert.equal(windows[0].segment,0);assert.equal(windows[1].segment,1);assert.equal(a.push({sampleIndex:9,timeUs:9000,raw:[1]}).status,"rejected");assert.throws(()=>a.push({sampleIndex:10,timeUs:10000,raw:[NaN]}));console.log("PASS sEMG ingress / gap reset");
