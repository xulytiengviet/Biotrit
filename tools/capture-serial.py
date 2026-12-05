"""Optional pyserial; local bench capture, no automatic upload."""
import argparse
import time
from pathlib import Path
def main():
    p=argparse.ArgumentParser()
    p.add_argument("port")
    p.add_argument("output",type=Path)
    p.add_argument("--seconds",type=float,default=10)
    a=p.parse_args()
    if not 0<a.seconds<=3600: p.error("seconds must be >0 and <=3600")
    import serial
    with serial.Serial(a.port,921600,timeout=.1) as s,a.output.open("xb") as f:
        end=time.monotonic()+a.seconds
        while time.monotonic()<end:
            f.write(s.read(4096))
if __name__=="__main__": main()
