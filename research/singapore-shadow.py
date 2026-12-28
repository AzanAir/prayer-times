"""Recompute both parts of the one-shadow rule with and without refraction."""
from datetime import date,timedelta
from pathlib import Path
import hashlib,sys
import numpy as np
from skyfield.api import load,load_file,wgs84
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
observer=eph['earth']+wgs84.latlon(1.28967,103.85007)
ts=load.timescale(builtin=True)
days=[date(2023,1,1)+timedelta(days=i) for i in range(1826)]
base=ts.utc(*zip(*[(d.year,d.month,d.day) for d in days]))
def observe(t):
    return observer.at(base+t/1440).observe(eph['sun']).apparent()
def solve(t,f):
    for _ in range(6):
        error=f(t)
        if abs(error).max()<1e-8:return t
        t=t-error/(f(t+.1)-error)*.1
    raise ArithmeticError()
noon=solve(np.full(len(days),305.),lambda t:observe(t).hadec()[0].degrees)
def shadow(**kw):
    alt=observe(noon).altaz(**kw)[0].radians
    angle=np.arctan(1/(1+1/np.tan(alt)))
    return solve(noon+210,lambda t:observe(t).altaz(**kw)[0].radians-angle)+480
models=[shadow(),shadow(temperature_C='standard'),shadow(temperature_C=30.,pressure_mbar=1010.)]
for d,*row in zip(days,*models):
    print(d,*[round(float(x),7) for x in row],sep=',')
