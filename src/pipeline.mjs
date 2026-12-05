import {BandFilter,FrameStream,FeatureScaler,features,signalQuality,quantize,quantizeA8,packTrits,resolveCandidates} from "./core.mjs";

export const FEATURE_VERSION="biotrit-features-v1";
export const PIPELINE_VERSION=1;

/** A synchronous streaming reference. The backend is optional and must be explicitly supplied. */
export class BioTritPipeline {
  constructor({rateHz,channels,window=256,hop=128,calibration=null,tau=.35,backend=null,policy={}}){
    if(!Array.isArray(channels)||!channels.length||new Set(channels.map(c=>c.id)).size!==channels.length||
      channels.some(c=>typeof c.id!=="string"||!c.id||!Number.isFinite(c.clipLevel)||c.clipLevel<=0))
      throw Error("invalid channel metadata");
    if(!Number.isFinite(tau)||tau<0)throw Error("invalid threshold");
    if(backend!==null&&(typeof backend.predict!=="function"||typeof backend.id!=="string"||!backend.id||
       backend.featureVersion!==FEATURE_VERSION))throw Error("incompatible backend");
    if(calibration!==null&&(calibration.featureVersion!==FEATURE_VERSION||typeof calibration.id!=="string"||!calibration.id||
      calibration.mean.length!==channels.length*6))throw Error("incompatible calibration");
    if(backend&&(!calibration||backend.calibrationId!==calibration.id))throw Error("backend requires matching calibration");
    this.channels=channels.map(c=>({...c}));
    this.filters=channels.map(c=>new BandFilter(rateHz,c.highHz,c.lowHz));
    this.frames=new FrameStream({channels:channels.length,rateHz,window,hop});
    this.rawFrames=new FrameStream({channels:channels.length,rateHz,window,hop});
    this.scaler=calibration?new FeatureScaler(calibration.mean,calibration.sd):null;
    this.calibrationId=calibration?.id??null;
    this.backend=backend;this.tau=tau;this.policy={...policy};
  }
  reset(){for(const f of this.filters)f.reset();this.frames.reset();this.rawFrames.reset();}
  push(index,samples){
    // Validate before mutating filters; a gap requires an explicit reset.
    const raw=this.rawFrames.push(index,samples);
    const frame=this.frames.push(index,this.filters.map((f,i)=>f.push(samples[i])));
    if(!frame)return null;
    const quality=raw.channels.map((v,i)=>({...signalQuality(v,this.channels[i].clipLevel),id:this.channels[i].id}));
    const vector=frame.channels.flatMap(features);
    const base={version:PIPELINE_VERSION,featureVersion:FEATURE_VERSION,startIndex:frame.startIndex,endIndex:frame.endIndex,rateHz:frame.rateHz,quality,features:vector};
    if(!this.scaler)return {...base,status:"uncalibrated"};
    const normalized=this.scaler.transform(vector);
    const t=quantize(normalized,this.tau),a=quantizeA8(normalized);
    const result={...base,calibrationId:this.calibrationId,normalized,ternary:{...t,packed:packTrits(t.trits)},int8:a};
    if(quality.some(q=>q.flat||q.clipFraction>.05))return {...result,status:"poor_signal"};
    if(!this.backend)return {...result,status:"no_model"};
    const candidates=this.backend.predict({features:normalized,ternary:t,int8:a,featureVersion:FEATURE_VERSION,calibrationId:this.calibrationId});
    if(!Array.isArray(candidates))throw Error("backend must return candidate array");
    return {...result,backendId:this.backend.id,decision:resolveCandidates(candidates,this.policy),status:"decoded"};
  }
}
