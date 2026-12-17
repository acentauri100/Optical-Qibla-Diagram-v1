/* Four coded markers and radial shadow ridge. All pixel calculations local. */
(function(root){
'use strict';
const D=Math.PI/180, norm=x=>(x%360+360)%360, wrap=x=>norm(x+180)-180;
const TAGS=[{id:10,x:-80,y:-80},{id:20,x:80,y:-80},{id:30,x:80,y:80},{id:40,x:-80,y:80}],SIDE=18,R=73,SIZE=360,SCALE=2;
const hypot=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), med=a=>{let b=[...a].sort((x,y)=>x-y);return b[Math.floor(b.length/2)]};
function project(H,x,y){let z=H[6]*x+H[7]*y+1;return {x:(H[0]*x+H[1]*y+H[2])/z,y:(H[3]*x+H[4]*y+H[5])/z};}
function solve(A,b){let M=A.map((a,i)=>[...a,b[i]]),n=b.length;for(let i=0;i<n;i++){let k=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[k][i]))k=j;if(Math.abs(M[k][i])<1e-12)throw Error('Kalibrasi degenerat.');[M[i],M[k]]=[M[k],M[i]];let z=M[i][i];for(let j=i;j<=n;j++)M[i][j]/=z;for(let r=0;r<n;r++)if(r!==i){let q=M[r][i];for(let j=i;j<=n;j++)M[r][j]-=q*M[i][j];}}return M.map(r=>r[n]);}
function homography(src,dst){if(src.length!==dst.length||src.length<4)throw Error('Titik kalibrasi kurang.');let A=Array.from({length:8},()=>Array(8).fill(0)),b=Array(8).fill(0);
 for(let i=0;i<src.length;i++){let {x,y}=src[i],{x:u,y:v}=dst[i];for(let [r,w] of [[[x,y,1,0,0,0,-u*x,-u*y],u],[[0,0,0,x,y,1,-v*x,-v*y],v]])for(let j=0;j<8;j++){b[j]+=r[j]*w;for(let k=0;k<8;k++)A[j][k]+=r[j]*r[k];}}
 return solve(A,b);
}
function center(c){let a=c[0],b=c[2],d=c[1],e=c[3],rx=b.x-a.x,ry=b.y-a.y,sx=e.x-d.x,sy=e.y-d.y,det=rx*sy-ry*sx;if(Math.abs(det)<1e-9)throw Error('Marker tidak valid.');let t=((d.x-a.x)*sy-(d.y-a.y)*sx)/det;return {x:a.x+t*rx,y:a.y+t*ry};}
function validateQuad(p){if(p.length!==4)throw Error('Diperlukan empat penanda.');let side=p.map((a,i)=>hypot(a,p[(i+1)%4]));if(Math.min(...side)<100||Math.max(...side)/Math.min(...side)>4)throw Error('Papan terlalu kecil atau terlalu miring. Isi lebih banyak bidang kamera.');for(let i=0;i<4;i++){let a=p[i],b=p[(i+1)%4],c=p[(i+2)%4];if((b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x)<=0)throw Error('Urutan A–B–C–D salah atau gambar tercermin.');}return Math.min(...side)/160;}
function calibrate(points,markers=null){let pxmm=validateQuad(points),dst=TAGS;let H=homography(dst,points),G=homography(points,dst),rms=null,maxErr=null;
 if(markers){let a=[],b=[];for(let i=0;i<4;i++){let tag=TAGS[i],m=markers[i];if(Math.min(...m.corners.map((p,j)=>hypot(p,m.corners[(j+1)%4])))<18)throw Error('Marker terlalu kecil, dekatkan kamera.');
 let expected=[[-9,-9],[9,-9],[9,9],[-9,9]].map(([x,y])=>({x:tag.x+x,y:tag.y+y})),unused=m.corners.slice();for(let p of expected){let pred=project(H,p.x,p.y),k=unused.reduce((best,v,j)=>hypot(pred,v)<hypot(pred,unused[best])?j:best,0);a.push(p);b.push(unused[k]);unused.splice(k,1);}}
 H=homography(a,b);G=homography(b,a);let e=b.map((p,i)=>hypot(project(G,p.x,p.y),a[i]));rms=Math.sqrt(e.reduce((s,x)=>s+x*x,0)/e.length);maxErr=Math.max(...e);if(rms>1.25||maxErr>2.5)throw Error('Kalibrasi marker tidak konsisten. Ratakan papan, hindari lensa ultra-wide.');}
 return {H,G,points,pxmm,rms,maxErr,kind:markers?'aruco':'manual'};
}
function detect(image,detector){let m=detector.detect(image),found=TAGS.map(t=>m.filter(x=>x.id===t.id&&x.hammingDistance<=3).sort((a,b)=>a.hammingDistance-b.hammingDistance)[0]);let count=found.filter(Boolean).length;if(count!==4)return {count,found,cal:null,message:'Marker '+count+'/4. Pastikan A–D terlihat, tidak tertutup atau terlalu kecil.'};try{return {count,found,cal:calibrate(found.map(x=>center(x.corners)),found)}}catch(e){return {count,found,cal:null,message:e.message}}}
function gray(image){let a=new Uint8Array(image.width*image.height),d=image.data;for(let i=0,j=0;i<a.length;i++,j+=4)a[i]=Math.round(.299*d[j]+.587*d[j+1]+.114*d[j+2]);return a;}
function bilinear(a,w,h,x,y){if(x<0||y<0||x>=w-1||y>=h-1)return 255;let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,k=j*w+i;return (a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+w]*(1-u)+a[k+w+1]*u)*v;}
function rectify(image,cal){let a=gray(image),out=new Uint8Array(SIZE*SIZE);for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){let p=project(cal.H,(x+.5-SIZE/2)/SCALE,(y+.5-SIZE/2)/SCALE);out[y*SIZE+x]=bilinear(a,image.width,image.height,p.x,p.y);}return out;}
function sample(a,x,y){return bilinear(a,SIZE,SIZE,x*SCALE+SIZE/2-.5,y*SCALE+SIZE/2-.5);}
function vec(deg){return {x:Math.sin(deg*D),y:-Math.cos(deg*D)};}
function shadow(a,baseRadius=8){
 const r0=Math.max(8,Math.ceil(baseRadius+2)),rmax=R-2,background=new Map();
 for(let r=r0;r<=rmax;r++){let ar=[];for(let k=0;k<72;k++){let v=vec(k*5);ar.push(sample(a,v.x*r,v.y*r));}background.set(r,med(ar));}
 function ray(theta){let v=vec(theta),nx=-v.y,ny=v.x,hits=[],sum=0,first=Infinity,last=0,miss=0,run=0,maxrun=0;
 for(let r=r0;r<=rmax;r++){let x=v.x*r,y=v.y*r,mid=(sample(a,x,y)*2+sample(a,x+nx*.7,y+ny*.7)+sample(a,x-nx*.7,y-ny*.7))/4,side1=sample(a,x+nx*6,y+ny*6),side2=sample(a,x-nx*6,y-ny*6),bg=background.get(r),local=Math.min(bg,(side1+side2)/2+5),c=local-mid,threshold=Math.max(11,local*.095),good=c>=threshold&&bg-mid>=threshold;
 if(good){first=Math.min(first,r);last=r;sum+=Math.min(c,100);hits.push({r,c});run+=1;miss=0;maxrun=Math.max(maxrun,run);}else{miss++;if(miss>2){run=0;}}}
 let len=last-r0+1,coverage=len>0?hits.length/len:0,near=first<=r0+5,score=near&&last>=18&&coverage>=.60&&maxrun>=7?sum*coverage:0;return {theta,score,first,last,coverage,maxrun,contrast:hits.length?sum/hits.length:0,hits};}
 let rays=Array.from({length:720},(_,i)=>ray(i*.5)),best=rays.reduce((a,b)=>b.score>a.score?b:a);
 if(!best.score)return {ok:false,message:'Bayangan tidak terdeteksi. Gnomon harus jelas, panjang ≥20 mm, tanpa bayangan tangan/HP.'};
 let rival=rays.filter(x=>Math.abs(wrap(x.theta-best.theta))>=18).reduce((a,b)=>b.score>a.score?b:a,{score:0});
 if(rival.score>best.score*.65)return {ok:false,message:'Terdeteksi beberapa arah gelap. Hindari bayangan lain/pantulan atau gunakan titik manual.'};
 // Weighted ridge position across the line, excluding the gnomon foot and tip.
 let v=vec(best.theta),nx=-v.y,ny=v.x,num=0,den=0,residuals=[];
 for(let r=Math.max(r0+2,best.first+1);r<=best.last-2;r++){let bg=background.get(r),w=0,xs=0;for(let k=-5;k<=5;k+=.5){let g=sample(a,v.x*r+nx*k,v.y*r+ny*k),z=Math.max(0,bg-g-Math.max(8,bg*.065));w+=z;xs+=z*k;}if(w>15){let x=xs/w;num+=w*r*x;den+=w*r*r;residuals.push({r,x,w});}}
 let adj=den?Math.atan(num/den)/D:0;if(Math.abs(adj)>5)return {ok:false,message:'Garis bayangan tidak lurus dari pusat. Pastikan gnomon tepat di pusat.'};
 let angle=norm(best.theta+adj),f=ray(angle);if(f.score<best.score*.6){angle=best.theta;f=best;adj=0;}
 let length=f.last,clipped=length>=rmax-1,fitRms=residuals.length?Math.sqrt(residuals.reduce((s,p)=>s+(p.x-Math.tan(adj*D)*p.r)**2,0)/residuals.length):null;
 if(length<20||f.contrast<16||f.coverage<.65)return {ok:false,message:'Bayangan terlalu pendek/kontras rendah. Gunakan gnomon lain atau tunggu sinar lebih jelas.'};
 if(fitRms!==null&&fitRms>1.8)return {ok:false,message:'Bayangan tidak membentuk garis lurus yang konsisten.'};
 return {ok:true,angle,length,clipped,fitRms,contrast:f.contrast,coverage:f.coverage,ambiguity:rival.score/best.score,kind:'auto'};
}
function manualPoint(x,y){let l=Math.hypot(x,y);if(l<20||l>R+1)throw Error('Pilih titik tengah bayangan pada radius 20–73 mm.');return {ok:true,angle:norm(Math.atan2(x,-y)/D),length:l,clipped:l>=R-2,kind:'manual',fitRms:null,contrast:null,coverage:null,ambiguity:null};}
const api={TAGS,SIDE,R,SIZE,SCALE,project,homography,center,calibrate,detect,rectify,shadow,manualPoint,vec,wrap,norm};if(typeof module==='object'&&module.exports)module.exports=api;else root.Optics=api;
})(typeof globalThis!=='undefined'?globalThis:this);
