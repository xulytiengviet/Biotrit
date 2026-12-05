// Generic sEMG ingress; acquisition electronics and clock alignment are external.
export class SEMGAdapter {
  constructor({rateHz,channelIds,scale,offset,unit,source="semg-external",maxJitterUs=500}){
    if(!Number.isInteger(rateHz)||rateHz<1||rateHz>192000||!Array.isArray(channelIds)||!channelIds.length||channelIds.length>32||new Set(channelIds).size!==channelIds.length||channelIds.some(v=>typeof v!=="string"||!v)||!Array.isArray(scale)||!Array.isArray(offset)||scale.length!==channelIds.length||offset.length!==scale.length||scale.some(v=>!Number.isFinite(v)||v===0)||offset.some(v=>!Number.isFinite(v))||typeof unit!=="string"||!unit||typeof source!=="string"||!source||!Number.isFinite(maxJitterUs)||maxJitterUs<0)throw Error("explicit sEMG metadata required");
    Object.assign(this,{rateHz,channelIds:[...channelIds],scale:[...scale],offset:[...offset],unit,source,maxJitterUs});this.last=null;this.segment=0;
  }
  push({sampleIndex,timeUs,raw}){
    if(!Number.isSafeInteger(sampleIndex)||sampleIndex<0||!Number.isFinite(timeUs)||timeUs<0||!Array.isArray(raw)||raw.length!==this.channelIds.length||raw.some(x=>!Number.isFinite(x)))throw Error("invalid sEMG sample");
    const samples=raw.map((x,i)=>x*this.scale[i]+this.offset[i]);if(samples.some(x=>!Number.isFinite(x)))throw Error("invalid scaled sample");
    let discontinuity=null,missingSamples=null;
    if(this.last){const d=sampleIndex-this.last.sampleIndex,dt=timeUs-this.last.timeUs;if(d<=0||dt<=0)return {status:"rejected",reason:"duplicate_or_reorder"};if(d>1){discontinuity="sample_gap";missingSamples=d-1;}if(Math.abs(dt-d*1e6/this.rateHz)>this.maxJitterUs)discontinuity=discontinuity||"clock_discontinuity";if(discontinuity)this.segment++;}
    this.last={sampleIndex,timeUs};return {status:"ok",source:this.source,unit:this.unit,rateHz:this.rateHz,segment:this.segment,discontinuity,missingSamples,rows:[{sampleIndex,timeUs,raw:[...raw],samples}]};
  }
}
