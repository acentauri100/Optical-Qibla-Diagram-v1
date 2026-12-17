/* SamawatLab Optical V1. Local ephemeris derived from JPL DE421 (Skyfield). */
(function(root){
'use strict';
const D=Math.PI/180,AU=149597870.7, norm=x=>((x%360)+360)%360, wrap=x=>norm(x+180)-180, sin=x=>Math.sin(x*D),cos=x=>Math.cos(x*D), atan=(y,x)=>Math.atan2(y,x)/D;
const angle=(x,p=2,signed=false)=>{if(!Number.isFinite(x))return '—';let f=10**p,t=Math.round(Math.abs(x)*3600*f);if(!signed&&t===360*3600*f)t=0;let a=Math.floor(t/(3600*f)),m=Math.floor(t/(60*f))%60,s=(t%(60*f))/f;return (x<0?'−':'')+String(a).padStart(2,'0')+'°'+String(m).padStart(2,'0')+'′'+s.toFixed(p).padStart(p?3+p:2,'0').replace('.',',')+'″';};
function parseCoord(s,lat){s=String(s).trim().toUpperCase().replace(/,/g,'.').replace(/[−–]/g,'-');let dir=s.match(/(LU|LS|BT|BB|N|S|E|W)$/);if(dir){s=s.slice(0,dir.index).trim();if(!(lat?['LU','LS','N','S']:['BT','BB','E','W']).includes(dir[0]))throw Error('Arah koordinat tidak sesuai.')}
 let a=s.replace(/[°º′'″":\s]+/g,' ').trim().split(' ');if(a.length>3||a.some(x=>!/^[-+]?\d+(\.\d+)?$/.test(x)))throw Error('Koordinat tidak valid. Contoh: 6°59′05″ LS.');let v=a.map(Number);if(v.slice(1).some(x=>x<0||x>=60)||dir&&v[0]<0)throw Error('Menit/detik harus 0–<60; arah menentukan tanda.');let x=(Math.abs(v[0])+(v[1]||0)/60+(v[2]||0)/3600)*(dir?['LS','BB','S','W'].includes(dir[0])?-1:1:a[0].startsWith('-')?-1:1);if(Math.abs(x)>(lat?89.999999:180))throw Error('Koordinat di luar batas; kutub tepat tidak didukung.');return x;}
function coord(v,lat,p=3){return angle(Math.abs(v),p,true)+' '+(lat?v<0?'LS':'LU':v<0?'BB':'BT')}
function qibla(lat,lon,kLat=21.4225111111,kLon=39.8262027778){let e=cos(kLat)*sin(kLon-lon),n=cos(lat)*sin(kLat)-sin(lat)*cos(kLat)*cos(kLon-lon);if(Math.hypot(e,n)<1e-9)throw Error('Arah kiblat tidak unik pada lokasi Kakbah/antipoda.');return norm(atan(e,n));}
function create(ep){
 const ss=ep.samples, start=ep.start_ms, step=ep.step_ms;
 function sky(t){let f=(t-start)/step,i=Math.floor(f),u=f-i;if(!Number.isFinite(t)||i<1||i>=ss.length-2||t<Date.UTC(2000,0,1)||t>=Date.UTC(2051,0,1))throw Error('Waktu di luar tabel DE421, gunakan UTC 2000–2050.');
  function interp(k,ang){let [a,b,c,d]=[ss[i-1][k],ss[i][k],ss[i+1][k],ss[i+2][k]];if(ang){a=b+wrap(a-b);c=b+wrap(c-b);d=c+wrap(d-c);}let v=b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));return ang?norm(v):v;}
  return {ra:interp(0,true),dec:interp(1,false),dist:interp(2,false),gast:interp(3,true)};
 }
 function solar(t,lat,lon,elev=0){if(![lat,lon,elev].every(Number.isFinite)||Math.abs(lat)>=90||Math.abs(lon)>180||elev< -500||elev>9000)throw Error('Koordinat atau elevasi tidak valid.');let s=sky(t),H=wrap(s.gast+lon-s.ra),r=s.dist*AU;
 // Project geocentric apparent vector into WGS84 observer's ENU frame, subtract observer vector.
 let ecc2=0.00669437999014,N=6378.137/Math.sqrt(1-ecc2*sin(lat)**2),rho=(N+elev/1000)*cos(lat),z=(N*(1-ecc2)+elev/1000)*sin(lat);
 let e=-r*cos(s.dec)*sin(H),n=r*(cos(lat)*sin(s.dec)-sin(lat)*cos(s.dec)*cos(H))-(z*cos(lat)-rho*sin(lat)),u=r*(sin(lat)*sin(s.dec)+cos(lat)*cos(s.dec)*cos(H))-(rho*cos(lat)+z*sin(lat));
 let alt=atan(u,Math.hypot(e,n)),az=norm(atan(e,n)),ref=alt>0&&alt<89.9?Math.max(0,1.02/(60*Math.tan((alt+10.3/(alt+5.11))*D))):0;
 return {...s,H,az,alt,apparentAlt:alt+ref};
 }
 function solution(t,lat,lon,elev,kLat,kLon,shadowAngle){let s=solar(t,lat,lon,elev),q=qibla(lat,lon,kLat,kLon),b=norm(s.az+180),heading=norm(b-shadowAngle),relative=norm(q-heading);let t0=Math.max(Date.UTC(2000,0,1),t-1000),t1=Math.min(Date.UTC(2051,0,1)-1,t+1000);return {...s,q,shadowTrue:b,heading,relative,north:norm(-heading),clockRate:Math.abs(wrap(solar(t1,lat,lon,elev).az-solar(t0,lat,lon,elev).az))*1000/(t1-t0)};}
 return {sky,solar,solution};
}
const api={create,norm,wrap,angle,coord,parseCoord,qibla};if(typeof module==='object'&&module.exports)module.exports=api;else root.Astro=api;
})(typeof globalThis!=='undefined'?globalThis:this);
