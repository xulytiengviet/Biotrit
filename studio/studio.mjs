import {BandFilter,quantize,packTrits} from "../src/core.mjs";
const f=new BandFilter(1000,5,200),x=Array.from({length:400},(_,i)=>f.push(.7*Math.sin(i*.13)+.22*Math.sin(i*.71)));
const tau=document.querySelector("#tau"),c=document.querySelector("#plot"),g=c.getContext("2d"),stats=document.querySelector("#stats");
function draw(){const t=Number(tau.value),q=quantize(x,t);document.querySelector("#value").value=t.toFixed(3);g.clearRect(0,0,c.width,c.height);for(const [series,color] of [[x,"#60a5fa"],[q.trits,"#5eead4"]]){g.beginPath();g.strokeStyle=color;series.forEach((v,i)=>{const px=i*c.width/(series.length-1),py=c.height/2-v*100;i?g.lineTo(px,py):g.moveTo(px,py)});g.stroke()}stats.textContent=JSON.stringify({source:"synthetic",samples:x.length,scale:q.scale,mse:q.mse,zeroFraction:q.zeroFraction,packedBytes:packTrits(q.trits).length},null,2)}
tau.addEventListener("input",draw);draw();
