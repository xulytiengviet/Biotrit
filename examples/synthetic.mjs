import { BandFilter,FrameStream,features,FeatureScaler,quantize,packTrits } from "../src/core.mjs";
const stream=new FrameStream({channels:2,rateHz:1000,window:256,hop:128}),filters=[new BandFilter(1000,20,200),new BandFilter(1000,1,50)],rows=[];
for(let i=0;i<2048;i++){const raw=[Math.sin(i*.31),.3*Math.cos(i*.07)];const frame=stream.push(i,raw.map((v,j)=>filters[j].push(v)));if(frame)rows.push(frame.channels.flatMap(features))}
const scaler=FeatureScaler.fit(rows.slice(0,8));const q=quantize(scaler.transform(rows.at(-1)));
console.log(JSON.stringify({source:"synthetic oscillator, not speech",windows:rows.length,dimensions:q.trits.length,packedBytes:packTrits(q.trits).length,mse:q.mse,zeroFraction:q.zeroFraction},null,2));
