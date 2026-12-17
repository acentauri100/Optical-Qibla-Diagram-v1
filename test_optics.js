const assert=require('assert'),O=require('./optics'),A=require('./astronomy'),ep=require('./de421_solar_6h.json'),S=A.create(ep),AR=require('./vendor/aruco').AR,tags=require('./board_tags.json'),det=new AR.Detector({dictionaryName:'ARUCO_MIP_36h12',maxHammingDistance:3});
function image({angle=132,length=53,width=4,projective=true,contrast=110,second=null,noShadow=false,missing=null,noise=5}={}){
 let w=720,h=650,C=[{x:148,y:80},{x:590,y:113},{x:626,y:552},{x:106,y:593}],straight=[{x:120,y:85},{x:600,y:85},{x:600,y:565},{x:120,y:565}],H=O.homography(O.TAGS,projective?C:straight),G=O.homography(projective?C:straight,O.TAGS),a=new Uint8ClampedArray(w*h*4),v=O.vec(angle),v2=second===null?null:O.vec(second),seed=42;
 function rng(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let p=O.project(G,x,y),{x:u,y:b}=p,g=236+(u*.07+b*.02);if(Math.abs(u)>91||Math.abs(b)>91)g=180;
 for(let tag of tags){if(tag.id===missing)continue;let q=u-tag.center[0],r=b-tag.center[1];if(Math.abs(q)<9&&Math.abs(r)<9){let j=Math.floor((q+9)/2.25),i=Math.floor((r+9)/2.25);g=j===0||i===0||j===7||i===7?18:tag.code[(i-1)*6+j-1]==='1'?248:18;}}
 function line(v){let l=u*v.x+b*v.y,d=Math.abs(-v.y*u+v.x*b);return l>=0&&l<=length&&d<=width/2?Math.min(1,(width/2-d)/.45):0;}
 if(Math.hypot(u,b)<3.2)g=30; else if(!noShadow)g-=contrast*Math.max(line(v),v2?line(v2):0);
 g+=noise*(rng()-.5);let k=(y*w+x)*4;a[k]=a[k+1]=a[k+2]=g;a[k+3]=255;}
 return {image:{width:w,height:h,data:a},H,G};
}
let report=[];
for(let a of [0,11.5,43,89,132,178,227.2,270,314,357.5])for(let l of [25,45,65,95]){let sim=image({angle:a,length:l}),r=O.detect(sim.image,det);assert(r.cal,r.message);let m=O.shadow(O.rectify(sim.image,r.cal));assert(m.ok,a+' '+l+' '+m.message);let err=Math.abs(A.wrap(m.angle-a));report.push({angle:a,length:l,measured:m.angle,visible:mm(m.length),err,markerRMS:r.cal.rms,clipped:m.clipped});assert(err<1.35,JSON.stringify(report.at(-1)));if(l>73)assert(m.clipped);}
function mm(x){return x}
for(let opts of [{noShadow:true},{second:220,length:60},{contrast:8}]){let z=image(opts),r=O.detect(z.image,det);assert(r.cal);assert(!O.shadow(O.rectify(z.image,r.cal)).ok,'should reject '+JSON.stringify(opts));}
let miss=O.detect(image({missing:20}).image,det);assert(!miss.cal);
let sim=image({angle:104,length:55}),points=O.TAGS.map(p=>O.project(sim.H,p.x,p.y)),mcal=O.calibrate(points);assert(O.shadow(O.rectify(sim.image,mcal)).ok);assert.throws(()=>O.calibrate([points[0],points[3],points[2],points[1]]));
assert(Math.abs(A.qibla(-6.98472222,110.44638889)-294.494194)<.001);
assert.equal(A.angle(294+54/60+23.22/3600),'294°54′23,22″');
let t=Date.parse('2026-12-17T02:00:00Z'),s=S.solar(t,-6.9847222,110.4463889),head=40,shadow=A.norm(s.az+180-head),sol=S.solution(t,-6.9847222,110.4463889,0,21.422511111,39.8262027778,shadow);assert(Math.abs(A.wrap(sol.heading-head))<1e-8);
console.log('40 synthetic cases max',Math.max(...report.map(x=>x.err)),'MAE',report.reduce((a,b)=>a+b.err,0)/report.length);
console.log('PASS: rejection, calibration, qibla, DE421 solution');
require('fs').writeFileSync(__dirname+'/test_optics_results.json',JSON.stringify({report,maxErrorDeg:Math.max(...report.map(x=>x.err)),maeDeg:report.reduce((a,b)=>a+b.err,0)/report.length},null,2));
