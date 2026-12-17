"""Generate apparent geocentric solar RA/Dec, range and GAST using real DE421."""
import datetime as dt, json, hashlib, os
from pathlib import Path
import numpy as np
import skyfield_data, skyfield
from skyfield.api import load, load_file
P=Path(__file__).resolve().parent
kernel=Path(os.environ.get('DE421_PATH',str(Path(skyfield_data.__file__).parent/'data'/'de421.bsp')))
e=load_file(str(kernel)); ts=load.timescale(builtin=True)
start=dt.datetime(1999,12,29,tzinfo=dt.timezone.utc); end=dt.datetime(2051,1,4,tzinfo=dt.timezone.utc)
step=21600; n=int((end-start).total_seconds()/step)+1
rows=[]
for k in range(0,n,4096):
 dates=[start+dt.timedelta(seconds=i*step) for i in range(k,min(k+4096,n))]
 t=ts.from_datetimes(dates)
 a=e['earth'].at(t).observe(e['sun']).apparent()
 ra,dec,d=a.radec(epoch='date')
 rows.extend(np.round(np.column_stack([ra.hours*15,dec.degrees,d.au,t.gast*15]),9).tolist())
 print(k,len(rows),flush=True)
data={'kernel':'JPL DE421','kernel_sha256':hashlib.sha256(kernel.read_bytes()).hexdigest(),'source':'Skyfield apparent geocentric equator/equinox of date; Greenwich apparent sidereal time','skyfield':skyfield.__version__,'start_ms':int(start.timestamp()*1000),'step_ms':step*1000,'supported_local_dates':['2000-01-01','2050-12-31'],'columns':['ra_deg','dec_deg','distance_au','gast_deg'],'samples':rows}
(P/'de421_solar_6h.json').write_text(json.dumps(data,separators=(',',':')),encoding='utf8')
print(len(rows),'samples')
