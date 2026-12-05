import assert from "node:assert/strict";
import {BioTritPipeline,FEATURE_VERSION} from "../src/pipeline.mjs";
const channels=[{id:"s1",highHz:0,lowHz:100,clipLevel:10}];
const config={rateHz:1000,channels,window:4,hop:2};
function frame(p,values=[1,-1,1,-1]){let f;values.forEach((v,i)=>f=p.push(i,[v]));return f}
assert.equal(frame(new BioTritPipeline(config)).status,"uncalibrated");
const calibration={id:"fixture-only",featureVersion:FEATURE_VERSION,mean:Array(6).fill(0),sd:Array(6).fill(1)};
assert.equal(frame(new BioTritPipeline({...config,calibration})).status,"no_model");
assert.equal(frame(new BioTritPipeline({...config,calibration}),[1,1,1,1]).status,"poor_signal");
const backend={id:"test-double",featureVersion:FEATURE_VERSION,calibrationId:calibration.id,predict:()=>[{code:"fixture",confidence:.9}]};
const p=new BioTritPipeline({...config,calibration,backend});
assert.equal(frame(p).decision.status,"accepted");
assert.throws(()=>p.push(5,[1]),/gap/);
assert.equal(p.push(4,[1]),null);
p.reset();assert.equal(frame(p).decision.code,"fixture");
assert.throws(()=>new BioTritPipeline({...config,backend}),/calibration/);
console.log("PASS 8 pipeline assertions (test-double, no trained model)");
