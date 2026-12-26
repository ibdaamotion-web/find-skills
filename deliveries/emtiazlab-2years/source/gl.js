import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {cl,lin,mix,E,tw,trk,srand} from './util.js';
const W=1080,H=1920,rnd=srand(77);
const R=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:false,preserveDrawingBuffer:true});
R.setPixelRatio(1);R.setSize(W,H,false);R.toneMapping=THREE.NeutralToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture;
const cam=new THREE.PerspectiveCamera(35,W/H,.05,100);
const CP=new EffectComposer(R,new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4}));
CP.addPass(new RenderPass(S,cam));const BL=new UnrealBloomPass(new THREE.Vector2(W/2,H/2),.5,.6,.96);CP.addPass(BL);CP.addPass(new OutputPass());
/* background: dark <-> celebratory brand blue with rays */
const U={lit:{value:0},t:{value:0},c:{value:new THREE.Vector2(.5,.42)},glow:{value:0}};
const bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}',
fragmentShader:`varying vec2 v;uniform float lit,t,glow;uniform vec2 c;void main(){vec2 p=(v-c)*vec2(.5625,1.);float d=length(p),a=atan(p.y,p.x);
vec3 dk=mix(vec3(.004,.007,.022),vec3(.012,.028,.09),smoothstep(1.,0.,d*1.5));dk+=vec3(.42,.13,.03)*glow*exp(-d*d*16.);
float r=smoothstep(-.12,.12,sin(a*14.+t*.35));vec3 li=mix(vec3(.030,.165,.50),vec3(.008,.026,.095),smoothstep(0.,.72,d));li*=1.+r*.34*smoothstep(.02,.3,d);
gl_FragColor=vec4(mix(dk,li,lit),1.);}`}));bg.frustumCulled=false;bg.renderOrder=-10;S.add(bg);
const key=new THREE.DirectionalLight('#fff',0);key.position.set(-4,8,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-5,right:5,top:6,bottom:-5});key.shadow.bias=-.0006;key.shadow.radius=5;
const rimR=new THREE.DirectionalLight('#ff5a4a',0),rimB=new THREE.DirectionalLight('#6f9bff',0);rimR.position.set(6,2,-4);rimB.position.set(-6,2,-4);S.add(key,rimR,rimB);
const dotT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const spr=(col,s)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dotT,color:col,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:s!==1,transparent:true}));m.scale.setScalar(s);return m};
const phys=o=>new THREE.MeshPhysicalMaterial({roughness:.3,clearcoat:.8,clearcoatRoughness:.15,...o});
const RED=phys({color:'#cf1d17',roughness:.16,clearcoat:1}),NAVY=phys({color:'#152954'}),CREAM=phys({color:'#f6f8fd',roughness:.45,clearcoat:.3}),BLUE=phys({color:'#2769b7'}),GOLD=phys({color:'#e8b23a',metalness:.85,roughness:.22});
const mesh=(g,m,p,sh=true)=>{const x=new THREE.Mesh(g,m);x.castShadow=x.receiveShadow=sh;p&&p.add(x);return x};
/* teardrop, the logo's blood drop = flame */
const tear=(()=>{const p=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI;p.push(new THREE.Vector2(Math.max(0,.92*Math.sin(a)*Math.pow(Math.sin(a/2),1.7)),Math.cos(a)))}return new THREE.LatheGeometry(p.reverse(),48)})();
const flames=[];
function flame(){const u={t:{value:0},k:{value:1},w:{value:0}};const g=new THREE.Group();
 const m=new THREE.Mesh(tear,new THREE.ShaderMaterial({uniforms:u,transparent:true,vertexShader:`uniform float t,w;varying float y;varying vec3 n,e;void main(){vec3 p=position;y=p.y*.5+.5;float b=y*y;p.x+=b*(sin(t*9.+y*3.)*.10+sin(t*17.)*.05+w);p.z+=b*sin(t*7.+2.)*.08;p.y*=1.+.07*sin(t*13.);vec4 q=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*normal);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`,
 fragmentShader:`uniform float k;varying float y;varying vec3 n,e;void main(){float f=pow(clamp(dot(n,e),0.,1.),1.3);vec3 c=mix(vec3(.95,.07,.01),vec3(1.25,.36,.03),f);c=mix(c,vec3(1.5,.95,.30),smoothstep(.3,.8,f)*(1.-smoothstep(.55,.95,y)));c=mix(c,vec3(1.6,1.45,1.05),smoothstep(.72,.98,f)*(1.-smoothstep(.2,.6,y)));c=mix(vec3(.12,.16,.9),c,smoothstep(-.02,.16,y));gl_FragColor=vec4(c,k*smoothstep(0.,.35,f+.12));}`}));
 const gl=spr('#ff8a2a',6),L=new THREE.PointLight('#ff9a4a',0,14,1.6);g.add(m,gl,L);g.userData={u,gl,L,m};flames.push(g);return g}
/* tube-candle */
const HT=1.9,RT=.24;
function tube(col){const g=new THREE.Group();const pr=[[0,0]];for(let i=1;i<=12;i++){const a=i/12*Math.PI/2;pr.push([RT*Math.sin(a),RT-RT*Math.cos(a)])}
 const V=a=>a.map(p=>new THREE.Vector2(...p));
 const glass=new THREE.MeshPhysicalMaterial({color:'#dce9ff',roughness:.04,transparent:true,opacity:.2,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:2.4,depthWrite:false,side:THREE.DoubleSide});
 const gm=mesh(new THREE.LatheGeometry(V([...pr,[RT,HT],[RT+.03,HT],[RT+.03,HT+.05],[RT-.02,HT+.05]]),48),glass,g,false);gm.renderOrder=5;
 const lq=mesh(new THREE.LatheGeometry(V([...pr.map(([x,y])=>[x*.9,y*.9+.02]),[RT*.9,1],[RT*.8,.985],[0,.98]]),48),phys({color:'#c4140f',roughness:.12,emissive:'#5a0503',emissiveIntensity:.55}),g);
 mesh(new THREE.CylinderGeometry(RT+.07,RT+.07,.34,48),col,g).position.y=HT+.1;
 for(let i=0;i<20;i++){const a=i/20*6.283,b=mesh(new THREE.BoxGeometry(.03,.3,.03),col,g);b.position.set(Math.cos(a)*(RT+.075),HT+.1,Math.sin(a)*(RT+.075));b.rotation.y=-a}
 mesh(new THREE.CylinderGeometry(.018,.022,.16,10),phys({color:'#f3ead8'}),g).position.y=HT+.34;
 for(let i=0;i<9;i++){const b=mesh(new THREE.BoxGeometry(i%3?.09:.15,.014,.01),new THREE.MeshBasicMaterial({color:'#fff'}),g,false);b.position.set(-.06+(i%3?0:.03),.45+i*.15,RT+.012)}
 const bu=[];for(let i=0;i<7;i++){const b=mesh(new THREE.SphereGeometry(.018+rnd()*.018,10,8),new THREE.MeshBasicMaterial({color:'#ffb3a8',transparent:true,opacity:.8}),g,false);b.userData={x:(rnd()-.5)*.26,o:rnd(),s:.3+rnd()*.3};bu.push(b)}
 g.userData={lq,bu};return g}
const TIP=HT+.42,FS=.27;
/* cake */
const CAKE=new THREE.Group();S.add(CAKE);
const tier=(r,h,y,m)=>{const p=[[0,0],[r-.1,0]];for(let i=0;i<=6;i++){const a=-Math.PI/2+i/6*Math.PI/2;p.push([r-.1+.1*Math.cos(a),.1+.1*Math.sin(a)])}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;p.push([r-.16+.16*Math.cos(a),h-.16+.16*Math.sin(a)])}p.push([0,h]);const x=mesh(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),96),m,CAKE);x.position.y=y;return x};
tier(1.5,1.25,-1.25,CREAM);tier(2.15,1.35,-2.6,NAVY);tier(2.6,.16,-2.78,CREAM);
{const ic=tier(1.53,.2,-.16,RED);for(let i=0;i<26;i++){const a=i/26*6.283,l=.18+rnd()*.5;const d=mesh(new THREE.CapsuleGeometry(.115,l,8,14),RED,CAKE);d.position.set(Math.cos(a)*1.47,-.12-l/2,Math.sin(a)*1.47)}
 for(let i=0;i<30;i++){const a=i/30*6.283;const b=mesh(new THREE.SphereGeometry(.13,20,14),CREAM,CAKE);b.position.set(Math.cos(a)*1.62,-1.2,Math.sin(a)*1.62)}
 for(let i=0;i<40;i++){const a=i/40*6.283;mesh(new THREE.SphereGeometry(.1,16,12),i%2?RED:CREAM,CAKE).position.set(Math.cos(a)*2.2,-2.55,Math.sin(a)*2.2)}
 for(let i=0;i<16;i++){const a=i/16*6.283;const b=mesh(tear,i%2?RED:CREAM,CAKE);b.scale.set(.15,.19,.07);b.position.set(Math.cos(a)*2.16,-1.85,Math.sin(a)*2.16);b.rotation.y=-a+Math.PI/2}}
const TB=[tube(RED),tube(NAVY)],FL=[flame(),flame()],DR=[0,1].map(()=>mesh(tear,RED,S,false)),CX=[-.62,.62];
TB.forEach((g,i)=>{g.position.set(CX[i],-.02,0);CAKE.add(g);FL[i].position.set(CX[i],TIP+FS*.85,0);CAKE.add(FL[i])});
/* logo ring behind the cake */
const RG=new THREE.Group();S.add(RG);RG.position.set(0,.4,-2.4);
const tor=mesh(new THREE.TorusGeometry(2.72,.05,14,160,1.5*Math.PI),phys({color:'#e0302a',emissive:'#a51e27',emissiveIntensity:.7}),RG,false);tor.rotation.z=Math.PI/2;
const RD=[90,71,53,35,16,0].map(a=>{const b=mesh(new THREE.SphereGeometry(.12,20,16),tor.material,RG,false);b.position.set(2.72*Math.cos(a*Math.PI/180),2.72*Math.sin(a*Math.PI/180),0);return b});
/* smoke */
const SM=[...Array(14)].map((_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotT,color:'#aab6d0',transparent:true,depthWrite:false,opacity:0}));s.userData={o:i*.09,p:rnd()*6};S.add(s);return s});
/* confetti */
const NC=420,CF=new THREE.InstancedMesh(new THREE.PlaneGeometry(.13,.2),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.5,emissive:'#fff',emissiveIntensity:.06}),NC);CF.frustumCulled=false;S.add(CF);
const cc=['#e0302a','#ffffff','#5b9cf0','#f0c040','#2769b7'].map(c=>new THREE.Color(c)),cd=[];for(let i=0;i<NC;i++){CF.setColorAt(i,cc[i%5]);const sd=i%2?1:-1;cd.push({sd,vx:-sd*(1+rnd()*4.6),vy:7+rnd()*8,vz:(rnd()-.35)*4.5,d:rnd()*.35,r:rnd()*6,w:3+rnd()*7,s:.6+rnd()*.8,f:rnd()*6})}
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),Eu=new THREE.Euler(),P3=new THREE.Vector3(),S3=new THREE.Vector3();
function confetti(ts,o){for(let i=0;i<NC;i++){const c=cd[i];const v=ts-c.d;if(v<0){M4.makeScale(0,0,0)}else{const k=1.5,a=(1-Math.exp(-k*v))/k;P3.set(o.c?c.vx*a*.75:c.sd*3.2+c.vx*a,o.y+c.vy*a*1.5-1.5*(v-a)+0,(c.vz)*a+o.z);P3.x+=Math.sin(v*2+c.f)*.25;Eu.set(c.r+v*c.w,c.f+v*c.w*.6,v*2);S3.setScalar(c.s);M4.compose(P3,Q.setFromEuler(Eu),S3)}CF.setMatrixAt(i,M4)}CF.instanceMatrix.needsUpdate=true}
/* gift */
const GF=new THREE.Group();S.add(GF);const LID=new THREE.Group();GF.add(LID);
mesh(new RoundedBoxGeometry(2.7,2.3,2.7,5,.08),phys({color:'#f6f8fd',roughness:.4}),GF).position.y=1.15;
mesh(new THREE.BoxGeometry(.5,2.32,2.74),RED,GF).position.y=1.15;mesh(new THREE.BoxGeometry(2.74,2.32,.5),RED,GF).position.y=1.15;
mesh(new RoundedBoxGeometry(2.95,.55,2.95,5,.08),NAVY,LID);mesh(new THREE.BoxGeometry(.52,.57,2.99),RED,LID);mesh(new THREE.BoxGeometry(2.99,.57,.52),RED,LID);
[-1,1].forEach(s=>{const b=mesh(new THREE.TorusGeometry(.46,.13,14,40),RED,LID);b.scale.set(1.15,.8,1.5);b.position.set(s*.5,.62,0);b.rotation.z=s*.45});mesh(new THREE.SphereGeometry(.24,24,18),RED,LID).position.y=.42;
const FLR=mesh(new THREE.CircleGeometry(9,64),new THREE.ShadowMaterial({opacity:.35}),S);FLR.rotation.x=-Math.PI/2;FLR.position.y=-.01;
const BEAM=spr('#ffe6b0',1);S.add(BEAM);
const camP=trk([[0,[-.62,2.72,2.5,-.62,2.86,0]],[2,[-.62,2.75,3.3,-.62,2.98,0],'o2'],[3.7,[-.62,2.7,2.9,-.62,2.92,0],'io'],[4.5,[.1,2.75,5.1,0,3.1,0],'io'],[5.2,[0,2.8,5.3,0,3.1,0],'l'],[6.4,[0,2.5,17,0,2.0,0],'io'],[10,[1.3,2.8,16.2,0,2.0,0],'l']]);
export function gl(t){
 const A=t<10,D=t>=17&&t<20,G=t>=37.5&&t<41.5;U.t.value=t;
 CAKE.visible=A||G;RG.visible=A&&t>5.6;GF.visible=FLR.visible=D;BEAM.visible=D;CF.visible=(A&&t>5.9)||D;SM.forEach(s=>s.visible=G);DR.forEach(d=>d.visible=A);
 let li=0,fk=[0,0],lv=[1.45,1.45],wind=0;
 if(A){li=tw(t,5.95,6.25,'o3');const c=camP(t).slice();const fy=mix(4.6,TIP+FS*.85,E.i2(lin(t,-.35,2)))-(TIP+FS*.85);if(t<2){c[1]+=fy;c[4]+=fy}const sh=.09*Math.exp(-Math.max(0,t-6)*5)*(t>=6)+.02*Math.exp(-Math.max(0,t-2)*8)*(t>=2);cam.position.set(c[0]+Math.sin(t*90)*sh,c[1]+Math.cos(t*77)*sh,c[2]);cam.lookAt(c[3],c[4],c[5]);
  const y0=TIP+FS*.85,d=[t<2?mix(4.6,y0,E.i2(lin(t,-.35,2))):y0,t<4.5?mix(6.2,y0,E.i2(lin(t,3.75,4.5))):y0],hit=[2,4.5];
  DR.forEach((m,i)=>{const k=1-tw(t,hit[i],hit[i]+.12,'l');m.visible=k>0&&d[i]<6;m.position.set(CX[i],d[i],0);const st=1+(i?.35*lin(t,3.8,4.4):.12*Math.sin(t*5));m.scale.set(FS/Math.sqrt(st)*k,FS*st*k,FS/Math.sqrt(st)*k);m.rotation.y=t*.7;
   fk[i]=t<hit[i]?0:E.el(lin(t,hit[i],hit[i]+.6))*(1+.9*Math.exp(-(t-hit[i])*7))});
  key.intensity=mix(.28,2.5,li);rimR.intensity=mix(t<2?.12:.6,2.2,li);rimB.intensity=mix(t<2?.16:.7,2.6,li);S.environmentIntensity=mix(.34,.62,li);U.c.value.set(.5,mix(.45,.43,li));U.glow.value=(t>2?.9:0)*(1-li)*(1+.1*Math.sin(t*19));
  const u=tw(t,6.1,7.4,'io');tor.geometry.setDrawRange(0,Math.floor(160*u)*6*14/14);const idx=tor.geometry.index.count;tor.geometry.setDrawRange(0,idx);tor.scale.setScalar(1);RG.scale.setScalar(E.bk(lin(t,6.05,6.75))||.001);RD.forEach((b,i)=>b.scale.setScalar(Math.max(.001,E.bk2(lin(t,6.6+i*.11,6.95+i*.11)))));RG.rotation.z=(1-u)*2.4;
  confetti(t-6,{y:-5.2,z:1.5})}
 if(D){const v=t-17;li=1;key.intensity=2.4;rimR.intensity=2;rimB.intensity=2.4;S.environmentIntensity=.65;U.c.value.set(.5,.40);U.glow.value=0;
  const inn=E.bk(lin(v,0,.55)),op=tw(v,2.3,2.9,'o3');const z=mix(17,14.2,E.io(lin(v,0,2.3)))-tw(v,2.35,3,'i3')*8;cam.position.set(Math.sin(.5+v*.12)*z*.45,mix(5.2,6.4,op),z);cam.lookAt(0,2.3-0*op,0);
  const sk=v>1.2&&v<2.35?Math.sin(v*46)*.05*lin(v,1.2,2.3):0,sq=1+.07*Math.sin(Math.min(1,lin(v,.45,.9))*Math.PI*2);GF.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq)).multiplyScalar(Math.max(.001,inn*.95));GF.position.y=(1-inn)*4;GF.rotation.set(0,-.35+sk*.6,sk);
  LID.position.set(op*1.4,2.5+op*4.6,-op*1.5);LID.rotation.set(-op*1.1,0,-op*1.6);BEAM.position.set(0,2.6,0);BEAM.scale.setScalar(.01+op*17);BEAM.material.opacity=op*.95;confetti(v-2.3,{c:1,y:2.2,z:0})}
 if(G){const v=t-37.5;wind=v>1.6?.9*Math.sin(lin(v,1.6,2.35)*Math.PI*.5)+.12*Math.sin(v*31)*(v<2.6):0;const z=mix(6.6,5.9,E.io(v/4));cam.position.set(mix(-.5,.35,v/4),1.95,z);cam.lookAt(0,2.25,0);
  key.intensity=.3;rimR.intensity=2.2;rimB.intensity=2.4;S.environmentIntensity=.16;U.c.value.set(.5,.45);
  fk=[v<2.4?1:Math.max(0,1-(v-2.4)*7),1-.45*lin(v,2.4,4)+.12*Math.sin(v*23)*lin(v,2.2,3)];lv=[mix(1.4,.35,E.io(lin(v,.2,2.6))),mix(1.4,.5,E.io(lin(v,.4,3.8)))];U.glow.value=.55*fk[0]+.45*fk[1];
  SM.forEach((s,i)=>{const w=v-2.45-s.userData.o,u=lin(w,0,1.5);s.material.opacity=w>0?.34*Math.sin(u*Math.PI):0;s.position.set(CX[0]+Math.sin(w*2.4+s.userData.p*.15)*.22*u+.12*u,TIP+.1+u*1.7,0);s.scale.setScalar(.2+u*.8)})}
 TB.forEach((g,i)=>{const L=g.userData.lq;L.scale.y=lv[i];g.userData.bu.forEach(b=>{const u=(b.userData.o+t*b.userData.s)%1;b.position.set(b.userData.x*.8,.2+u*(lv[i]-.25),.12);b.visible=lv[i]>.3})});
 FL.forEach((f,i)=>{const k=fk[i],d=f.userData;f.visible=k>.01;f.scale.setScalar(FS*k);d.u.t.value=t+i*3.7;d.u.w.value=wind*(i?.7:1);d.gl.material.opacity=.42*(1-li*.45)*(1+.12*Math.sin(t*21+i));d.gl.scale.setScalar(li?5:7);d.L.intensity=k*mix(5,2.4,li)*(1+.13*Math.sin(t*17+i*2)+.07*Math.sin(t*41))});
 U.lit.value=li;BL.strength=mix(.7,.22,li);CP.render()}
