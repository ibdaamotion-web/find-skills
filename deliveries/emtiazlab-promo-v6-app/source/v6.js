import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {RGBShiftShader} from 'three/addons/shaders/RGBShiftShader.js';

const W=720,H=1280,O=1.5,D=52;
for(const f of ['900 40px Cairo','800 40px Cairo','700 40px Cairo','900 40px Alexandria','700 40px Alexandria'])await document.fonts.load(f);
await document.fonts.ready;

/* ================= utils ================= */
const srand=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rnd=srand(20261211);
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lin=(v,a,b)=>cl((v-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
const E={l:x=>x,o2:x=>1-(1-x)**2,o3:x=>1-(1-x)**3,o5:x=>1-(1-x)**5,i2:x=>x*x,i3:x=>x*x*x,io:x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,
 bk:x=>{const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2},bk2:x=>{const c=2.6;return 1+(c+1)*(x-1)**3+c*(x-1)**2},
 el:x=>x<=0?0:x>=1?1:Math.pow(2,-9*x)*Math.sin((x*9-.75)*2*Math.PI/3)+1};
const tw=(v,a,b,e='o3')=>E[e](lin(v,a,b));
function trk(keys){return v=>{if(v<=keys[0][0])return keys[0][1].slice();for(let i=1;i<keys.length;i++){if(v<=keys[i][0]){const[t0,a]=keys[i-1],[t1,b,e]=keys[i];const u=E[e||'io'](lin(v,t0,t1));return a.map((x,j)=>x+(b[j]-x)*u)}}return keys[keys.length-1][1].slice()}}
const loadImg=src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('img '+src));i.src=src});
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const ctex=cv=>{const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const HV=2*Math.tan(20*Math.PI/180);
const pxs=(z,px)=>px/H*HV*(10-z);
const wp=(px,py,z)=>[pxs(z,px-360),-pxs(z,py-640),z];
const pulse=(v,L)=>{let m=0;for(const [t,a,d] of L){if(v>=t)m=Math.max(m,a*Math.exp(-(v-t)/d))}return m};
function T(g,s,x,y,font,col,al='center',dir='rtl'){g.font=font;g.fillStyle=col;g.textAlign=al;g.direction=dir;g.textBaseline='middle';g.fillText(s,x,y)}
function TF(g,s,x,y,size,wt,fam,col,maxw,al='center',dir='rtl'){g.font=`${wt} ${size}px ${fam}`;const w=g.measureText(s).width;const f=w>maxw?Math.floor(size*maxw/w):size;T(g,s,x,y,`${wt} ${f}px ${fam}`,col,al,dir);return Math.min(w,maxw)}
function glowC(g,x,y,r,c0,c1){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}

/* ================= images ================= */
const IM={};
await Promise.all(Object.entries({logo:'a/logo.png',home:'shots/home.png',form:'shots/form_full.png',rx:'shots/rx_sheet.png',doc:'a/doc.png',search:'a/search.png',measure:'a/measure.png',prep:'a/prep.png',cam:'a/cam.png',wab:'a/wa_btn.png',t0:'a/tile0.png',t1:'a/tile1.png',bld:'a/ico_building.png',tubes:'a/ico_tubes.png'}).map(async([k,s])=>{IM[k]=await loadImg(s)}));
// clean logo tile (white rounded square)
const LOGO=mkc(512,512);{const g=LOGO.getContext('2d');const t=mkc(352,352),tg=t.getContext('2d');tg.drawImage(IM.logo,0,0);const d=tg.getImageData(0,0,352,352);
 for(let y=0;y<352;y++)for(let x=0;x<352;x++){if((x<95||x>256)&&(y<95||y>256)){const i=(y*352+x)*4;if(d.data[i]<200||d.data[i+2]<200){d.data[i]=d.data[i+1]=d.data[i+2]=255}}}
 tg.putImageData(d,0,0);g.fillStyle='#fff';rr(g,0,0,512,512,112);g.fill();g.save();rr(g,0,0,512,512,112);g.clip();g.drawImage(t,0,0,352,352,-6,-6,524,524);g.restore()}

/* ================= renderer ================= */
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
const DPR=window.devicePixelRatio||1;R.setPixelRatio(DPR);R.setSize(W,H);R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.0;
R.domElement.id='gl';document.body.insertBefore(R.domElement,document.getElementById('ov'));
const S=new THREE.Scene();
const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(40,W/H,.05,300);cam.position.set(0,0,10);
const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4});
const CP=new EffectComposer(R,rt);
CP.addPass(new RenderPass(S,cam));
const BLM=new UnrealBloomPass(new THREE.Vector2(W,H),.5,.5,.95);CP.addPass(BLM);
const RGB=new ShaderPass(RGBShiftShader);RGB.uniforms.amount.value=0;CP.addPass(RGB);
CP.addPass(new OutputPass());CP.setPixelRatio(DPR);
const L1=new THREE.DirectionalLight('#ffffff',2.0);L1.position.set(-4,5,6);
const L2=new THREE.DirectionalLight('#ff5a4a',2.2);L2.position.set(6,-2,-2);
const L3=new THREE.DirectionalLight('#6f9bff',2.6);L3.position.set(-6,1,-3);
const L4=new THREE.DirectionalLight('#ffffff',.7);L4.position.set(1,0,10);
S.add(L1,L2,L3,L4);

/* ================= background / atmosphere ================= */
const bgU={i1:{value:.3},i2:{value:.3},p1:{value:new THREE.Vector2(.78,.72)},p2:{value:new THREE.Vector2(.2,.28)},lit:{value:1}};
const bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:bgU,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 vu;void main(){vu=uv;gl_Position=vec4(position.xy,.9999,1.);}',
 fragmentShader:`varying vec2 vu;uniform float i1,i2,lit;uniform vec2 p1,p2;
 void main(){vec2 a=vec2(vu.x*.5625,vu.y);vec3 c=mix(vec3(.003,.006,.024),vec3(.018,.04,.12),smoothstep(0.,1.,vu.y));
 float d1=distance(a,vec2(p1.x*.5625,p1.y)),d2=distance(a,vec2(p2.x*.5625,p2.y));
 c+=vec3(.5,.06,.04)*i1*exp(-d1*d1*7.);c+=vec3(.07,.16,.55)*i2*exp(-d2*d2*6.);
 float q=distance(vu,vec2(.5));c*=1.-.9*q*q;gl_FragColor=vec4(c*lit,1.);}`}));
bg.frustumCulled=false;bg.renderOrder=-10;S.add(bg);
const dotT=(()=>{const c=mkc(64,64),g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const ND=260,dGeo=new THREE.BufferGeometry(),dP=new Float32Array(ND*3),dB=[];
for(let i=0;i<ND;i++)dB.push([(rnd()-.5)*18,(rnd()-.5)*24,-24+rnd()*28,.05+rnd()*.25,rnd()*6.28]);
dGeo.setAttribute('position',new THREE.BufferAttribute(dP,3));
const dust=new THREE.Points(dGeo,new THREE.PointsMaterial({map:dotT,size:.085,sizeAttenuation:true,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,color:'#a9c2ff'}));dust.frustumCulled=false;S.add(dust);
function updDust(v){for(let i=0;i<ND;i++){const b=dB[i];let y=b[1]+v*b[3];y=((y+12)%24+24)%24-12;dP[i*3]=b[0]+Math.sin(v*.3+b[4])*.3;dP[i*3+1]=y;dP[i*3+2]=b[2]}dGeo.attributes.position.needsUpdate=true}
function glowPlane(col,s){const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:dotT,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));S.add(m);return m}
const G1=glowPlane('#ff4232',11),G2=glowPlane('#4a78ff',13);

/* ================= shared builders ================= */
const TXT=[]; // [name, mesh, opacityFn]
const amCache={};
function amPX(w,h,r){const k=w+'x'+h+'r'+r;if(amCache[k])return amCache[k];const c=mkc(w,h),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';rr(g,0,0,w,h,r);g.fill();return amCache[k]=new THREE.CanvasTexture(c)}
const amRR=(w,h,r)=>{const cw=256,ch=Math.max(8,Math.round(256*h/w));return amPX(cw,ch,Math.round(r/w*cw))};
function rrShape(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function card(map,w,h,{r=.1,d=.05,body='#ffffff',inten=.88,inset=0}={}){
 const g=new THREE.Group();
 const geo=new THREE.ExtrudeGeometry(rrShape(w,h,r),{depth:d,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:8});geo.translate(0,0,-d);
 const bm=new THREE.MeshPhysicalMaterial({color:body,roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.18,transparent:true});
 const fw=w-2*inset,fh=h-2*inset,fr=Math.max(.01,r-inset*.7);
 const fm=new THREE.MeshBasicMaterial({map,alphaMap:amRR(fw,fh,fr),transparent:true,depthWrite:false,color:new THREE.Color(inten,inten,inten)});
 const b=new THREE.Mesh(geo,bm),f=new THREE.Mesh(new THREE.PlaneGeometry(fw,fh),fm);f.position.z=.016;f.renderOrder=2;g.add(b,f);
 g.userData={mats:[bm,fm],w,h,front:f,body:b};g.visible=false;S.add(g);return g}
function setOp(g,o){g.visible=o>.004;for(const m of g.userData.mats)m.opacity=o}
const swC=mkc(512,512);{const g=swC.getContext('2d');const gr=g.createLinearGradient(0,512,512,0);gr.addColorStop(0,'#000');gr.addColorStop(.44,'#000');gr.addColorStop(.5,'#fff');gr.addColorStop(.56,'#000');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,512,512)}
function sweepMat(alpha){const t=new THREE.CanvasTexture(swC);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return new THREE.MeshBasicMaterial({map:t,alphaMap:alpha,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0})}
const sweepAt=(m,v,list,op=.55)=>{let o=1.6;for(const [a,b] of list){if(v>=a&&v<=b)o=mix(1.15,-1.15,E.io(lin(v,a,b)))}m.map.offset.set(o,0);m.opacity=o<1.5?op:0};
function makeRings(n,col,flat=true){const arr=[];for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,72),new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:0}));if(flat)m.rotation.x=-1.2;m.visible=false;S.add(m);arr.push(m)}return arr}
function ringsAt(arr,v,t0,pos,maxS,op=.8,gap=.16,dur=.7){arr.forEach((m,i)=>{const u=lin(v,t0+i*gap,t0+i*gap+dur);m.visible=v>=t0+i*gap&&u<1;m.position.set(...pos);m.scale.setScalar(.15+maxS*E.o3(u));m.material.opacity=(1-u)*op})}
function srt(){}
/* icons on canvas */
function handset(g,x,y,s,rot,col='#fff'){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.fillStyle=col;g.beginPath();
 g.moveTo(-36,-12);g.quadraticCurveTo(0,-42,36,-12);g.lineTo(42,6);g.quadraticCurveTo(44,15,35,16);g.lineTo(19,12);g.quadraticCurveTo(12,10,14,1);g.lineTo(16,-6);
 g.quadraticCurveTo(0,-17,-16,-6);g.lineTo(-14,1);g.quadraticCurveTo(-12,10,-19,12);g.lineTo(-35,16);g.quadraticCurveTo(-44,15,-42,6);g.closePath();g.fill();g.restore()}
function hourglass(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#fff';rr(g,-28,-40,56,9,4);g.fill();rr(g,-28,31,56,9,4);g.fill();g.beginPath();g.moveTo(-21,-31);g.lineTo(21,-31);g.lineTo(4,0);g.lineTo(21,31);g.lineTo(-21,31);g.lineTo(-4,0);g.closePath();g.fill();g.fillStyle='#14295e';g.beginPath();g.moveTo(-13,26);g.lineTo(13,26);g.lineTo(0,13);g.closePath();g.fill();g.beginPath();g.moveTo(-12,-24);g.lineTo(12,-24);g.lineTo(0,-10);g.closePath();g.fill();g.restore()}
function route(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#fff';g.lineWidth=7;g.lineCap='round';g.setLineDash([9,9]);g.beginPath();g.moveTo(-28,30);g.bezierCurveTo(34,30,-34,-6,22,-8);g.stroke();g.setLineDash([]);g.fillStyle='#fff';g.beginPath();g.arc(-28,30,9,0,7);g.fill();
 g.beginPath();g.arc(22,-28,15,Math.PI*.85,Math.PI*.15);g.lineTo(22,-2);g.closePath();g.fill();g.fillStyle='#e5392d';g.beginPath();g.arc(22,-28,6,0,7);g.fill();g.restore()}
function dlIcon(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#fff';g.lineWidth=13;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(0,-52);g.lineTo(0,18);g.moveTo(-30,-10);g.lineTo(0,20);g.lineTo(30,-10);g.moveTo(-50,26);g.lineTo(-50,50);g.lineTo(50,50);g.lineTo(50,26);g.stroke();g.restore()}
function drop(g,x,y,r,col){g.fillStyle=col;g.beginPath();g.moveTo(x,y-r*1.7);g.bezierCurveTo(x+r*.5,y-r*.8,x+r,y-r*.2,x+r,y+r*.3);g.arc(x,y+r*.3,r,0,Math.PI,false);g.bezierCurveTo(x-r,y-r*.2,x-r*.5,y-r*.8,x,y-r*1.7);g.fill()}
function house(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#fff';rr(g,-46,-6,92,72,8);g.fill();g.fillStyle='#e5392d';g.beginPath();g.moveTo(-66,-2);g.lineTo(0,-62);g.lineTo(66,-2);g.lineTo(54,10);g.lineTo(0,-38);g.lineTo(-54,10);g.closePath();g.fill();
 g.fillStyle='#1f3a74';rr(g,-13,24,26,42,[13,13,0,0]);g.fill();g.fillStyle='#9ec0ff';rr(g,-36,10,18,18,3);g.fill();rr(g,18,10,18,18,3);g.fill();drop(g,62,34,13,'#ff4b3e');g.restore()}

/* ================= phone ================= */
const PH=new THREE.Group();S.add(PH);
const metal=new THREE.MeshPhysicalMaterial({color:'#d4d9e4',metalness:1,roughness:.18,clearcoat:1,clearcoatRoughness:.1});
PH.add(new THREE.Mesh(new RoundedBoxGeometry(3.1,6.4,.34,10,.46),metal));
const bez=new THREE.Mesh(new THREE.PlaneGeometry(2.98,6.28),new THREE.MeshStandardMaterial({color:'#05070d',roughness:.25,alphaMap:amPX(298,628,40),transparent:true}));bez.position.z=.172;PH.add(bez);
const SCV=mkc(780,1688),sg=SCV.getContext('2d');const scrTex=ctex(SCV);
const sw=2.84,sh=sw*844/390;
const scrAM=amPX(390,844,52);
const scrMat=new THREE.MeshBasicMaterial({map:scrTex,alphaMap:scrAM,transparent:true});
const scr=new THREE.Mesh(new THREE.PlaneGeometry(sw,sh),scrMat);scr.position.z=.182;PH.add(scr);
const isl=new THREE.Mesh(new THREE.PlaneGeometry(.72,.2),new THREE.MeshBasicMaterial({color:'#000',alphaMap:amPX(72,20,10),transparent:true}));isl.position.set(0,sh/2-.2,.19);isl.material.depthWrite=false;isl.renderOrder=3;scr.renderOrder=1;PH.add(isl);
const sheen=new THREE.Mesh(new THREE.PlaneGeometry(sw,sh),new THREE.MeshPhysicalMaterial({color:'#fff',transparent:true,opacity:.06,roughness:0,metalness:0,clearcoat:1}));sheen.position.z=.186;sheen.visible=false;
const phSw=new THREE.Mesh(new THREE.PlaneGeometry(sw,sh),sweepMat(scrAM));phSw.position.z=.192;phSw.renderOrder=4;PH.add(phSw);
[[1.6,1.2,.5],[1.6,.4,.8]].forEach(([x,y,h])=>{const b=new THREE.Mesh(new RoundedBoxGeometry(.06,h,.14,3,.03),metal);b.position.set(x*.98,y,0);PH.add(b)});
{const cm=new THREE.Mesh(new RoundedBoxGeometry(1.3,1.3,.08,4,.04),metal);cm.position.set(-.72,2.35,-.2);PH.add(cm);
 const lensM=new THREE.MeshPhysicalMaterial({color:'#070a14',roughness:.05,metalness:.4,clearcoat:1});
 for(const [x,y] of [[-.98,2.62],[-.98,2.08],[-.44,2.35]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.1,32),lensM);l.rotation.x=Math.PI/2;l.position.set(x,y,-.27);PH.add(l);const r=new THREE.Mesh(new THREE.TorusGeometry(.235,.03,8,32),metal);r.position.set(x,y,-.3);PH.add(r)}}
TXT.push(['phone',scr,()=>PH.visible?scrMat.color.r:0]);

/* screen canvases */
const SPL=mkc(780,1688);{const g=SPL.getContext('2d');const gr=g.createLinearGradient(0,0,0,1688);gr.addColorStop(0,'#24438a');gr.addColorStop(.5,'#16295a');gr.addColorStop(1,'#0b1636');g.fillStyle=gr;g.fillRect(0,0,780,1688);
 glowC(g,390,720,520,'rgba(229,57,45,.32)','rgba(229,57,45,0)');glowC(g,390,720,300,'rgba(255,255,255,.12)','rgba(255,255,255,0)');
 g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=60;g.shadowOffsetY=24;g.drawImage(LOGO,210,540,360,360);g.restore();
 T(g,'معمل امتياز',390,1010,'900 64px Cairo','#fff');T(g,'للتحاليل الطبية',390,1088,'800 40px Cairo','rgba(255,255,255,.82)');}
const splTex=ctex(SPL);
const PAPER=mkc(600,780);{const g=PAPER.getContext('2d');g.fillStyle='#fbf8f2';g.fillRect(0,0,600,780);g.fillStyle='#1f3a74';g.fillRect(0,0,600,16);
 g.fillStyle='rgba(31,58,116,.85)';g.fillRect(380,48,180,16);g.fillRect(430,76,130,10);g.fillStyle='rgba(31,58,116,.35)';g.fillRect(40,50,170,12);g.fillRect(40,74,120,10);
 g.strokeStyle='rgba(31,58,116,.45)';g.lineWidth=2;g.beginPath();g.moveTo(30,114);g.lineTo(570,114);g.stroke();
 T(g,'Rx',96,178,'900 86px Alexandria','#1f3a74','center','ltr');
 const hr=srand(9);g.strokeStyle='#23408f';g.lineWidth=4.5;g.lineCap='round';g.lineJoin='round';
 for(let L=0;L<6;L++){const y0=272+L*70;let x=530-hr()*40;const x1=90+hr()*150;g.beginPath();g.moveTo(x,y0);while(x>x1){const nx=x-16-hr()*24;g.bezierCurveTo(x-5,y0-20-hr()*14,nx+5,y0+12+hr()*12,nx,y0+(hr()-.5)*8);x=nx}g.stroke()}
 g.beginPath();g.moveTo(470,700);g.bezierCurveTo(430,650,400,730,370,690);g.bezierCurveTo(350,660,330,720,300,700);g.stroke();
 g.strokeStyle='rgba(229,57,45,.55)';g.lineWidth=5;g.beginPath();g.arc(140,686,50,0,7);g.stroke();g.beginPath();g.arc(140,686,38,0,7);g.stroke();}

let scrKey='';
const SB_H=100;
const pxc=(img,x,y)=>{const c=mkc(1,1),g=c.getContext('2d');g.drawImage(img,x,y,1,1,0,0,1,1);const d=g.getImageData(0,0,1,1).data;return `rgb(${d[0]},${d[1]},${d[2]})`};
const HOMEBG=pxc(IM.home,4,4),RXBG=pxc(IM.rx,4,4);
function statusBar(g,bgc,fg){g.fillStyle=bgc;g.fillRect(0,0,780,SB_H);T(g,'9:41',112,54,'700 30px Alexandria',fg,'center','ltr');
 g.strokeStyle=fg;g.lineWidth=3;rr(g,632,42,48,24,7);g.stroke();g.fillStyle=fg;rr(g,636,46,34,16,4);g.fill();rr(g,682,49,4,10,2);g.fill();
 for(let i=0;i<4;i++){rr(g,560+i*13,60-i*6,9,8+i*6,2);g.fill()}}
function shot(g,img,sy,bgc,fg){g.fillStyle=bgc;g.fillRect(0,0,780,1688);g.drawImage(img,0,sy,780,1688-SB_H,0,SB_H,780,1688-SB_H);statusBar(g,bgc,fg)}
function fieldFill(g,box,text,n,al,active,dir){g.fillStyle='#fff';rr(g,box[0]+4,box[1]+4,box[2]-8,box[3]-8,22);g.fill();
 if(active){g.strokeStyle='#1f3a74';g.lineWidth=4;rr(g,box[0]+1,box[1]+1,box[2]-2,box[3]-2,26);g.stroke()}
 const s=[...text].slice(0,n).join('');const x=al==='right'?box[0]+box[2]-30:box[0]+30;T(g,s,x,box[1]+box[3]/2+2,'700 38px Cairo','#111827',al,dir);
 if(active){g.font='700 38px Cairo';const w=g.measureText(s).width;g.fillStyle='#1f3a74';g.fillRect(al==='right'?x-w-8:x+w+4,box[1]+30,3,box[3]-60)}}
function drawScreen(v){
 const g=sg;let mode='off',key='off',int=.86;
 if(v<2.62){mode='off'}
 else if(v<5.68){mode='splash';int=.86*E.o3(lin(v,2.62,2.95))+pulse(v,[[2.95,.5,.3]])}
 else if(v<6.5){mode='home'}
 else if(v<15.22){mode='off'}
 else if(v<18.4){mode='home';int=.86+pulse(v,[[15.22,.7,.25]])}
 else if(v<27.42){mode='rx'}
 else if(v<28.6){mode='formRx'}
 else if(v<35.5){mode='formT'}
 else if(v<38.8){mode='chat'}
 else if(v<43.42){mode='off'}
 else if(v<46.94){mode='splash';int=.86+pulse(v,[[43.42,.8,.35]])}
 else mode='grid';
 scrMat.color.setScalar(int);
 // keys for dynamic modes
 if(mode==='formRx')key='formRx'+Math.round(lin(v,27.42,27.8)*20);
 else if(mode==='formT')key='formT'+Math.floor(v*30);
 else if(mode==='chat')key='chat'+(v<38.2?Math.floor(v*30):'end');
 else if(mode==='grid')key='grid'+(v<47.9?Math.floor(v*30):'end');
 else key=mode;
 if(key===scrKey)return;scrKey=key;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
 if(mode==='off'){g.fillStyle='#020308';g.fillRect(0,0,780,1688)}
 else if(mode==='splash')g.drawImage(SPL,0,0);
 else if(mode==='home')shot(g,IM.home,0,HOMEBG,'#ffffff');
 else if(mode==='rx')shot(g,IM.rx,0,RXBG,'#111827');
 else if(mode==='formRx'){shot(g,IM.form,254,'#ffffff','#111827');g.drawImage(IM.form,0,0,780,106,0,SB_H,780,106);
  g.fillStyle='#fff';g.fillRect(520,846+SB_H,250,54);
  const a=lin(v,27.42,27.8),s=E.bk(a);if(a>0){const bx=660,by=1001+SB_H;g.save();g.translate(bx,by);g.scale(s,s);g.fillStyle='#fff';rr(g,-66,-66,132,132,26);g.fill();g.save();rr(g,-58,-58,116,116,20);g.clip();g.drawImage(PAPER,0,0,600,780,-58,-75,116,150);g.restore();
   g.fillStyle='#22c55e';g.beginPath();g.arc(52,-52,26,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=6;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(40,-52);g.lineTo(49,-43);g.lineTo(64,-60);g.stroke();g.restore()}}
 else if(mode==='formT'){shot(g,IM.form,0,'#ffffff','#111827');
  const f=[[32.6,33.1,'محمد أحمد','right','rtl',[33,342+SB_H,714,111]],[33.28,33.86,'01000000000','left','ltr',[33,535+SB_H,714,110]],[33.94,34.6,'زفتى - الغربية','right','rtl',[33,727+SB_H,714,110]]];
  f.forEach(([a,b,txt,al,dir,box],i)=>{const n=Math.floor(lin(v,a,b)*[...txt].length+.001);const act=v>=a-.08&&(i===2?v<34.9:v<f[i+1][0]-.08);if(v>=a-.08)fieldFill(g,box,txt,n,al,act,dir)})}
 else if(mode==='chat')drawChat(g,v);
 else if(mode==='grid')drawGrid(g,v);
 scrTex.needsUpdate=true}
function bubble(g,text,side,y,t,v){if(v<t)return;const a=lin(v,t,t+.28),s=mix(.4,1,E.bk(a));g.font='700 34px Cairo';const tw_=g.measureText(text).width;const w=tw_+64,h=86;const x=side==='out'?760-w:20;
 g.save();g.globalAlpha=lin(v,t,t+.1);const ax=side==='out'?x+w:x,ay=y+h;g.translate(ax,ay);g.scale(s,s);g.translate(-ax,-ay);g.shadowColor='rgba(0,0,0,.12)';g.shadowBlur=6;g.shadowOffsetY=3;g.fillStyle=side==='out'?'#d9fdd3':'#ffffff';rr(g,x,y,w,h,24);g.fill();g.shadowColor='transparent';
 T(g,text,x+w-32,y+h/2+2,'700 34px Cairo','#111b21','right');g.restore()}
function drawChat(g,v){g.fillStyle='#efe7de';g.fillRect(0,0,780,1688);const hr=srand(4);g.fillStyle='rgba(90,70,50,.05)';for(let i=0;i<150;i++){g.beginPath();g.arc(hr()*780,260+hr()*1300,4+hr()*10,0,7);g.fill()}
 g.fillStyle='#0b6b5d';g.fillRect(0,0,780,250);statusBar(g,'#0b6b5d','#ffffff');
 g.save();g.beginPath();g.arc(676,176,48,0,7);g.fillStyle='#fff';g.fill();g.clip();g.drawImage(LOGO,628,128,96,96);g.restore();
 T(g,'معمل امتياز',604,160,'900 40px Cairo','#fff','right');T(g,'متصل الآن',604,206,'700 27px Cairo','rgba(255,255,255,.82)','right');
 g.strokeStyle='#fff';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(54,156);g.lineTo(34,176);g.lineTo(54,196);g.stroke();
 bubble(g,'السلام عليكم، عندي سؤال عن تحليل','out',320,35.86,v);
 if(v>36.38&&v<37.0){const a=lin(v,36.38,36.5);g.save();g.globalAlpha=a;g.fillStyle='#fff';rr(g,20,450,150,80,24);g.fill();for(let k=0;k<3;k++){const p=.5+.5*Math.sin(v*14-k*1.1);g.fillStyle=`rgba(80,90,100,${.35+.5*p})`;g.beginPath();g.arc(62+k*33,490-p*5,10,0,7);g.fill()}g.restore()}
 bubble(g,'أهلاً بيك! تحت أمرك في أي وقت','in',450,37.0,v);
 bubble(g,'ابعت اسم التحليل وهنرد عليك','in',556,37.62,v);
 g.fillStyle='#fff';rr(g,20,1560,630,98,49);g.fill();g.fillStyle='#0b8f6e';g.beginPath();g.arc(712,1609,49,0,7);g.fill();
 g.fillStyle='#fff';rr(g,702,1578,20,40,10);g.fill();g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(712,1604,19,.15*Math.PI,.85*Math.PI);g.stroke();g.beginPath();g.moveTo(712,1623);g.lineTo(712,1636);g.stroke()}
function drawGrid(g,v){const gr=g.createLinearGradient(0,0,780,1688);gr.addColorStop(0,'#2a4c98');gr.addColorStop(.6,'#162c63');gr.addColorStop(1,'#0c1838');g.fillStyle=gr;g.fillRect(0,0,780,1688);
 glowC(g,620,380,420,'rgba(229,57,45,.28)','rgba(229,57,45,0)');glowC(g,140,1250,480,'rgba(120,170,255,.22)','rgba(120,170,255,0)');
 T(g,'9:41',96,52,'700 32px Alexandria','#fff','center','ltr');
 const cols=[112,297,483,668],rows=[230,440,650,860],pal=['#3b82f6','#f59e0b','#10b981','#8b5cf6','#ef4444','#14b8a6','#64748b','#ec4899','#0ea5e9','#84cc16','#f97316','#6366f1','#22c55e','#eab308','#a855f7'];
 let k=0;const slot=[1,2];
 for(let r=0;r<4;r++)for(let c=0;c<4;c++){if(r===slot[0]&&c===slot[1])continue;const x=cols[c],y=rows[r];g.fillStyle=pal[k++%pal.length];rr(g,x-68,y-68,136,136,34);g.fill();g.fillStyle='rgba(255,255,255,.9)';
  const sh_=(r*4+c)%4;if(sh_===0){g.beginPath();g.arc(x,y,30,0,7);g.fill()}else if(sh_===1){rr(g,x-28,y-28,56,56,12);g.fill()}else if(sh_===2){g.beginPath();g.moveTo(x,y-32);g.lineTo(x+32,y+26);g.lineTo(x-32,y+26);g.closePath();g.fill()}else{rr(g,x-34,y-10,68,20,10);g.fill();rr(g,x-10,y-34,20,68,10);g.fill()}}
 g.fillStyle='rgba(255,255,255,.16)';rr(g,40,1480,700,170,56);g.fill();[160,310,470,620].forEach((x,i)=>{g.fillStyle=pal[(i*3+2)%pal.length];rr(g,x-62,1565-62,124,124,32);g.fill()});
 // dropping lab icon
 const x=cols[slot[1]],y=rows[slot[0]];const t0=47.02,u=lin(v,t0,t0+.32);const yy=mix(-180,y,E.i2(u));const sq=v>t0+.32?Math.exp(-(v-t0-.32)*7)*Math.sin((v-t0-.32)*30)*.16:0;
 if(v>=t0){const gl=pulse(v,[[t0+.32,1,.5]]);if(gl>.02)glowC(g,x,y,170,`rgba(255,255,255,${.5*gl})`,'rgba(255,255,255,0)');
  g.save();g.translate(x,yy);g.scale(1+sq,1-sq);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=22;g.shadowOffsetY=10;g.drawImage(LOGO,-70,-70,140,140);g.restore();
  if(v>t0+.3){g.globalAlpha=lin(v,t0+.3,t0+.45);T(g,'معمل امتياز',x,y+100,'800 26px Cairo','#fff');g.globalAlpha=1}}
 else{g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=4;g.setLineDash([12,10]);rr(g,x-68,y-68,136,136,34);g.stroke();g.setLineDash([])}}

/* ================= shards ================= */
function clip(poly,mx,my,nx,ny){const out=[];const f=p=>(p[0]-mx)*nx+(p[1]-my)*ny;for(let k=0;k<poly.length;k++){const a=poly[k],b=poly[(k+1)%poly.length];const fa=f(a),fb=f(b);if(fa<=0)out.push(a);if((fa<=0)!==(fb<=0)){const u=fa/(fa-fb);out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}}return out}
function voronoi(seeds,Wp,Hp){const cells=[];for(let i=0;i<seeds.length;i++){let poly=[[-Wp/2,-Hp/2],[Wp/2,-Hp/2],[Wp/2,Hp/2],[-Wp/2,Hp/2]];const [px,py]=seeds[i];
 for(let j=0;j<seeds.length&&poly.length>=3;j++){if(i===j)continue;const [qx,qy]=seeds[j];poly=clip(poly,(px+qx)/2,(py+qy)/2,qx-px,qy-py)}
 if(poly.length>=3){let A=0;for(let k=0;k<poly.length;k++){const a=poly[k],b=poly[(k+1)%poly.length];A+=a[0]*b[1]-b[0]*a[1]}if(Math.abs(A)>1e-4)cells.push({poly,seed:seeds[i]})}}return cells}
const UVG=(Wp,Hp)=>({generateTopUV(g,v,a,b,c){return [a,b,c].map(i=>new THREE.Vector2(v[i*3]/Wp+.5,v[i*3+1]/Hp+.5))},generateSideWallUV(){return [new THREE.Vector2(0,0),new THREE.Vector2(1,0),new THREE.Vector2(1,1),new THREE.Vector2(0,1)]}});
function shardSet(Wp,Hp,seeds,frontMat,sideMat,depth,P){const cells=voronoi(seeds,Wp,Hp);const grp=new THREE.Group();const list=[];
 for(const c of cells){const shp=new THREE.Shape(c.poly.map(p=>new THREE.Vector2(p[0],p[1])));const geo=new THREE.ExtrudeGeometry(shp,{depth,bevelEnabled:false,UVGenerator:UVG(Wp,Hp)});
  let cx=0,cy=0;for(const p of c.poly){cx+=p[0];cy+=p[1]}cx/=c.poly.length;cy/=c.poly.length;geo.translate(-cx,-cy,-depth/2);
  const m=new THREE.Mesh(geo,[frontMat,sideMat]);m.position.set(cx,cy,0);grp.add(m);
  const dx=cx-P[0],dy=cy-P[1],dist=Math.hypot(dx,dy)+1e-3;list.push({m,cx,cy,dist,dx:dx/dist,dy:dy/dist})}
 return {grp,list,cells}}
const sideGlass=new THREE.MeshStandardMaterial({color:'#c4dcff',emissive:'#6f9dff',emissiveIntensity:.6,roughness:.05,metalness:.6});
// set A : the viewer's screen
const PW=4.35,PHh=7.733,P1=[.95,1.65],P2=[-.55,-.95];
const KC=DPR,CCV=mkc(Math.round(810*KC),Math.round(1440*KC)),cg=CCV.getContext('2d');const callTex=ctex(CCV);
const seedsA=[];const ringSeeds=(arr,P,rings,Wp,Hp)=>{for(const [r,n] of rings){const off=rnd()*6.283;for(let k=0;k<n;k++){const a=off+k/n*6.283+(rnd()-.5)*.42;const q=r*(.8+rnd()*.4);const x=P[0]+Math.cos(a)*q,y=P[1]+Math.sin(a)*q;if(Math.abs(x)<Wp/2+.12&&Math.abs(y)<Hp/2+.12)arr.push([x,y])}}};
ringSeeds(seedsA,P2,[[.17,5],[.42,7],[.78,9],[1.25,11],[1.85,13],[2.6,15],[3.5,17],[4.6,19],[5.9,21]],PW,PHh);ringSeeds(seedsA,P1,[[.22,5],[.58,7]],PW,PHh);seedsA.push(P2.slice());
const frontA=new THREE.MeshStandardMaterial({color:0x000000,emissive:0xffffff,emissiveMap:callTex,emissiveIntensity:.88,roughness:.14,metalness:0,envMapIntensity:.9});
const CPL=new THREE.Mesh(new THREE.PlaneGeometry(PW,PHh),new THREE.MeshBasicMaterial({map:callTex,color:new THREE.Color(.9,.9,.9)}));S.add(CPL);
const SA=shardSet(PW,PHh,seedsA,frontA,sideGlass,.035,P2);S.add(SA.grp);
for(const d of SA.list){const spd=.8+2.1/(.5+d.dist)+rnd()*.7;d.vx=d.dx*spd*1.15;d.vy=d.dy*spd*1.15+.25;d.vz=2.3+rnd()*3.4+3.2/(.6+d.dist);d.wx=(rnd()-.5)*7;d.wy=(rnd()-.5)*7;d.wz=(rnd()-.5)*4.5;d.del=d.dist*.035}
// crack edges
const EA=[];{const seen=new Set();const onB=p=>Math.abs(Math.abs(p[0])-PW/2)<1e-6||Math.abs(Math.abs(p[1])-PHh/2)<1e-6;const er=srand(77);
 for(const c of SA.cells){const P=c.poly;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(onB(a)&&onB(b)&&(Math.abs(a[0]-b[0])<1e-6||Math.abs(a[1]-b[1])<1e-6))continue;
  const k=[a,b].map(p=>p[0].toFixed(3)+','+p[1].toFixed(3)).sort().join('|');if(seen.has(k))continue;seen.add(k);
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<1e-4)continue;const pts=[a];for(let j=1;j<4;j++){const u=j/4,jt=(er()-.5)*.035*Math.min(1,L*2);pts.push([a[0]+dx*u-dy/L*jt,a[1]+dy*u+dx/L*jt])}pts.push(b);
  EA.push({a,b,pts,d1:Math.max(Math.hypot(a[0]-P1[0],a[1]-P1[1]),Math.hypot(b[0]-P1[0],b[1]-P1[1])),d2:Math.max(Math.hypot(a[0]-P2[0],a[1]-P2[1]),Math.hypot(b[0]-P2[0],b[1]-P2[1]))})}}}
// glass particles
const NG=380,gGeo=new THREE.BufferGeometry(),gP=new Float32Array(NG*3),gB=[];for(let i=0;i<NG;i++){const a=rnd()*6.283,s=.6+rnd()*3.5;gB.push([Math.cos(a)*s,Math.sin(a)*s+.3,2+rnd()*7,rnd()*.06])}
gGeo.setAttribute('position',new THREE.BufferAttribute(gP,3));
const GP=new THREE.Points(gGeo,new THREE.PointsMaterial({map:dotT,size:.06,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:'#e8f2ff'}));GP.frustumCulled=false;S.add(GP);
// set B : reassembly on the phone screen
const seedsB=[];ringSeeds(seedsB,[0,.3],[[.25,5],[.7,8],[1.3,10],[2.0,12],[2.9,14],[3.9,15]],sw,sh);seedsB.push([0,.3]);
const frontB=new THREE.MeshBasicMaterial({map:splTex,color:new THREE.Color(.86,.86,.86)});
const SB=shardSet(sw,sh,seedsB,frontB,sideGlass,.03,[0,.3]);SB.grp.position.z=.2;PH.add(SB.grp);
for(const d of SB.list){const spd=1+1.8/(.4+d.dist)+rnd()*.8;d.vx=d.dx*spd;d.vy=d.dy*spd;d.vz=3+rnd()*4.2;d.wx=(rnd()-.5)*6;d.wy=(rnd()-.5)*6;d.wz=(rnd()-.5)*4}

/* ================= call screen ================= */
function word(g,s,x,y,size,col,v,t0,t1){if(v<t0||v>t1+.12)return;const a=E.bk(lin(v,t0,t0+.26));const o=lin(v,t0,t0+.07)*(1-lin(v,t1,t1+.12));const sc=mix(1.75,1,a)*(1+lin(v,t1,t1+.12)*.35);
 g.save();g.globalAlpha=o;g.translate(x,y);g.scale(sc,sc);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=34;g.shadowOffsetY=12;TF(g,s,0,0,size,900,'Cairo',col,660);g.restore()}
function ctrl(g,x,y,kind){g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.arc(x,y,64,0,7);g.fill();g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=6;g.lineCap='round';
 if(kind==='pad'){for(let i=0;i<3;i++)for(let j=0;j<3;j++){g.beginPath();g.arc(x-22+i*22,y-22+j*22,6,0,7);g.fill()}}
 else if(kind==='mic'){rr(g,x-11,y-30,22,40,11);g.fill();g.beginPath();g.arc(x,y,22,.1*Math.PI,.9*Math.PI);g.stroke();g.beginPath();g.moveTo(x,y+22);g.lineTo(x,y+32);g.stroke()}
 else{g.beginPath();g.moveTo(x-28,y-10);g.lineTo(x-14,y-10);g.lineTo(x+2,y-26);g.lineTo(x+2,y+26);g.lineTo(x-14,y+10);g.lineTo(x-28,y+10);g.closePath();g.fill();g.beginPath();g.arc(x+6,y,16,-.9,.9);g.stroke();g.beginPath();g.arc(x+6,y,28,-.9,.9);g.stroke()}}
function impactMark(g,x,y,r,sd){const h=srand(sd);g.save();const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
 g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.3;g.beginPath();for(let k=0;k<30;k++){const a=h()*6.283,l=r*(.5+h()*1.7);g.moveTo(x+Math.cos(a)*r*.15,y+Math.sin(a)*r*.15);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)}g.stroke();
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;for(const q of [.45,.8]){g.beginPath();for(let k=0;k<=24;k++){const a=k/24*6.283,j=1+(h()-.5)*.3;const px=x+Math.cos(a)*r*q*j,py=y+Math.sin(a)*r*q*j;k?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()}g.restore()}
function drawCracks(g,v){const R1=v<1.5?0:1.35*E.o5(lin(v,1.5,1.66)),R2=(v<2.1?0:4.3*E.o5(lin(v,2.1,2.3)))+(v>2.34?9*E.i2(lin(v,2.34,2.52)):0);if(R1<=0&&R2<=0)return;
 const k=810/PW,X=x=>(x+PW/2)*k,Y=y=>(PHh/2-y)*k;const vis=EA.filter(e=>e.d1<R1||e.d2<R2);
 const pass=(lw,col,off)=>{g.lineWidth=lw;g.strokeStyle=col;g.beginPath();for(const e of vis){e.pts.forEach((p,i)=>i?g.lineTo(X(p[0])+off,Y(p[1])+off):g.moveTo(X(p[0])+off,Y(p[1])+off))}g.stroke()};
 g.save();g.lineJoin='round';pass(8,'rgba(255,255,255,.10)',0);pass(1.6,'rgba(0,0,0,.5)',1.6);pass(2.3,'rgba(255,255,255,.92)',0);
 if(R1>0)impactMark(g,X(P1[0]),Y(P1[1]),46*lin(v,1.5,1.56),11);if(R2>0)impactMark(g,X(P2[0]),Y(P2[1]),80*lin(v,2.1,2.16),12);g.restore()}
function drawCall(v){const g=cg;g.setTransform(KC,0,0,KC,0,0);g.globalAlpha=1;
 const gr=g.createLinearGradient(0,0,0,1440);gr.addColorStop(0,'#1d3570');gr.addColorStop(.5,'#132a58');gr.addColorStop(1,'#081229');g.fillStyle=gr;g.fillRect(0,0,810,1440);
 glowC(g,650,260,560,'rgba(229,57,45,.30)','rgba(229,57,45,0)');glowC(g,140,1160,640,'rgba(80,130,255,.24)','rgba(80,130,255,0)');
 const press=lin(v,-.04,.06)*(1-lin(v,.06,.2)),gone=tw(v,.08,.36,'o3');
 if(gone<1){g.save();g.globalAlpha=1-gone;const s=1-gone*.1;g.translate(405,720);g.scale(s,s);g.translate(-405,-720);
  T(g,'جارٍ الاتصال…',405,214,'700 38px Cairo','rgba(255,255,255,.78)');
  for(let k=0;k<3;k++){const ph=((v+1.5)*.85+k/3)%1;g.strokeStyle=`rgba(255,255,255,${(1-ph)*.34})`;g.lineWidth=3;g.beginPath();g.arc(405,490,134+ph*140,0,7);g.stroke()}
  g.save();g.beginPath();g.arc(405,490,128,0,7);g.fillStyle='#fff';g.fill();g.clip();g.drawImage(LOGO,405-128,490-128,256,256);g.restore();
  T(g,'معمل امتياز',405,712,'900 70px Cairo','#fff');T(g,'موبايل',405,786,'700 34px Cairo','rgba(255,255,255,.62)');
  ctrl(g,215,1000,'spk');ctrl(g,405,1000,'pad');ctrl(g,595,1000,'mic');
  g.save();g.translate(405,1214);const bs=1-press*.14;g.scale(bs,bs);g.fillStyle=press>0?'#ff5a4a':'#e5392d';g.beginPath();g.arc(0,0,88,0,7);g.fill();handset(g,0,4,1.08,0);g.restore();
  g.restore()}
 if(v>-.04&&v<.5){const rp=lin(v,-.04,.45);g.strokeStyle=`rgba(255,90,74,${(1-rp)*.85})`;g.lineWidth=7;g.beginPath();g.arc(405,1214,88+rp*120,0,7);g.stroke()}
 if(gone>0&&v<1.32){g.globalAlpha=gone*(1-lin(v,1.2,1.32));T(g,'انتهت المكالمة',405,214,'700 38px Cairo','rgba(255,255,255,.72)');g.globalAlpha=1}
 word(g,'اقفل',405,555,200,'#ffffff',v,.02,1.15);word(g,'التليفون',405,800,150,'#ffffff',v,.46,1.15);
 word(g,'ماتتصلش',405,590,150,'#ff4b3e',v,1.31,9);word(g,'بحد!',405,830,215,'#ffffff',v,2.06,9);
 drawCracks(g,v)}
const warpA=v=>{if(v<2.52)return 0;const u=v-2.52;return u<.1?u*2.4:u<1.45?.24+(u-.1)*.4:.78+(u-1.45)*1.9};

/* ================= scene objects ================= */
// pains
const BARS=[['طوابير','hour',6.10,6.74],['مشاوير','road',7.00,7.62],['مكالمات','call',7.92,9.16]];
const BW=pxs(0,620),BH=BW*180/700;
const bars=BARS.map(([lab])=>{const c=mkc(700,180);const t=ctex(c);const g=card(t,BW,BH,{r:.16,d:.07,body:'#162a5c',inten:.9});g.userData.c=c;g.userData.t=t;g.userData.key='';TXT.push(['bar '+lab,g.userData.front,()=>g.visible?g.userData.mats[1].opacity:0]);return g});
function drawBar(i,sp,ring){const b=bars[i];const key=sp.toFixed(3)+'|'+(ring?ring.toFixed(3):0);if(b.userData.key===key)return;b.userData.key=key;const g=b.userData.c.getContext('2d');const [lab,ic]=BARS[i];
 g.clearRect(0,0,700,180);const gr=g.createLinearGradient(0,0,0,180);gr.addColorStop(0,'#2a4a94');gr.addColorStop(1,'#14295e');g.fillStyle=gr;rr(g,0,0,700,180,44);g.fill();
 g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=3;rr(g,1.5,1.5,697,177,43);g.stroke();
 const ix=606,iy=90;g.fillStyle='#e5392d';g.beginPath();g.arc(ix,iy,60,0,7);g.fill();
 g.save();if(ring){g.translate(ix,iy);g.rotate(Math.sin(ring*55)*.22);g.translate(-ix,-iy)}
 if(ic==='hour')hourglass(g,ix,iy,1.05);else if(ic==='road')route(g,ix,iy,1.05);else handset(g,ix,iy,.92,-2.4);g.restore();
 const w=TF(g,lab,505,94,84,900,'Cairo','#fff',440,'right');
 if(sp>0){g.fillStyle=`rgba(4,8,22,${.45*sp})`;rr(g,0,0,700,180,44);g.fill();g.save();g.strokeStyle='#ff3b30';g.lineWidth=13;g.lineCap='round';g.shadowColor='rgba(255,59,48,.95)';g.shadowBlur=20;g.beginPath();g.moveTo(520,98);g.lineTo(520-(w+30)*sp,98);g.stroke();g.restore()}
 b.userData.t.needsUpdate=true}
// brand
const LT=card(ctex(LOGO),1.6,1.6,{r:.34,d:.26,body:'#d3dae8',inten:.86});
const ltSw=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),sweepMat(amRR(1.6,1.6,.34)));ltSw.position.z=.03;ltSw.renderOrder=3;LT.add(ltSw);
function makePin(){const g=new THREE.Group();const ps=new THREE.Shape();ps.moveTo(0,-.62);ps.bezierCurveTo(.1,-.4,.42,-.1,.42,.2);ps.absarc(0,.2,.42,0,Math.PI,false);ps.bezierCurveTo(-.42,-.1,-.1,-.4,0,-.62);
 const geo=new THREE.ExtrudeGeometry(ps,{depth:.2,bevelEnabled:true,bevelThickness:.08,bevelSize:.06,bevelSegments:4,curveSegments:28});geo.translate(0,.62,-.1);
 const m=new THREE.MeshPhysicalMaterial({color:'#e5392d',roughness:.2,clearcoat:1,clearcoatRoughness:.06,transparent:true});g.add(new THREE.Mesh(geo,m));
 const dm=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true});const dot=new THREE.Mesh(new THREE.CircleGeometry(.17,32),dm);dot.position.set(0,.82,.19);g.add(dot);
 const shm=new THREE.MeshBasicMaterial({map:dotT,color:'#000000',transparent:true,opacity:.6,depthWrite:false});const shd=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),shm);shd.rotation.x=-1.2;shd.position.y=.0;g.add(shd);
 g.userData={mats:[m,dm,shm],shd};g.visible=false;S.add(g);return g}
const PIN=makePin(),PIN2=makePin();const RG1=makeRings(3,'#ff5a4a'),RG2=makeRings(3,'#ff5a4a');
// browser + download token
const BRC=mkc(720,480);const brTex=ctex(BRC);const BRW=pxs(.5,610),BRH=BRW*480/720;
const BR=card(brTex,BRW,BRH,{r:.14,d:.06,body:'#cdd5e5',inten:.92});TXT.push(['browser',BR.userData.front,()=>BR.visible?BR.userData.mats[1].opacity:0]);
let brKey='';
function drawBrowser(n){const key='b'+n;if(brKey===key)return;brKey=key;const g=BRC.getContext('2d');g.clearRect(0,0,720,480);
 g.fillStyle='#f3f5fa';rr(g,0,0,720,480,30);g.fill();g.fillStyle='#e1e7f2';rr(g,0,0,720,86,[30,30,0,0]);g.fill();
 [['#ff5f57',40],['#febc2e',72],['#28c840',104]].forEach(([c,x])=>{g.fillStyle=c;g.beginPath();g.arc(x,43,11,0,7);g.fill()});
 g.fillStyle='#fff';rr(g,136,18,560,50,25);g.fill();g.fillStyle='#4b5563';rr(g,156,40,18,15,3);g.fill();g.strokeStyle='#4b5563';g.lineWidth=3;g.beginPath();g.arc(165,40,6,Math.PI,0);g.stroke();
 const url='app.emtiazlab.com',s=url.slice(0,n);T(g,s,188,44,'700 27px Alexandria','#152954','left','ltr');
 if(n<url.length){g.font='700 27px Alexandria';const w=g.measureText(s).width;g.fillStyle='#e5392d';g.fillRect(191+w,28,3,32)}
 g.save();rr(g,0,86,720,394,[0,0,30,30]);g.clip();const gr=g.createLinearGradient(0,86,0,480);gr.addColorStop(0,'#24438a');gr.addColorStop(1,'#132a58');g.fillStyle=gr;g.fillRect(0,86,720,394);
 glowC(g,560,170,280,'rgba(229,57,45,.35)','rgba(229,57,45,0)');g.drawImage(LOGO,310,104,100,100);T(g,'معمل امتياز للتحاليل الطبية',360,240,'900 36px Cairo','#fff');
 g.drawImage(IM.t1,222,286,130,130);g.drawImage(IM.t0,368,286,130,130);g.restore();brTex.needsUpdate=true}
const DLC=mkc(256,256);{const g=DLC.getContext('2d');const gr=g.createRadialGradient(110,90,10,128,128,128);gr.addColorStop(0,'#3058ad');gr.addColorStop(1,'#152954');g.fillStyle=gr;g.beginPath();g.arc(128,128,128,0,7);g.fill();dlIcon(g,128,124,1.3)}
const DL=new THREE.Group();{const bm=new THREE.MeshPhysicalMaterial({color:'#1f3a74',metalness:.4,roughness:.28,clearcoat:1,transparent:true});const b=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.16,56),bm);b.rotation.x=Math.PI/2;DL.add(b);
 const fm=new THREE.MeshBasicMaterial({map:ctex(DLC),transparent:true,color:new THREE.Color(.9,.9,.9)});const f=new THREE.Mesh(new THREE.CircleGeometry(.54,56),fm);f.position.z=.085;DL.add(f);
 const xm=new THREE.MeshBasicMaterial({color:'#ff2d20',transparent:true});const X1=new THREE.Mesh(new THREE.BoxGeometry(1.3,.16,.05),xm),X2=new THREE.Mesh(new THREE.BoxGeometry(1.3,.16,.05),xm);X1.rotation.z=.785;X2.rotation.z=-.785;const XG=new THREE.Group();XG.add(X1,X2);XG.position.z=.15;DL.add(XG);
 DL.userData={mats:[bm,fm,xm],XG};DL.visible=false;S.add(DL)}
// feature burst + search
const SCC=mkc(720,130);const scTex=ctex(SCC);let scKey='';
function drawSearch(n,typing){const key=typing?'t'+n:'img';if(scKey===key)return;scKey=key;const g=SCC.getContext('2d');g.clearRect(0,0,720,130);g.drawImage(IM.search,0,0);
 if(typing){g.fillStyle='#fff';g.fillRect(118,26,575,78);const s=[...'صورة الدم الكاملة'].slice(0,n).join('');T(g,s,690,66,'700 36px Cairo','#1e293b','right');g.font='700 36px Cairo';const w=g.measureText(s).width;g.fillStyle='#1f3a74';g.fillRect(684-w-8,44,3,44)}
 scTex.needsUpdate=true}
drawSearch(0,false);
const imTex=k=>{const t=new THREE.Texture(IM[k]);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t};
const FCD=[['t1',228,228,484,478,'#173062',.24],['t0',228,228,236,478,'#173062',.24],['sc',600,108,360,712,'#d3dae8',.1],['cam',560,101,360,860,'#d3dae8',.1],['wab',340,93,360,1000,'#d0dbea',.12]];
const FC=FCD.map(([k,w,h,x,y,body,r])=>{const c=card(k==='sc'?scTex:imTex(k),pxs(0,w),pxs(0,h),{r,d:.06,body,inten:.9});TXT.push(['fc '+k,c.userData.front,()=>c.visible?c.userData.mats[1].opacity:0]);return c});
function hingeCard(c){const p=new THREE.Group();S.remove(c);p.add(c);c.position.y=-c.userData.h/2;p.visible=false;S.add(p);return p}
const MCw=pxs(0,620),MC0=card(imTex('measure'),MCw,MCw*185/720,{r:.1,d:.05,body:'#d3dae8',inten:.9}),PC0=card(imTex('prep'),MCw,MCw*205/720,{r:.1,d:.05,body:'#d3dae8',inten:.9});
const MC=hingeCard(MC0),PC=hingeCard(PC0);TXT.push(['measure',MC0.userData.front,()=>MC.visible?MC0.userData.mats[1].opacity:0],['prep',PC0.userData.front,()=>PC.visible?PC0.userData.mats[1].opacity:0]);
const TBw=pxs(0,230);const TB=new THREE.Mesh(new THREE.PlaneGeometry(TBw,TBw*175/180),new THREE.MeshBasicMaterial({map:imTex('tubes'),transparent:true,depthWrite:false,color:new THREE.Color(.92,.92,.92)}));TB.visible=false;S.add(TB);
// prescription paper
const RXW=pxs(.6,300),RXH=RXW*780/600;const rxGeo=new THREE.PlaneGeometry(RXW,RXH,24,6);
{const p=rxGeo.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/RXW+.5,w=p.getY(i)/RXH+.5;p.setZ(i,.06*Math.sin(u*Math.PI)+.9*Math.max(0,u-.8)**2+.4*Math.max(0,w-.88)**2)}rxGeo.computeVertexNormals()}
const rxMat=new THREE.MeshStandardMaterial({map:ctex(PAPER),color:new THREE.Color(.34,.34,.34),roughness:.9,metalness:0,envMapIntensity:.5,side:THREE.DoubleSide,transparent:true});const RX=new THREE.Mesh(rxGeo,rxMat);RX.visible=false;S.add(RX);
// choices + map
const chC=[mkc(400,460),mkc(400,460)],chT=chC.map(ctex),chK=['',''];
function drawChoice(i,sel){const key=sel.toFixed(3);if(chK[i]===key)return;chK[i]=key;const g=chC[i].getContext('2d');g.clearRect(0,0,400,460);
 const gr=g.createLinearGradient(0,0,0,460);gr.addColorStop(0,'#26468f');gr.addColorStop(1,'#13275a');g.fillStyle=gr;rr(g,0,0,400,460,46);g.fill();
 if(sel>0){g.save();g.globalAlpha=sel*.35;glowC(g,200,200,260,'rgba(255,75,62,.7)','rgba(255,75,62,0)');g.restore()}
 g.lineWidth=4+sel*6;g.strokeStyle=sel>0?`rgba(255,75,62,${.35+.65*sel})`:'rgba(255,255,255,.26)';rr(g,4,4,392,452,43);g.stroke();
 g.fillStyle='#132751';rr(g,110,50,180,180,40);g.fill();if(i===0)g.drawImage(IM.bld,118,59,164,158);else house(g,200,148,1.15);
 const L=i===0?['زيارة','المعمل']:['سحب العينة','من البيت'];TF(g,L[0],200,298,52,900,'Cairo','#fff',350);TF(g,L[1],200,364,52,900,'Cairo','#fff',350);
 if(sel>0){g.save();g.globalAlpha=sel;g.fillStyle='#e5392d';g.beginPath();g.arc(350,54,30,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(336,55);g.lineTo(346,65);g.lineTo(365,44);g.stroke();g.restore()}
 chT[i].needsUpdate=true}
const CHw=pxs(0,308),CHh=CHw*460/400;const CH=[0,1].map(i=>{drawChoice(i,0);const c=card(chT[i],CHw,CHh,{r:.2,d:.07,body:'#16295c',inten:.92});TXT.push(['choice'+i,c.userData.front,()=>c.visible?c.userData.mats[1].opacity:0]);return c});
const MAPC=mkc(640,640);{const g=MAPC.getContext('2d');const gr=g.createRadialGradient(320,320,20,320,320,320);gr.addColorStop(0,'#203d80');gr.addColorStop(1,'#0c1838');g.fillStyle=gr;g.fillRect(0,0,640,640);
 const h=srand(31);g.strokeStyle='rgba(150,180,255,.28)';for(let i=0;i<26;i++){g.lineWidth=i<6?7:3;const vert=i%2;const p=h()*640,a=(h()-.5)*.35;g.beginPath();if(vert){g.moveTo(p,0);g.lineTo(p+640*a,640)}else{g.moveTo(0,p);g.lineTo(640,p+640*a)}g.stroke()}
 g.strokeStyle='rgba(80,140,240,.7)';g.lineWidth=34;g.lineCap='round';g.beginPath();g.moveTo(560,-20);g.bezierCurveTo(470,200,620,380,520,660);g.stroke();
 g.globalCompositeOperation='destination-in';const fd=g.createRadialGradient(320,320,120,320,320,320);fd.addColorStop(0,'rgba(0,0,0,1)');fd.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=fd;g.fillRect(0,0,640,640);g.globalCompositeOperation='source-over'}
const MAP=new THREE.Mesh(new THREE.PlaneGeometry(4.6,4.6),new THREE.MeshBasicMaterial({map:ctex(MAPC),transparent:true,depthWrite:false,opacity:0}));MAP.rotation.x=-1.1;MAP.visible=false;S.add(MAP);
// check badge + confetti
const CKC=mkc(256,256);{const g=CKC.getContext('2d');const gr=g.createRadialGradient(100,90,10,128,128,128);gr.addColorStop(0,'#3a6bd6');gr.addColorStop(1,'#1f3a74');g.fillStyle=gr;g.beginPath();g.arc(128,128,128,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=26;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(76,132);g.lineTo(112,168);g.lineTo(184,92);g.stroke()}
const CK=new THREE.Group();{const bm=new THREE.MeshPhysicalMaterial({color:'#1f3a74',metalness:.3,roughness:.25,clearcoat:1,transparent:true});const b=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.2,64),bm);b.rotation.x=Math.PI/2;CK.add(b);
 const fm=new THREE.MeshBasicMaterial({map:ctex(CKC),transparent:true,color:new THREE.Color(.92,.92,.92)});const f=new THREE.Mesh(new THREE.CircleGeometry(.71,64),fm);f.position.z=.105;CK.add(f);
 const tm=new THREE.MeshBasicMaterial({color:'#ff3b30',transparent:true});const tr=new THREE.Mesh(new THREE.TorusGeometry(.8,.05,12,72),tm);CK.add(tr);CK.userData={mats:[bm,fm,tm]};CK.visible=false;S.add(CK)}
const RG3=makeRings(3,'#ffffff',false);
const NCF=150,CF=new THREE.InstancedMesh(new THREE.PlaneGeometry(.07,.13),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true}),NCF);CF.visible=false;CF.frustumCulled=false;S.add(CF);
const cfB=[];{const cols=['#ff3b30','#ffffff','#4f8bff','#ffd24a'];for(let i=0;i<NCF;i++){const a=rnd()*6.283,e=rnd()*1.2-.2,s=2.2+rnd()*3.2;cfB.push([Math.cos(a)*Math.cos(e)*s,Math.sin(e)*s+2.2,Math.sin(a)*Math.cos(e)*s*.6+1.2,rnd()*10,rnd()*10,rnd()*10]);CF.setColorAt(i,new THREE.Color(cols[i%4]))}}
const dummy=new THREE.Object3D();
// doctor
const DOCs=pxs(.5,380);const DOC=card(imTex('doc'),DOCs,DOCs,{r:.18,d:.09,body:'#cfd7e6',inten:.92,inset:.07});
const docSw=new THREE.Mesh(new THREE.PlaneGeometry(DOCs-.14,DOCs-.14),sweepMat(amRR(DOCs-.14,DOCs-.14,.13)));docSw.position.z=.03;docSw.renderOrder=3;DOC.add(docSw);
const PLC=mkc(600,160);{const g=PLC.getContext('2d');const gr=g.createLinearGradient(0,0,0,160);gr.addColorStop(0,'#26468f');gr.addColorStop(1,'#13275a');g.fillStyle=gr;rr(g,0,0,600,160,36);g.fill();g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=3;rr(g,1.5,1.5,597,157,35);g.stroke();
 TF(g,'د. أحمد الهوريني',300,62,54,900,'Cairo','#fff',540);TF(g,'مدير المعمل',300,121,32,700,'Cairo','#ff8a80',540)}
const PLw=pxs(.5,560);const PL=card(ctex(PLC),PLw,PLw*160/600,{r:.16,d:.06,body:'#16295c',inten:.92});TXT.push(['plate',PL.userData.front,()=>PL.visible?PL.userData.mats[1].opacity:0]);

/* ================= overlay DOM ================= */
const ov=document.getElementById('ov');
const mk=(tag,cls,html,css)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(css)e.style.cssText=css;ov.appendChild(e);return e};
const HL=[];
function hl(top,size,lines,tOut){const d=mk('div','hl qt',null,`top:${top}px;font-size:${size}px`);const words=[];
 for(const ln of lines){const L=document.createElement('div');L.className='ln';const lw=document.createElement('span');lw.className='lw';L.appendChild(lw);d.appendChild(L);
  ln.forEach(([w,t,c,st],i)=>{const s=document.createElement('span');s.className='w'+(c&&c!=='st'?' '+c:'');s.textContent=w;let sl=null;if(c==='st'){sl=document.createElement('i');sl.className='sl';s.appendChild(sl)}lw.appendChild(s);if(i<ln.length-1)lw.appendChild(document.createTextNode(' '));words.push({s,t,st,sl})})}
 d.style.display='block';const mw=Math.max(...[...d.querySelectorAll('.lw')].map(e=>e.getBoundingClientRect().width));if(mw>650)d.style.fontSize=Math.floor(size*650/mw)+'px';d.style.display='none';
 HL.push({d,words,tIn:Math.min(...words.map(w=>w.t)),tOut})}
hl(96,92,[[['المعمل',2.62],['كله',3.36,'r']]],3.98);
hl(88,66,[[['جوه',4.04],['الموبايل',4.36]],[['اللي',4.84],['في',4.96],['إيدك',5.08,'r'],['دلوقتي',5.36]]],6.02);
hl(600,62,[[['تطبيق',9.92],['معمل',10.40],['امتياز',10.78,'r']],[['للتحاليل',11.28],['الطبية',11.92]]],13.48);
hl(96,66,[[['يفتح',13.62],['من',14.02],['المتصفح',14.20]],[['على',14.86],['طول',15.10,'r']]],15.42);
hl(96,66,[[['من',15.48],['غير',15.78],['تحميل',16.02,'st',16.2]],[['من',16.42],['المتجر',16.62]]],17.2);
hl(100,78,[[['كل',18.50],['حاجة',18.82],['قدامك',19.12,'r']]],19.74);
hl(100,66,[[['اكتب',19.80],['اسم',20.22],['أي',20.52],['تحليل',20.80,'r']]],21.46);
hl(100,66,[[['واعرف',21.52],['بيقيس',21.88],['إيه؟',22.44,'r']]],22.8);
hl(100,66,[[['وإزاي',22.84],['تجهز',23.36],['له',23.86,'r']]],24.7);
hl(100,78,[[['معاك',24.88],['روشتة؟',25.18,'r']]],25.92);
hl(96,62,[[['صوّرها',25.98,'r'],['من',26.40],['الكاميرا',26.56]],[['وابعتها',27.10],['مع',27.56],['طلبك',27.72]]],28.16);
hl(100,84,[[['اختار',28.26,'r']]],32.34);
hl(100,58,[[['اسمك',32.54],['·',33.2],['ورقمك',33.26],['·',33.88],['وعنوانك',33.92]]],34.66);
hl(96,96,[[['وخلاص!',34.74,'r']]],35.4);
hl(96,62,[[['ولو',35.48],['عندك',35.80],['أي',36.16],['سؤال؟',36.38]],[['واتساب',37.00,'r'],['المعمل',37.50],['معاك',37.94]]],38.36);
hl(100,62,[[['بإدارة',38.52]]],42.24);
hl(100,84,[[['معمل',42.48],['امتياز',42.88,'r']]],44.44);
hl(1122,80,[[['في',43.66],['إيدك',43.98,'r']]],44.44);
hl(100,76,[[['افتح',44.54]]],46.88);
hl(100,66,[[['وضيفه',46.94],['على',47.40],['شاشتك',47.58,'r']]],99);
function updHL(v){for(const h of HL){const vis=v>=h.tIn-.01&&v<h.tOut-.02;h.d.style.display=vis?'block':'none';if(!vis)continue;const e=lin(v,h.tOut-.17,h.tOut-.03);
 h.d.style.opacity=1-e;h.d.style.transform=`translateY(${-e*40}px) scale(${1-e*.06})`;h.d.style.filter=e>.01?`blur(${e*9}px)`:'none';
 for(const w of h.words){const a=lin(v,w.t,w.t+.3),o=lin(v,w.t,w.t+.09),sc=mix(1.6,1,E.bk(a)),bl=(1-lin(v,w.t,w.t+.15))*10;
  w.s.style.opacity=o;w.s.style.transform=`translateY(${(1-E.o3(a))*28}px) scale(${sc})`;w.s.style.filter=bl>.3?`blur(${bl}px)`:'none';if(w.sl)w.sl.style.transform=`scaleX(${E.o3(lin(v,w.st,w.st+.2))})`}}}
const vfs=[0,1,2,3].map(i=>mk('div','vf',null,['border-top-width:7px;border-left-width:7px;border-radius:14px 0 0 0','border-top-width:7px;border-right-width:7px;border-radius:0 14px 0 0','border-bottom-width:7px;border-left-width:7px;border-radius:0 0 0 14px','border-bottom-width:7px;border-right-width:7px;border-radius:0 0 14px 0'][i]));
const pZ=mk('div','pill qt','زفتى','top:1066px');const pZ2=mk('div','pill qt','داخل زفتى','top:1150px');
const cnt=mk('div','qt',null,null);cnt.id='cnt';const cntl=mk('div','qt','سنين خبرة',null);cntl.id='cntl';
const bursts=[0,1,2].map(()=>mk('div','burst'));
const url=mk('div','qt',null,null);url.id='url';const sub=mk('div','qt','معمل امتياز للتحاليل الطبية – زفتى',null);sub.id='sub';
const vig=mk('div',null,null,null);vig.id='vig';
const grainC=mkc(256,256);{const g=grainC.getContext('2d');const d=g.createImageData(256,256);const h=srand(5);for(let i=0;i<d.data.length;i+=4){const q=h()*255;d.data[i]=d.data[i+1]=d.data[i+2]=q;d.data[i+3]=255}g.putImageData(d,0,0)}
const grain=mk('div',null,null,`background:url(${grainC.toDataURL()});`);grain.id='grain';
const flash=mk('div',null,null,null);flash.id='flash';

/* ================= timeline tracks ================= */
const PHT=trk([
 [2.0,[0,-.5,-4,.06,-.55,.04]],[5.3,[0,-.5,-4,.02,.18,-.02],'io'],[6.0,[0,-.5,-4,0,0,0],'io'],[6.27,[0,-8.5,-6,-.5,.2,0],'i2'],
 [14.5,[0,-8,-6,-.5,0,0]],[15.0,[0,-.35,-4,0,-.1,0],'o3'],[15.45,[0,-.35,-4,0,0,0]],[15.85,[-.72,-.35,-4,0,.28,0],'io'],[16.95,[-.72,-.35,-4,0,.18,0]],[17.3,[0,-.35,-4,0,0,0],'io'],[18.3,[0,0,1.62,0,0,0],'i3'],
 [24.92,[3.6,-6.5,-6,0,-.9,.2]],[25.34,[1.22,-.45,-4.5,.04,-.42,.03],'o3'],[27.0,[1.22,-.45,-4.5,.03,-.32,.02]],[27.4,[.95,-.45,-4.5,0,-.26,0],'io'],[28.05,[.95,-.45,-4.5,0,-.2,0]],[28.45,[.95,-9,-6,.4,0,0],'i3'],
 [32.38,[0,-9,-5,-.4,0,0]],[32.82,[0,-.6,-3,0,-.18,0],'o3'],[35.4,[0,-.6,-3,0,.1,0],'l'],[35.62,[0,-.55,-3.2,0,.06,0]],[38.12,[0,-.55,-3.2,0,-.09,0],'l'],[38.45,[0,-9,-6,-.4,0,0],'i2'],
 [42.2,[0,-9,-5,-.3,0,0]],[42.6,[0,-.25,-4,0,0,0],'o3'],[43.45,[0,-.25,-4,0,0,0]],[44.4,[0,-.25,-4,.05,-.36,.05],'io'],[45.2,[0,.3,-5.2,.03,-.22,.03],'io'],[50.5,[0,.3,-5.2,.02,.12,-.01],'l']]);
const phVis=v=>(v>=2.0&&v<6.27)||(v>=14.5&&v<18.34)||(v>=24.92&&v<28.45)||(v>=32.38&&v<38.45)||v>=42.2;
const BGT=trk([[0,[.25,.3]],[2.4,[.25,.3]],[2.9,[1,.9]],[6.0,[.9,.85]],[6.3,[1.15,.3]],[9.4,[1.1,.3]],[9.9,[.45,1.05]],[13.4,[.5,1]],[13.9,[.85,.8]],[18.2,[.8,.8]],[18.5,[.5,1.1]],[24.6,[.5,1.1]],[25,[.9,.7]],[28.1,[.9,.7]],[28.5,[.6,1]],[32.3,[.6,1]],[32.7,[.9,.8]],[38.4,[.8,.8]],[38.8,[1.1,.6]],[42.2,[1,.6]],[42.6,[1,1]],[52,[1,1]]]);
const FLASH=[[1.5,.22,.1],[2.1,.35,.12],[2.52,.95,.17],[26.36,.92,.3],[43.42,.5,.3]];
const RGBP=[[1.5,.004,.12],[2.1,.007,.15],[2.52,.012,.3],[18.33,.006,.2],[43.42,.004,.2]];
const SHAKE=[[1.5,.06,.15],[2.1,.1,.2],[2.52,.13,.35],[12.88,.03,.15],[16.18,.04,.15],[31.96,.03,.15],[34.78,.03,.15],[41.86,.045,.18],[43.42,.06,.22]];
const BLOOMP=[[2.52,1.4,.5],[18.33,.8,.3],[43.42,1.0,.4]];
const tmpV=new THREE.Vector3();

/* ================= per-scene updates ================= */
function hook(v){const on=v<5.25;SA.grp.visible=on&&v>=2.52;CPL.visible=v<2.52;GP.visible=v>=2.52&&v<4.6;if(!on)return;
 if(v<2.53){drawCall(v);callTex.needsUpdate=true}
 const s=warpA(v);for(const d of SA.list){const u=Math.max(0,s-d.del);const m=d.m;m.position.set(d.cx+d.vx*u,d.cy+d.vy*u-1.3*u*u,d.vz*u);m.rotation.set(d.wx*u,d.wy*u,d.wz*u);const k=1-E.i2(lin(m.position.z,5.4,8.0));m.scale.setScalar(Math.max(k,.001));m.visible=k>.01}
 if(GP.visible){for(let i=0;i<NG;i++){const b=gB[i],u=Math.max(0,s-b[3]);gP[i*3]=P2[0]+b[0]*u;gP[i*3+1]=P2[1]+b[1]*u-1.5*u*u;gP[i*3+2]=b[2]*u}gGeo.attributes.position.needsUpdate=true;GP.material.opacity=1-lin(v,3.8,4.6)}}
function phone(v){PH.visible=phVis(v);if(!PH.visible)return;const p=PHT(v);const spin=v>5.32&&v<6.0?Math.PI*2*E.io(lin(v,5.32,6.0)):0;
 PH.position.set(p[0],p[1]+.05*Math.sin(v*1.4),p[2]);PH.rotation.set(p[3],p[4]+spin,p[5]+.012*Math.sin(v*.9));PH.updateMatrixWorld(true);
 drawScreen(v);sweepAt(phSw.material,v,[[2.95,3.5],[5.95,6.4],[15.25,15.8],[43.45,44.1],[48.15,48.8]],.5);
 G1.position.set(p[0]+1.3,p[1]+1.6,p[2]-3);G2.position.set(p[0]-1.6,p[1]-1.4,p[2]-3.5);}
function pains(v){BARS.forEach(([lab,ic,tin,ts],i)=>{const b=bars[i];const ex=9.3+i*.07;if(v<tin-.01||v>ex+.45){b.visible=false;return}
 const a=lin(v,tin,tin+.42),e=lin(v,ex,ex+.42),[x,y,z]=wp(360,[410,640,870][i],0),sp=E.o3(lin(v,ts,ts+.22)),rg=i===2&&v>8.5&&v<9.12;
 drawBar(i,sp,rg?v:0);const sd=i%2?1:-1;b.position.set(x+(rg?Math.sin(v*80)*.03:0)+E.i2(e)*6*sd,y,z+mix(-2.5,0,E.o3(a))-sp*.35);
 b.rotation.set(mix(-1.5,0,E.bk(a)),mix(.5,0,E.o3(a))*(i%2?-1:1)+E.i2(e)*.9*sd,sp*.035*(i%2?1:-1)+E.i2(e)*.25*sd);setOp(b,lin(v,tin,tin+.12)*(1-lin(v,ex+.25,ex+.42)))})}
function brand(v){const vis=v>9.6&&v<13.9;pZ.style.display='none';if(!vis){LT.visible=false;PIN.visible=false;RG1.forEach(m=>m.visible=false);return}
 const a=lin(v,9.68,10.4),e=lin(v,13.46,13.85),[x,y,z]=wp(360,386,1.2);
 LT.position.set(x,y+.05*Math.sin(v*1.6)+E.i3(e)*3.2,mix(-18,z,E.o3(a))-E.i3(e)*3);LT.rotation.set(mix(.6,0,E.o3(a))+.05*Math.sin(v*1.1),mix(-Math.PI*2.2,0,E.o3(a))+.16*Math.sin(v*.9),0);
 LT.scale.setScalar(mix(.6,1,E.bk(lin(v,9.95,10.45))));setOp(LT,lin(v,9.68,9.86)*(1-lin(v,13.66,13.85)));sweepAt(ltSw.material,v,[[10.5,11.15],[12.05,12.6]],.6);
 const [px,py,pz]=wp(360,1040,.5),u=lin(v,12.62,12.88);PIN.visible=v>=12.62;
 if(PIN.visible){const sq=v>12.88?Math.exp(-(v-12.88)*8)*Math.sin((v-12.88)*34)*.22:0;PIN.position.set(px,py+mix(5,0,E.i2(u))-E.i3(e)*4,pz);PIN.scale.set(1+sq*.6,1-sq,1);PIN.rotation.y=.3*Math.sin(v*1.3);
  PIN.userData.shd.visible=v>12.8;for(const m of PIN.userData.mats)m.transparent=true;PIN.userData.mats[0].opacity=PIN.userData.mats[1].opacity=1-lin(v,13.6,13.8);PIN.userData.mats[2].opacity=.6*lin(v,12.7,12.88)*(1-lin(v,13.5,13.7))}
 ringsAt(RG1,v,12.88,[px,py+.02,pz],1.5,.8);
 pZ.style.display=v>12.94&&v<13.85?'block':'none';const pa=lin(v,12.94,13.2);pZ.style.opacity=lin(v,12.94,13.04)*(1-lin(v,13.5,13.7));pZ.style.transform=`translateX(-50%) scale(${mix(.5,1,E.bk(pa))})`}
function browser(v){const vis=v>13.55&&v<15.24;BR.visible=vis;
 if(vis){drawBrowser(Math.floor(lin(v,13.74,14.62)*17));const a=lin(v,13.6,14.05),m=lin(v,15.0,15.34),[x,y,z]=wp(360,560,.5);PH.updateMatrixWorld(true);const tp=PH.visible?PH.localToWorld(tmpV.set(0,0,.3)):tmpV.set(0,-.35,-3.7);
  BR.position.set(mix(mix(x+5,x,E.o3(a)),tp.x,E.io(m)),mix(y+.04*Math.sin(v*1.5),tp.y,E.io(m)),mix(mix(z-1,z,E.o3(a)),tp.z,E.io(m)));BR.rotation.set(.04*Math.sin(v*1.2),mix(-1.1,0,E.bk(a))+.07*Math.sin(v*.8),0);
  BR.scale.setScalar(mix(1,.55,E.io(m)));setOp(BR,lin(v,13.6,13.72)*(1-lin(v,15.08,15.22)))}
 const dv=v>15.5&&v<17.3;DL.visible=dv;if(dv){const a=lin(v,15.55,15.9),e=lin(v,16.95,17.25),[x,y,z]=wp(572,700,-.5);DL.position.set(x,y-E.i2(e)*4+.05*Math.sin(v*2),z);DL.rotation.set(.1*Math.sin(v*1.3),mix(-3,0,E.o3(a))+.25*Math.sin(v*1.1),E.i2(e)*1.2);
  DL.scale.setScalar(mix(.2,1,E.bk(a)));for(const m of DL.userData.mats)m.opacity=lin(v,15.55,15.65)*(1-lin(v,17.1,17.25));const xa=lin(v,16.12,16.3);DL.userData.XG.visible=v>16.12;DL.userData.XG.scale.setScalar(mix(2.4,1,E.bk(xa)))}}
function burst(v){FCD.forEach(([k,w,h,px,py],i)=>{const c=FC[i];const t0=18.38+i*.09;const out=k==='sc'?99:(k==='t0'||k==='t1')?19.58:19.8;if(v<t0||v>(k==='sc'?25.05:20.3)){c.visible=false;return}
 const a=lin(v,t0,t0+.42),[x,y,z]=wp(px,py,0),r=srand(50+i);const r1=(r()-.5)*2,r2=(r()-.5)*2;
 const tile=k==='t0'||k==='t1';let X=tile?mix(x*.3,x,E.o3(a)):x,Y=tile?mix(y*.3,y,E.o3(a)):mix(y-.6,y,E.o3(a)),Z=mix(1.6,z,E.o3(a)),rx=mix(r1*1.5,.04*r2,E.bk(a)),ry=mix(r2*2,.06*r1,E.bk(a)),s=mix(.25,1,E.o3(a));
 rx+=.03*Math.sin(v*1.3+i);ry+=.04*Math.sin(v*1.1+i*2);
 if(k!=='sc'){const e=lin(v,out,out+.4);X+=E.i2(e)*(px<300?-5:px>420?5:0);Y+=E.i2(e)*(py>800?-6:0);Z+=E.i2(e)*2;rx+=E.i2(e)*1.2;setOp(c,lin(v,t0,t0+.1)*(1-lin(v,out+.25,out+.4)))}
 else{const m=lin(v,19.8,20.2),[sx,sy,sz]=wp(360,330,0);X=mix(X,sx,E.io(m));Y=mix(Y,sy,E.io(m));s=mix(s,620/600,E.io(m));const e=lin(v,24.68,25.0);Y+=E.i2(e)*5;Z+=E.i2(e)*2;rx-=E.i2(e)*1;setOp(c,lin(v,t0,t0+.1)*(1-lin(v,24.86,25.0)));drawSearch(Math.floor(lin(v,19.95,20.9)*17+.001),v>=19.9)}
 c.position.set(X,Y,Z);c.rotation.set(rx,ry,0);c.scale.setScalar(s)})}
function searchS(v){[[MC,21.52,408,-1],[PC,22.86,600,1]].forEach(([p,t0,top,side])=>{const vis=v>=t0&&v<25.05;p.visible=vis;if(!vis)return;const a=lin(v,t0,t0+.4),e=lin(v,24.7,25.0),[x,y,z]=wp(360,top,0);
 p.position.set(x+E.i2(e)*6*side,y,z+E.i2(e)*1.5);p.rotation.set(mix(-1.5,0,E.bk(a))+.025*Math.sin(v*1.2),.04*Math.sin(v*.9+t0)+E.i2(e)*side*.8,0);setOp(p.children[0],lin(v,t0,t0+.12)*(1-lin(v,24.86,25.0)))});
 const tv=v>=23.25&&v<25.05;TB.visible=tv;if(tv){const a=lin(v,23.25,23.6),e=lin(v,24.7,25.0),[x,y,z]=wp(360,935,0);TB.position.set(x,y+.06*Math.sin(v*1.8)-E.i2(e)*5,z);TB.rotation.set(0,mix(-2.5,0,E.o3(a))+.25*Math.sin(v*1.2),.05*Math.sin(v));TB.scale.setScalar(mix(.2,1,E.bk(a)));TB.material.opacity=lin(v,23.25,23.35)*(1-lin(v,24.86,25))}}
function rxS(v){const vis=v>=24.9&&v<27.45;RX.visible=vis;vfs.forEach(e=>e.style.opacity=0);if(!vis)return;
 const a=lin(v,24.92,25.42),[x,y,z]=wp(205,700,.6);let X=mix(-3.2,x,E.o3(a)),Y=mix(4.2,y,E.o3(a)),Z=mix(3,z,E.o3(a)),rx=mix(.6,-.05,E.o3(a)),ry=mix(-.8,.32,E.o3(a)),rz=mix(1.2,.1,E.o3(a))+.06*Math.sin(v*7)*(1-a),s=1;
 const pop=pulse(v,[[26.36,1,.12]]);s+=pop*.06;
 const m=lin(v,27.02,27.42);if(m>0){PH.updateMatrixWorld(true);const tp=PH.localToWorld(tmpV.set(.98,-.57,.25));X=mix(X,tp.x,E.io(m));Y=mix(Y,tp.y,E.io(m));Z=mix(Z,tp.z,E.io(m));s=mix(s,.22,E.io(m));ry=mix(ry,PH.rotation.y,E.io(m));rx=mix(rx,0,m);rz=mix(rz,0,m)}
 RX.position.set(X,Y+.03*Math.sin(v*1.7),Z);RX.rotation.set(rx,ry,rz);RX.scale.setScalar(s);rxMat.opacity=lin(v,24.92,25.0)*(1-lin(v,27.3,27.42));
 if(v>=25.96&&v<26.55){RX.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(RX);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const cx of [bb.min.x,bb.max.x])for(const cy of [bb.min.y,bb.max.y])for(const cz of [bb.min.z,bb.max.z]){tmpV.set(cx,cy,cz).project(cam);const sx=(tmpV.x+1)/2*W,sy=(1-tmpV.y)/2*H;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)}
  const k=lin(v,25.96,26.16),pad=mix(70,14,E.o3(k)),op=lin(v,25.96,26.04)*(1-lin(v,26.42,26.55));[[x0-pad,y0-pad],[x1+pad-56,y0-pad],[x0-pad,y1+pad-56],[x1+pad-56,y1+pad-56]].forEach(([l,t],i)=>{vfs[i].style.left=l+'px';vfs[i].style.top=t+'px';vfs[i].style.opacity=op})}}
function choiceS(v){CH.forEach((c,i)=>{const vis=v>=28.28&&v<32.62;if(!vis){c.visible=false;return}const t0=28.3+i*.08,a=lin(v,t0,t0+.42),e=lin(v,32.3,32.6);
 const sel=i===0?E.o3(lin(v,29.0,29.2))*(1-E.o3(lin(v,30.1,30.3))):E.o3(lin(v,30.1,30.3));drawChoice(i,sel);
 const [x,y,z]=wp(i===0?532:188,470,0);c.position.set(x,y+.04*Math.sin(v*1.4+i)+E.i2(e)*5,z+.35*sel);c.rotation.set(.03*Math.sin(v*1.2),mix(i?1.5:-1.5,0,E.bk(a))+(i?.05:-.05),0);c.scale.setScalar(1+.07*sel);setOp(c,lin(v,t0,t0+.12)*(1-lin(v,32.45,32.6))) });
 const mv=v>=31.6&&v<32.38;MAP.visible=mv;const [mx,my,mz]=wp(360,905,0);if(mv){const a=lin(v,31.6,31.95);MAP.position.set(mx,my-mix(.6,0,E.o3(a)),mz);MAP.scale.setScalar(mix(.7,1,E.o3(a)));MAP.material.opacity=lin(v,31.6,31.8)*(1-lin(v,32.2,32.36));MAP.rotation.z=.08*Math.sin(v*.6)}
 PIN2.visible=v>=31.72&&v<32.38;if(PIN2.visible){const u=lin(v,31.72,31.96),sq=v>31.96?Math.exp(-(v-31.96)*8)*Math.sin((v-31.96)*34)*.22:0;PIN2.position.set(mx,my+mix(5,0,E.i2(u)),mz);PIN2.scale.set(1+sq*.6,1-sq,1);PIN2.rotation.y=.3*Math.sin(v*1.3);const o=1-lin(v,32.2,32.36);PIN2.userData.mats[0].opacity=PIN2.userData.mats[1].opacity=o;PIN2.userData.mats[2].opacity=.6*lin(v,31.85,31.96)*o}
 ringsAt(RG2,v,31.96,[mx,my+.02,mz],1.6,.8,.12,.4);RG2.forEach(m=>m.material.opacity*=1-lin(v,32.2,32.36));
 pZ2.style.display=v>31.9&&v<32.38?'block':'none';pZ2.style.opacity=lin(v,31.9,32.0)*(1-lin(v,32.2,32.36));pZ2.style.transform=`translateX(-50%) scale(${mix(.5,1,E.bk(lin(v,31.9,32.15)))})`}
function formS(v){const cv=v>=34.76&&v<35.55;CK.visible=cv;const [x,y,z]=wp(360,700,1.5);if(cv){const a=lin(v,34.76,35.1),e=lin(v,35.32,35.52);CK.position.set(x,y,z);CK.rotation.set(.1*Math.sin(v*3),mix(-Math.PI,0,E.o3(a)),0);CK.scale.setScalar(mix(0,1,E.bk2(a))*(1-E.i2(e)));for(const m of CK.userData.mats)m.opacity=1-e}
 ringsAt(RG3,v,34.78,[x,y,z-.05],2.2,.7,.12,.6);
 CF.visible=v>=34.78&&v<36.2;if(CF.visible){const u=v-34.78;for(let i=0;i<NCF;i++){const b=cfB[i];dummy.position.set(x+b[0]*u*.9,y+b[1]*u-3.2*u*u,z+b[2]*u);dummy.rotation.set(b[3]+u*b[3],b[4]+u*b[4],b[5]);dummy.updateMatrix();CF.setMatrixAt(i,dummy.matrix)}CF.instanceMatrix.needsUpdate=true;CF.material.opacity=1-lin(v,35.7,36.2)}}
function docS(v){const vis=v>=38.52&&v<42.55;DOC.visible=PL.visible=vis;
 if(vis){const a=lin(v,38.55,38.98),e=lin(v,42.14,42.46),[x,y,z]=wp(360,450,.5);DOC.position.set(x,y+.04*Math.sin(v*1.3)+E.i2(e)*5,z);DOC.rotation.set(mix(.4,0,E.o3(a))+.03*Math.sin(v),mix(-1.3,0,E.bk(a))+.08*Math.sin(v*.8),0);DOC.scale.setScalar(mix(.7,1,E.o3(a)));setOp(DOC,lin(v,38.55,38.68)*(1-lin(v,42.3,42.46)));sweepAt(docSw.material,v,[[38.98,39.6],[40.42,41.0]],.45);
  const b=lin(v,39.12,39.5),[px,py,pz]=wp(360,735,.5);PL.position.set(px,py+E.i2(e)*5,pz);PL.rotation.set(mix(-1.5,0,E.bk(b))+.03*Math.sin(v*1.1),.05*Math.sin(v*.9),0);setOp(PL,lin(v,39.12,39.24)*(1-lin(v,42.26,42.42)))}
 const cv=v>=40.42&&v<42.24;cnt.style.display=cntl.style.display=cv?'block':'none';
 if(cv){const n=Math.min(10,Math.floor(lin(v,40.5,41.8)*10+.0001));cnt.textContent='+'+n;const sl=lin(v,41.84,42.1);const xo=lin(v,42.06,42.22),o=lin(v,40.42,40.55)*(1-xo);cnt.style.opacity=o;cnt.style.transform=`scale(${(n>=10?mix(1.35,1,E.bk(sl)):mix(.6,1,E.bk(lin(v,40.42,40.7))))*(1-.25*E.i2(xo))})`;
  cntl.style.opacity=lin(v,40.6,40.75)*(1-lin(v,42.02,42.18));cntl.style.transform=`translateY(${(1-E.o3(lin(v,40.6,40.9)))*24+E.i2(lin(v,42.02,42.18))*30}px)`}
 bursts.forEach((b,i)=>{const t0=41.86+i*.1,u=lin(v,t0,t0+.5);if(v<t0||u>=1){b.style.opacity=0;return}const r=60+u*260;b.style.left=(360-r)+'px';b.style.top=(930-r)+'px';b.style.width=b.style.height=2*r+'px';b.style.opacity=(1-u)*.9*(1-lin(v,42.06,42.22));b.style.borderColor=i===1?'#ffffff':'#ff4b3e'})}
function asm(v){const vis=v>=42.5&&v<43.43;SB.grp.visible=vis;if(!vis)return;const s=1.15*(1-E.i2(lin(v,42.52,43.42)));
 for(const d of SB.list){const m=d.m;m.position.set(d.cx+d.vx*s,d.cy+d.vy*s-.6*s*s,d.vz*s);m.rotation.set(d.wx*s,d.wy*s,d.wz*s)}
 frontB.opacity=1;}
function endS(v){const uv=v>=44.9;url.style.display=uv?'block':'none';if(uv){const n=Math.floor(lin(v,45.1,46.85)*17+.0001);url.innerHTML='app.emtiazlab.com'.slice(0,n)+(n<17&&Math.floor(v*4)%2===0?'<i></i>':'')+(n===0?'&#8203;':'');
  const a=lin(v,44.9,45.2);url.style.opacity=lin(v,44.9,45.0);url.style.transform=`translateX(-50%) scale(${mix(.5,1,E.bk(a))})`;}
 const sv=v>=47.85;sub.style.display=sv?'block':'none';if(sv){sub.style.opacity=lin(v,47.85,48.1);sub.style.transform=`translateY(${(1-E.o3(lin(v,47.85,48.2)))*18}px)`}}
function fx(v){const fl=Math.max(pulse(v,FLASH),v>18.12&&v<18.33?E.i2(lin(v,18.12,18.33)):pulse(v,[[18.33,1,.28]]));flash.style.opacity=cl(fl);
 const am=pulse(v,RGBP);RGB.uniforms.amount.value=am;RGB.enabled=am>.0004;BLM.strength=.5+pulse(v,BLOOMP);
 const b=BGT(v);bgU.i1.value=b[0];bgU.i2.value=b[1];bgU.p1.value.set(.78+.06*Math.sin(v*.3),.72+.05*Math.sin(v*.23));bgU.p2.value.set(.2+.06*Math.sin(v*.27+1),.28+.05*Math.sin(v*.31));
 const gp=PH.visible?1:0;G1.material.opacity=.22*gp*b[0];G2.material.opacity=.2*gp*b[1];
 grain.style.transform=`translate(${(Math.floor(v*30)*37)%60}px,${(Math.floor(v*30)*53)%60}px)`}

/* ================= main ================= */
function seek(t){const v=t-O;window._v=v;updDust(v);
 const shk=pulse(v,SHAKE);cam.position.set(.05*Math.sin(v*.55)+shk*Math.sin(v*93.1),.04*Math.sin(v*.8+1)+shk*Math.cos(v*71.7),10);cam.lookAt(.02*Math.sin(v*.4),0,0);
 hook(v);phone(v);pains(v);brand(v);browser(v);burst(v);searchS(v);rxS(v);choiceS(v);formS(v);docS(v);asm(v);endS(v);fx(v);updHL(v);
 CP.render()}
window.seek=seek;window.dbg={isl,sheen,BLM,RGB,scrMat,PH,dust,G1,G2,bez};
window.EV=[];
{const L=[[-1.48,'ringback',1],[-.5,'ringback',.85],[0,'click',1],[.03,'hangup',.9],[.06,'whooshS',.55],[.04,'thudS',.7],[.46,'thudS',.6],[1.3,'swish',.6],[1.33,'thudS',.6],
 [1.5,'crack',1],[1.5,'thump',.55],[1.87,'riser',.55],[2.07,'thudS',.5],[2.1,'crack2',1],[2.1,'impact',.5],[2.52,'shatter',1],[2.52,'boom',1],[2.52,'subdrop',.9],[2.52,'impact',.7],
 [2.62,'power',.6],[2.95,'shimmer',.5],[5.33,'zoom',.8],[5.98,'shimmer',.45],[6.0,'fallS',.45],
 [6.1,'whip',.7],[6.74,'strike',.9],[6.76,'stamp',.45],[7.0,'whip',.7],[7.62,'strike',.9],[7.64,'stamp',.45],[7.92,'whip',.7],[8.5,'buzz',.7],[9.16,'strike',.9],[9.18,'stamp',.55],[9.3,'whip',.75],[9.37,'whip',.6],[9.44,'whip',.5],
 [9.68,'whooshU',.8],[10.38,'impact',.35],[10.5,'shimmer',.5],[12.05,'shimmer',.35],[12.62,'fallS',.6],[12.88,'thump',.9],[12.9,'ripple',.6],[12.95,'pop',.6],
 [13.46,'swish',.6],[13.6,'whooshS',.7],[13.74,'type',.8],[14.5,'whooshL',.6],[15.0,'zoom',.6],[15.22,'pop',.7],[15.24,'shimmer',.45],[15.55,'bloop',.7],[16.12,'stamp',.9],[16.12,'strike',.6],[16.95,'fall',.6],
 [17.3,'zoom',.9],[18.33,'impact',.7],[18.33,'boomS',.6],[18.4,'pop',.6],[18.49,'pop',.6],[18.58,'pop',.6],[18.67,'pop',.6],[18.76,'pop',.6],
 [19.58,'swish',.65],[19.8,'whooshS',.5],[19.95,'type',.8],[21.52,'line',.7],[21.56,'tick',.5],[22.86,'line',.7],[22.9,'tick',.5],[23.25,'bloop',.6],
 [24.68,'swish',.7],[24.95,'slide',.5],[24.92,'paper',.8],[25.96,'focus',.7],[26.36,'shutter',1],[26.36,'flashzap',.6],[27.02,'whooshS',.7],[27.42,'pop',.7],[27.45,'ding',.5],
 [28.05,'swish',.6],[28.3,'whip',.6],[28.38,'whip',.5],[29.0,'click',.8],[29.02,'bloop',.6],[30.1,'click',.8],[30.12,'bloop',.6],[31.6,'whooshU',.6],[31.72,'fallS',.5],[31.96,'thump',.8],[31.98,'ripple',.6],[31.9,'pop',.5],
 [32.3,'swish',.6],[32.4,'slide',.5],[32.6,'type2',.8],[33.28,'type2',.8],[33.94,'type2',.8],[34.76,'impact',.6],[34.78,'chime',.8],[34.78,'popper',.7],
 [35.36,'swish',.5],[35.86,'msg',.8],[36.4,'typing',.5],[37.0,'ding',.7],[37.62,'msg',.6],
 [38.14,'fall',.6],[38.55,'whip',.6],[38.98,'shimmer',.5],[39.12,'whooshS',.6],[40.42,'pop',.5],
 [41.86,'impact',.8],[41.88,'ring2',.6],[42.22,'swish',.6],[42.3,'slide',.4],[42.5,'assemble',1],[43.42,'impact',.8],[43.42,'boomS',.6],[43.45,'shimmer',.6],
 [44.54,'pop',.6],[44.9,'bloop',.5],[45.1,'type',.8],[45.9,'type',.7],[46.94,'whooshS',.5],[47.02,'fallS',.4],[47.34,'thump',.7],[47.36,'pop',.7],[47.4,'shimmer',.5],[47.85,'swish',.4],[48.15,'boom',.8],[48.18,'shimmer',.6]];
 for(let k=1;k<=10;k++)L.push([40.5+(k-.5)*.13,'tick',.55]);
 window.EV=L.map(([v,k,g])=>[+(v+O).toFixed(3),k,g]).sort((a,b)=>a[0]-b[0])}

/* ================= QA ================= */
window.qa=t=>{seek(t);S.updateMatrixWorld(true);const B=[];
 for(const h of HL){if(h.d.style.display==='none'||+h.d.style.opacity<.05)continue;h.d.querySelectorAll('.lw').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0)B.push(['hl:'+e.textContent.trim(),r.left,r.top,r.right,r.bottom])})}
 for(const e of [pZ,pZ2,cnt,cntl,url,sub]){if(e.style.display!=='block'||+e.style.opacity<.05)continue;const rg=document.createRange();rg.selectNodeContents(e);const r=(e===pZ||e===pZ2||e===url)?e.getBoundingClientRect():rg.getBoundingClientRect();B.push(['dom:'+e.textContent.trim().slice(0,14),r.left,r.top,r.right,r.bottom])}
 for(const [n,m,opf] of TXT){if(opf()<.1)continue;let vis=true;for(let o=m;o;o=o.parent)if(!o.visible){vis=false;break}if(!vis)continue;const bb=new THREE.Box3().setFromObject(m);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const cx of [bb.min.x,bb.max.x])for(const cy of [bb.min.y,bb.max.y])for(const cz of [bb.min.z,bb.max.z]){tmpV.set(cx,cy,cz).project(cam);const sx=(tmpV.x+1)/2*W,sy=(1-tmpV.y)/2*H;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)}B.push(['3d:'+n,x0,y0,x1,y1])}
 const hits=[];for(let i=0;i<B.length;i++){const a=B[i];if(a[0].startsWith('hl')||a[0].startsWith('dom')){if(a[1]<24||a[3]>W-24||a[2]<24||a[4]>H-24)hits.push('edge '+a[0])}
  for(let j=i+1;j<B.length;j++){const c=B[j];if(a[1]<c[3]-2&&c[1]<a[3]-2&&a[2]<c[4]-2&&c[2]<a[4]-2)hits.push(a[0]+' X '+c[0])}}
 return {hits,B:B.map(b=>[b[0],...b.slice(1).map(Math.round)])}};
seek(0);
if(location.search.includes('cover')&&!location.search.includes('cover6')){
 // ---------- 3D pieces ----------
 const podMat=new THREE.MeshPhysicalMaterial({color:'#132a63',metalness:.35,roughness:.22,clearcoat:1,clearcoatRoughness:.12});
 const POD=new THREE.Group();
 const p1=new THREE.Mesh(new THREE.CylinderGeometry(2.45,2.55,.36,128),podMat);
 const p2=new THREE.Mesh(new THREE.CylinderGeometry(2.05,2.12,.22,128),podMat);p2.position.y=.29;
 const rimM=new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.35,.25)});
 const rim1=new THREE.Mesh(new THREE.TorusGeometry(2.46,.02,10,200),rimM);rim1.rotation.x=Math.PI/2;rim1.position.y=.18;
 const rim2=new THREE.Mesh(new THREE.TorusGeometry(2.06,.016,10,200),rimM);rim2.rotation.x=Math.PI/2;rim2.position.y=.4;
 POD.add(p1,p2,rim1,rim2);S.add(POD);
 function disc(map,rad,d,body,inten){const g=new THREE.Group();const sh=new THREE.Shape();sh.absarc(0,0,rad,0,Math.PI*2,false);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:5,curveSegments:128});geo.translate(0,0,-d);
  const bm=new THREE.MeshPhysicalMaterial({color:body,roughness:.26,metalness:0,clearcoat:1,clearcoatRoughness:.1});
  const fm=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:new THREE.Color(inten,inten,inten)});
  const f=new THREE.Mesh(new THREE.CircleGeometry(rad*.99,160),fm);f.position.z=.036;f.renderOrder=2;g.add(new THREE.Mesh(geo,bm),f);g.userData.front=f;S.add(g);return g}
 const BCV=mkc(900,900);{const g=BCV.getContext('2d');const gr=g.createRadialGradient(330,280,60,450,450,470);gr.addColorStop(0,'#ff7a63');gr.addColorStop(.5,'#e5392d');gr.addColorStop(1,'#9d1a12');
  g.fillStyle=gr;g.fillRect(0,0,900,900);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=7;g.setLineDash([22,15]);g.beginPath();g.arc(450,450,392,0,Math.PI*2);g.stroke();g.setLineDash([]);
  g.fillStyle='#fff';g.textAlign='center';g.shadowColor='rgba(80,0,0,.45)';g.shadowBlur=18;g.shadowOffsetY=8;
  g.direction='ltr';g.font='900 300px Cairo';g.fillText('30%',450,505);g.direction='rtl';g.font='800 132px Cairo';g.fillText('خصم',450,680)}
 const BADGE=disc(ctex(BCV),1.18,.26,'#b8241b',.97);
 const icoCal=await loadImg('a/ico_cal.png'),icoTub=IM.tubes;
 function tileTex(img){const c=mkc(400,400),g=c.getContext('2d');const gr=g.createLinearGradient(0,0,400,400);gr.addColorStop(0,'#27478c');gr.addColorStop(1,'#132a63');g.fillStyle=gr;g.fillRect(0,0,400,400);
  const s=230,ar=img.width/img.height;g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=24;g.shadowOffsetY=10;g.drawImage(img,200-s*Math.min(1,ar)/2,200-s/Math.max(1,ar)/2,s*Math.min(1,ar),s/Math.max(1,ar));return ctex(c)}
 const TW=1.25,T1=card(tileTex(icoTub),TW,TW,{r:.3,d:.16,body:'#1b3672',inten:.97}),T2=card(tileTex(icoCal),TW,TW,{r:.3,d:.16,body:'#1b3672',inten:.97});
 // ---------- DOM overlay ----------
 const cov=document.createElement('div');cov.id='cov';cov.style.cssText='position:absolute;left:0;top:0;width:720px;height:1280px;pointer-events:none;direction:rtl;font-family:Cairo;color:#fff';
 document.body.appendChild(cov);
 const logoURL=LOGO.toDataURL();
 cov.innerHTML=`
 <div style="position:absolute;inset:0;background:radial-gradient(ellipse 75% 62% at 50% 52%,rgba(0,0,0,0) 58%,rgba(2,6,24,.5) 100%)"></div>
 <div id="cTop" style="position:absolute;left:0;right:0;top:52px;display:flex;flex-direction:column;align-items:center;gap:42px">
  <div id="cLock" style="display:flex;align-items:center;gap:16px">
   <img src="${logoURL}" style="width:70px;height:70px;border-radius:18px;box-shadow:0 10px 26px rgba(0,0,0,.45),0 0 0 2px rgba(255,255,255,.15)">
   <div style="display:flex;flex-direction:column;line-height:1.15">
    <span class="ct" style="font-weight:900;font-size:33px">معمل امتياز</span>
    <span class="ct" style="font-weight:700;font-size:20px;color:#ff7a6c">للتحاليل الطبية – زفتى</span></div></div>
  <div id="cHL" style="display:flex;flex-direction:column;align-items:center;line-height:1.02;text-shadow:0 8px 28px rgba(0,0,0,.55)">
   <span class="ct" style="font-weight:900;font-size:92px;text-shadow:0 5px 0 #0c1d4a,0 12px 30px rgba(0,0,0,.55)">احجز تحليلك</span>
   <span class="ct" style="font-weight:900;font-size:92px;color:#ff4b3e;text-shadow:0 5px 0 #7a130c,0 0 34px rgba(255,60,40,.3),0 12px 30px rgba(0,0,0,.55)">من موبايلك</span></div></div>
 <div id="cOff" style="position:absolute;width:250px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center">
  <div style="display:flex;flex-direction:column;line-height:1.18;text-shadow:0 6px 18px rgba(0,0,0,.6)">
   <span class="ct" style="font-weight:800;font-size:36px">على أول حجز</span><span class="ct" style="font-weight:800;font-size:36px">من التطبيق</span></div>
  <span class="ct" style="font-weight:800;font-size:25px;color:#e5392d;background:#fff;border-radius:40px;padding:4px 24px 6px;box-shadow:0 8px 22px rgba(0,0,0,.35)">لفترة محدودة</span></div>
 <div id="cURL" style="position:absolute;left:50%;transform:translateX(-50%);bottom:58px;display:flex;align-items:center;gap:18px;direction:ltr;background:linear-gradient(#ffffff,#e9eef8);border-radius:60px;padding:12px 14px 12px 34px;box-shadow:0 16px 40px rgba(0,0,0,.45),0 0 0 3px rgba(255,255,255,.18)">
  <span class="ct" style="font-family:Alexandria;font-weight:700;font-size:36px;color:#152954;letter-spacing:.2px">app.emtiazlab.com</span>
  <span style="width:58px;height:58px;border-radius:50%;background:#e5392d;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(229,57,45,.5)">
   <svg width="26" height="26" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>`;
 const keepSet=new Set([bg,dust,G1,G2,PH,POD,BADGE,T1,T2]);
 const proj=(o)=>{o.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(o);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const cx of [bb.min.x,bb.max.x])for(const cy of [bb.min.y,bb.max.y])for(const cz of [bb.min.z,bb.max.z]){const p=new THREE.Vector3(cx,cy,cz).project(cam);const sx=(p.x+1)/2*W,sy=(1-p.y)/2*H;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)}return [x0,y0,x1,y1]};
 window.coverRender=(P={})=>{
  seek(P.t??17.5);
  for(const o of S.children){if(o.isLight)continue;o.visible=keepSet.has(o)}
  document.getElementById('ov').style.display='none';
  cam.position.set(0,0,10);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
  const [px,py,pz]=wp(P.phx??300,P.phy??735,P.phz??-3.2);PH.position.set(px,py,pz);PH.rotation.set(P.prx??.06,P.pry??.42,P.prz??-.035);PH.scale.setScalar(1);
  PH.updateMatrixWorld(true);const pb=new THREE.Box3().setFromObject(PH);
  POD.scale.setScalar(P.pods??1);POD.position.set(px+(P.podx??.15),pb.min.y-.4*(P.pods??1),pz-(P.podz??.2));POD.rotation.set(0,0,0);
  const [bx,by,bz]=wp(P.bx??548,P.by??700,P.bz??1.0);BADGE.position.set(bx,by,bz);BADGE.rotation.set(P.brx??.1,P.bry??-.38,P.brz??.08);
  const [t1x,t1y,t1z]=wp(P.t1x??92,P.t1y??520,P.t1z??-.6);T1.position.set(t1x,t1y,t1z);T1.rotation.set(.18,.55,-.12);setOp(T1,1);
  const [t2x,t2y,t2z]=wp(P.t2x??640,P.t2y??1010,P.t2z??-1.4);T2.position.set(t2x,t2y,t2z);T2.rotation.set(-.15,-.6,.1);setOp(T2,1);
  bgU.i1.value=P.i1??.95;bgU.i2.value=P.i2??1.0;bgU.p1.value.set(P.p1x??.82,P.p1y??.42);bgU.p2.value.set(P.p2x??.2,P.p2y??.6);
  G1.position.set(bx,by,-6);G1.material.opacity=P.g1??.38;G1.scale.setScalar(1);G2.position.set(px-.6,py+.6,-8);G2.material.opacity=P.g2??.42;G2.scale.setScalar(1);
  RGB.uniforms.amount.value=P.rgb??.0007;BLM.strength=P.blm??.55;
  phSw.material.map.offset.set(P.sw??.32,0);phSw.material.opacity=P.swo??.2;
  CP.render();
  // place the offer block under the badge (flow: badge -> gap -> text)
  const b=proj(BADGE),off=document.getElementById('cOff');const cx=(b[0]+b[2])/2;off.style.left=Math.round(Math.min(720-24-250,Math.max(24,cx-125)))+'px';off.style.top=Math.round(b[3]+(P.offGap??18))+'px';
  const T=[];cov.querySelectorAll('.ct').forEach(e=>{const r=e.getBoundingClientRect();T.push(['t:'+e.textContent.trim(),r.left,r.top,r.right,r.bottom])});
  const u=document.getElementById('cURL').getBoundingClientRect();T.push(['urlpill',u.left,u.top,u.right,u.bottom]);
  const bd=(()=>{BADGE.updateMatrixWorld(true);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<64;i++){const a=i/64*Math.PI*2;for(const z of [.04,-.3]){const p=new THREE.Vector3(Math.cos(a)*1.215,Math.sin(a)*1.215,z).applyMatrix4(BADGE.matrixWorld).project(cam);const sx=(p.x+1)/2*W,sy=(1-p.y)/2*H;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)}}return [x0,y0,x1,y1]})();
  T.push(['3d:badge',...bd],['3d:phone',...proj(PH)],['3d:tile1',...proj(T1)],['3d:tile2',...proj(T2)],['3d:podium',...proj(POD)]);
  const hits=[];for(let i=0;i<T.length;i++){const a=T[i];if(a[1]<24||a[3]>W-24||a[2]<20||a[4]>H-20)hits.push('edge '+a[0]);
   for(let j=i+1;j<T.length;j++){const c=T[j];if((a[0].startsWith('3d')&&c[0].startsWith('3d'))||(c[0]==='urlpill'&&a[0].includes('emtiazlab')))continue;if(a[1]<c[3]&&c[1]<a[3]&&a[2]<c[4]&&c[2]<a[4])hits.push(a[0]+' X '+c[0])}}
  return {hits,boxes:T.map(x=>[x[0],...x.slice(1).map(Math.round)])}};
}

if(location.search.includes('cover6')){
 const cov=document.createElement('div');cov.id='cov';cov.style.cssText='position:absolute;left:0;top:0;width:720px;height:1280px;pointer-events:none;direction:rtl;font-family:Cairo;color:#fff';
 document.body.appendChild(cov);const logoURL=LOGO.toDataURL();
 cov.innerHTML=`
 <div style="position:absolute;inset:0;background:radial-gradient(ellipse 78% 64% at 50% 56%,rgba(0,0,0,0) 56%,rgba(2,6,24,.55) 100%)"></div>
 <div style="position:absolute;inset:0;background:radial-gradient(ellipse 62% 17% at 50% 24%,rgba(4,9,32,.5),rgba(4,9,32,0) 100%)"></div>
 <div id="cTop" style="position:absolute;left:0;right:0;top:46px;display:flex;flex-direction:column;align-items:center;gap:44px">
  <div style="display:flex;align-items:center;gap:16px">
   <img src="${logoURL}" style="width:70px;height:70px;border-radius:18px;box-shadow:0 10px 26px rgba(0,0,0,.45),0 0 0 2px rgba(255,255,255,.15)">
   <div style="display:flex;flex-direction:column;line-height:1.15">
    <span class="ct" style="font-weight:900;font-size:33px">معمل امتياز</span>
    <span class="ct" style="font-weight:700;font-size:20px;color:#ff7a6c">للتحاليل الطبية – زفتى</span></div></div>
  <div style="display:flex;flex-direction:column;align-items:center;gap:14px">
   <span class="ct" style="font-weight:800;font-size:34px;line-height:1.25;background:#e5392d;border-radius:40px;padding:2px 26px 6px;box-shadow:0 10px 26px rgba(229,57,45,.35),0 0 0 2px rgba(255,255,255,.18)">اقفل التليفون!</span>
   <div style="display:flex;flex-direction:column;align-items:center;line-height:1.02">
    <span class="ct" style="font-weight:900;font-size:100px;text-shadow:0 5px 0 #0c1d4a,0 12px 30px rgba(0,0,0,.55)">المعمل كله</span>
    <span class="ct" style="font-weight:900;font-size:100px;color:#ff4b3e;text-shadow:0 5px 0 #7a130c,0 0 34px rgba(255,60,40,.3),0 12px 30px rgba(0,0,0,.55)">جوه موبايلك</span></div></div></div>
 <div id="cURL" style="position:absolute;left:50%;transform:translateX(-50%);bottom:52px;display:flex;align-items:center;gap:18px;direction:ltr;background:linear-gradient(#ffffff,#e9eef8);border-radius:60px;padding:12px 14px 12px 34px;box-shadow:0 16px 40px rgba(0,0,0,.45),0 0 0 3px rgba(255,255,255,.18)">
  <span class="ct" style="font-family:Alexandria;font-weight:700;font-size:36px;color:#152954">app.emtiazlab.com</span>
  <span style="width:58px;height:58px;border-radius:50%;background:#e5392d;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(229,57,45,.5)">
   <svg width="26" height="26" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>`;
 const RCV=mkc(1024,1024);{const g=RCV.getContext('2d');const r=srand(31);g.translate(512,512);
  for(let i=0;i<34;i++){const a=r()*6.283,w=.012+r()*.05,L=380+r()*130;const gr=g.createLinearGradient(0,0,Math.cos(a)*L,Math.sin(a)*L);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');
   g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.arc(0,0,L,a-w,a+w);g.closePath();g.fill()}
  const cg2=g.createRadialGradient(0,0,0,0,0,300);cg2.addColorStop(0,'rgba(255,255,255,1)');cg2.addColorStop(.25,'rgba(255,255,255,.45)');cg2.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=cg2;g.fillRect(-512,-512,1024,1024)}
 const RAYS=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:ctex(RCV),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:'#9fc3ff',opacity:.5}));S.add(RAYS);
 const EXTRA=SA.list.map(d=>{const m=d.m.clone();S.add(m);m.visible=false;return {m}});
 const frontC=new THREE.MeshPhysicalMaterial({color:'#081330',roughness:.05,metalness:.25,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.6,emissive:'#14285a',emissiveIntensity:.45});
 const proj=o=>{o.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(o);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const cx of [bb.min.x,bb.max.x])for(const cy of [bb.min.y,bb.max.y])for(const cz of [bb.min.z,bb.max.z]){const p=new THREE.Vector3(cx,cy,cz).project(cam);const sx=(p.x+1)/2*W,sy=(1-p.y)/2*H;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)}return [x0,y0,x1,y1]};
 const inter=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
 window.coverV6=(P={})=>{
  seek(P.t??6.0);
  for(const o of S.children){if(o.isLight)continue;o.visible=(o===bg||o===dust||o===G1||o===G2||o===PH||o===SA.grp||o===GP)}SA.grp.visible=true;
  document.getElementById('ov').style.display='none';
  cam.position.set(0,0,10);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
  const [px,py,pz]=wp(P.phx??360,P.phy??772,P.phz??-8.2);PH.position.set(px,py,pz);PH.rotation.set(P.prx??.05,P.pry??-.24,P.prz??.06);PH.scale.setScalar(1);
  const pb=proj(PH),M=P.m??14;
  const keep=[...cov.querySelectorAll('.ct'),document.getElementById('cURL')].map(e=>{const r=e.getBoundingClientRect();return [r.left-M,r.top-M,r.right+M,r.bottom+M]});
  const scr=[pb[0]+(P.sxm??46),pb[1]+(P.sym??60),pb[2]-(P.sxm??46),pb[3]-(P.sym??60)];
  const rr=srand(P.seed??5),cxp=(pb[0]+pb[2])/2,cyp=(pb[1]+pb[3])/2;let shown=0;
  const zmin=P.zmin??-7.5,zmax=P.zmax??1.2;
  for(const o of EXTRA)o.m.visible=false;RAYS.visible=false;
  if(P.mode2){const all=[...SA.list.map(d=>({m:d.m,d})),...EXTRA.map((o,i)=>({m:o.m,d:SA.list[i]}))];const core=[pb[0]+(P.cx0??70),pb[1]+(P.cy0??150),pb[2]-(P.cx0??70),pb[3]-(P.cy1??170)];
   all.forEach(({m,d},i)=>{m.material=[frontC,sideGlass];const inner=i%3!==2;const a=rr()*6.283;
    const z=inner?mix(P.izmin??-7.6,P.izmax??-4.5,rr()):mix(P.ozmin??-4.5,P.ozmax??2.2,Math.pow(rr(),1.2));
    const ex=inner?(P.iex??150)+rr()*(P.isp??130):(P.oex??250)+rr()*(P.osp??300),ey=inner?(P.iey??300)+rr()*(P.isp??130):(P.oey??360)+rr()*(P.osp??300);
    const [wx,wy,wz]=wp(cxp+Math.cos(a)*ex,cyp-Math.sin(a)*ey,z);m.position.set(wx,wy,wz);m.rotation.set((rr()-.5)*2.8,(rr()-.5)*2.8,rr()*6.283);
    const sc=inner?mix(P.ismin??.22,P.ismax??.45,rr()):mix(P.osmin??.45,P.osmax??.95,rr());m.scale.set(sc,sc,sc*(P.thick??1));m.visible=true;const b=proj(m);
    const off=b[2]<-80||b[0]>W+80||b[3]<-80||b[1]>H+80;m.visible=!off&&!keep.some(k=>inter(b,k))&&!inter(b,core);if(m.visible)shown++});
   const [rx,ry]=wp(cxp,cyp-(P.rayUp??80),-13);RAYS.position.set(rx,ry,-13);RAYS.scale.setScalar(P.raySc??26);RAYS.rotation.z=P.rayRot??.2;RAYS.material.opacity=P.rayO??.5;RAYS.visible=true}
  for(const d of SA.list){if(P.mode2)break;const m=d.m;m.material=[frontC,sideGlass];
   if(P.natural){if(!m.visible)continue;m.scale.multiplyScalar(P.nsc??1);m.scale.z*=P.thick??1;const b=proj(m);const off=b[2]<-60||b[0]>W+60||b[3]<-60||b[1]>H+60;
    m.visible=!off&&!keep.some(k=>inter(b,k))&&!inter(b,scr);if(m.visible)shown++;continue}
   const a=Math.atan2(d.cy,d.cx)+(rr()-.5)*.6,z=mix(zmin,zmax,Math.pow(rr(),P.zpow??1.4));
   const ex=(P.ex??230)+rr()*(P.spread??300),ey=(P.ey??330)+rr()*(P.spread??300);
   const [wx,wy,wz]=wp(cxp+Math.cos(a)*ex,cyp-Math.sin(a)*ey,z);m.position.set(wx,wy,wz);
   m.rotation.set((rr()-.5)*2.6,(rr()-.5)*2.6,rr()*6.283);m.scale.setScalar(mix(P.smin??.3,P.smax??.72,(z-zmin)/(zmax-zmin)));m.scale.z*=P.thick??1;
   m.visible=true;const b=proj(m);const off=b[2]<-60||b[0]>W+60||b[3]<-60||b[1]>H+60;
   m.visible=!off&&!keep.some(k=>inter(b,k))&&!inter(b,scr);if(m.visible)shown++}
  const v3=new THREE.Vector3();let sp=0;for(let i=0;i<NG;i++){let ok=false;for(let tr=0;tr<6&&!ok;tr++){const a=rr()*6.283,z=mix(-7,1.5,rr()),ex=150+rr()*420,ey=240+rr()*420;
    const [wx,wy,wz]=wp(cxp+Math.cos(a)*ex,cyp-Math.sin(a)*ey,z);v3.set(wx,wy,wz).project(cam);const sx=(v3.x+1)/2*W,sy=(1-v3.y)/2*H;
    if(sx<0||sx>W||sy<0||sy>H||keep.some(k=>sx>k[0]&&sx<k[2]&&sy>k[1]&&sy<k[3])||(sx>scr[0]&&sx<scr[2]&&sy>scr[1]&&sy<scr[3]))continue;gP[i*3]=wx;gP[i*3+1]=wy;gP[i*3+2]=wz;ok=true;sp++}
   if(!ok){gP[i*3]=0;gP[i*3+1]=0;gP[i*3+2]=30}}
  gGeo.attributes.position.needsUpdate=true;GP.material.opacity=P.gpo??.85;
  bgU.i1.value=P.i1??.5;bgU.i2.value=P.i2??.55;bgU.p1.value.set(P.p1x??.82,P.p1y??.25);bgU.p2.value.set(P.p2x??.22,P.p2y??.72);
  G1.position.set(px+2.2,py-2.4,-11);G1.material.opacity=P.g1??.16;G1.scale.setScalar(1);G2.position.set(px,py+.4,-12);G2.material.opacity=P.g2??.3;G2.scale.setScalar(1.15);
  RGB.uniforms.amount.value=P.rgb??.0008;BLM.strength=P.blm??.6;phSw.material.map.offset.set(P.sw??.3,0);phSw.material.opacity=P.swo??.08;
  CP.render();
  const T=[];cov.querySelectorAll('.ct').forEach(e=>{const r=e.getBoundingClientRect();T.push(['t:'+e.textContent.trim(),r.left,r.top,r.right,r.bottom])});
  const u=document.getElementById('cURL').getBoundingClientRect();T.push(['urlpill',u.left,u.top,u.right,u.bottom],['3d:phone',...pb]);
  const hits=[];for(let i=0;i<T.length;i++){const a=T[i];if(a[0]!=='3d:phone'&&(a[1]<24||a[3]>W-24||a[2]<20||a[4]>H-20))hits.push('edge '+a[0]);
   for(let j=i+1;j<T.length;j++){const c=T[j];if(c[0]==='urlpill'&&a[0].includes('emtiazlab'))continue;if(a[1]<c[3]&&c[1]<a[3]&&a[2]<c[4]&&c[2]<a[4])hits.push(a[0]+' X '+c[0])}}
  return {hits,shown,sparks:sp,boxes:T.map(x=>[x[0],...x.slice(1).map(Math.round)])}};
}

window.ready=true;
