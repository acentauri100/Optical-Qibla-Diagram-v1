"""Independent solar position check against the DE421 BSP with Skyfield."""
import sys,json,subprocess,random,math,datetime as dt,os
from pathlib import Path
from skyfield.api import load,load_file,wgs84
import skyfield_data
P=Path(__file__).resolve().parent
e=load_file(os.environ.get('DE421_PATH',str(Path(skyfield_data.__file__).parent/'data'/'de421.bsp')))
ts=load.timescale(builtin=True);rng=random.Random(421);rows=[]
for _ in range(520):
 day=dt.datetime(2000,1,2,tzinfo=dt.timezone.utc)+dt.timedelta(seconds=rng.uniform(0,50*365.24*86400))
 lat=rng.uniform(-75,75);lon=rng.uniform(-180,180);h=rng.uniform(0,2500)
 obs=e['earth']+wgs84.latlon(lat,lon,elevation_m=h)
 alt,az,_=obs.at(ts.from_datetime(day)).observe(e['sun']).apparent().altaz()
 if not 8<=alt.degrees<=80:continue
 rows.append(dict(t=day.timestamp()*1000,lat=lat,lon=lon,h=h,az_direct=az.degrees,alt_direct=alt.degrees))
src="const A=require('./astronomy'),S=A.create(require('./de421_solar_6h.json'));let r=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(JSON.stringify(r.map(o=>S.solar(o.t,o.lat,o.lon,o.h))));"
out=json.loads(subprocess.check_output(['node','-e',src],input=json.dumps(rows).encode(),cwd=P))
def wrap(x):return (x+180)%360-180
azerr=[abs(wrap(a['az_direct']-b['az']))*3600 for a,b in zip(rows,out)]
alterr=[abs(a['alt_direct']-b['alt'])*3600 for a,b in zip(rows,out)]
report={'count':len(rows),'altitude_filter_deg':[8,80],'azimuth_max_arcsec':max(azerr),'azimuth_mae_arcsec':sum(azerr)/len(rows),'altitude_max_arcsec':max(alterr),'altitude_mae_arcsec':sum(alterr)/len(rows),'kernel':'DE421 direct topocentric Skyfield WGS84 apparent altitude (no refraction). Comparison includes topocentric approximation.'}
(P/'test_ephemeris_results.json').write_text(json.dumps(report,indent=2))
print(report)
