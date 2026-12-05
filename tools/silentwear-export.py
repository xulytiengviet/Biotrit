"""Export upstream HDF table to local NDJSON; optional pandas/PyTables.
No data download, no label translation, no GOLD designation."""
import argparse
import json
from pathlib import Path
import re
import math

def main():
    p=argparse.ArgumentParser()
    p.add_argument("input",type=Path)
    p.add_argument("output",type=Path)
    p.add_argument("--channels",nargs="+",required=True)
    p.add_argument("--rate-hz",type=int,required=True)
    p.add_argument("--key",default="emg")
    a=p.parse_args()
    if not 1<=a.rate_hz<=192000 or not 1<=len(a.channels)<=16 or len(set(a.channels))!=len(a.channels) or any(not re.fullmatch(r"Ch_[0-9]+",c) for c in a.channels):
        p.error("explicit raw channels and valid source rate required")
    import pandas as pd
    # Only open trusted upstream HDF files; pandas may deserialize objects.
    df=pd.read_hdf(a.input,key=a.key)
    cols=a.channels+["Label_int","Label_str"]
    if not set(cols)<=set(df.columns): raise ValueError("missing columns")
    if a.input.resolve()==a.output.resolve(): raise ValueError("input equals output")
    # preserve source index gaps where it is a contiguous integer timeline.
    if len(df)==0: raise ValueError("empty recording")
    idx=list(df.index)
    if any(not isinstance(v,int) for v in idx) or any(y<=x for x,y in zip(idx,idx[1:])): raise ValueError("integer increasing sample index required; inspect upstream index")
    with a.output.open("x",encoding="utf-8") as out:
        for i,vals in zip(idx,df[cols].itertuples(index=False,name=None)):
            values=[float(v) for v in vals[:-2]]
            label=float(vals[-2])
            if not all(map(math.isfinite,values)) or not math.isfinite(label) or not label.is_integer() or not isinstance(vals[-1],str): raise ValueError("invalid raw values or labels")
            row=dict(zip(a.channels,values))
            row.update(sampleIndex=i-idx[0],Label_int=int(label),Label_str=vals[-1])
            out.write(json.dumps(row,ensure_ascii=False,allow_nan=False)+"\n")
if __name__=="__main__": main()
