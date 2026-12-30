// 3D app-promo engine: flying phone, glossy tiles, explosions, logo reveal, captions.
// Everything specific to one app lives in project.js. Times are seconds in the final edit.
import * as THREE from 'three';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import P from './project.js';
const W=1080,H=1920,PI=Math.PI,TAU=PI*2,TH={main:0x07728f,accent:0xffc24a,cool:0x5fe6ff,...P.theme};
document.documentElement.style.setProperty('--main','#'+TH.main.toString(16).padStart(6,'0'));document.documentElement.style.setProperty('--accent','#'+TH.accent.toString(16).padStart(6,'0'));
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lin=(t,a,b)=>cl((t-a)/(b-a)),ss=(t,a,b)=>{const x=lin(t,a,b);return x*x*(3-2*x)};
const eo=x=>1-Math.pow(1-cl(x),4),ei=x=>cl(x)**3,eb=(x,s=1.7)=>{x=cl(x)-1;return x*x*((s+1)*x+s)+1},ee=x=>{x=cl(x);return x==0||x==1?x:Math.pow(2,-9*x)*Math.sin((x*8-.75)*TAU/3)+1},io=x=>{x=cl(x);return x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2},mix=(a,b,k)=>a+(b-a)*k;
const pulse=(t,a,d)=>t<a?0:Math.exp(-(t-a)/d);
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,canvas:document.getElementById('c')});R.setPixelRatio(1);R.setSize(W,H,false);R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=.95;R.autoClear=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,W/H,.1,200);
// ---- env (softboxes)
{const e=new THREE.Scene();e.background=new THREE.Color(0x26343c);const bx=(x,y,z,w,h,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
bx(-7,3,3,2.2,11,0xffffff,9);bx(7,2,4,1.2,11,0xcdf4ff,8);bx(0,9,1,9,4,0xffffff,6);bx(0,-8,2,9,4,0xffd9a0,1.6);bx(2,3,10,5,1.2,0xffffff,3);bx(-5,-3,-7,4,8,0xffc860,3);bx(6,0,-7,4,8,0x40c8e8,3);
scene.environment=new THREE.PMREMGenerator(R).fromScene(e,.03).texture}
const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(-3,5,6);scene.add(key);
const pop=new THREE.PointLight(0xffc050,0,20,1.6);pop.position.set(0,0,3);scene.add(pop);
// ---- assets: images -> textures (tiles, cards), screens -> 2D images drawn on the phone
const TL=new THREE.TextureLoader(),T={},S={};
await Promise.all([...Object.entries(P.images||{}).map(async([n,u])=>{const t=await TL.loadAsync(u);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;T[n]=t}),...Object.entries(P.screens||{}).map(async([n,u])=>{const i=new Image;i.src=u;await i.decode();S[n]=i})]);
await document.fonts.load('900 80px Cairo','ابجد 15');
// ---- shapes
const rr=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,PI*1.5);return s};
const ext=(s,d,b,cs=24,bs=5)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:bs,curveSegments:cs});g.translate(0,0,-(d-2*b)/2);return g};
const face=(w,h,r)=>{const g=new THREE.ShapeGeometry(rr(w,h,r),20),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return g};
const phys=o=>new THREE.MeshPhysicalMaterial(o);
const sheenMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{p:{value:-1},a:{value:.6}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float p,a;void main(){float d=v.x*.8+v.y*.45-p;float k=exp(-d*d*90.)+.45*exp(-pow(d-.17,2.)*700.);gl_FragColor=vec4(vec3(1.,.97,.88)*k*a,k*a);}'});
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(.6,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)})();
const glow=(c,s,op=1)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.scale.set(s,s,1);return m};
const edge=phys({color:0xffffff,roughness:.18,clearcoat:1,clearcoatRoughness:.05}),gold=phys({color:0xffb52e,metalness:1,roughness:.2,clearcoat:.6}),teal=phys({color:TH.main,roughness:.22,metalness:.15,clearcoat:1,clearcoatRoughness:.04}),white=phys({color:0xffffff,roughness:.22,clearcoat:1});
const ALL=[];
function slab(tex,w,h,r,d=.09,o2={}){const g=new THREE.Group();const b=new THREE.Mesh(ext(rr(w+.05,h+.05,r+.02),d,.025,12,3),o2.edge||edge);g.add(b);
const m=phys({map:tex,roughness:.35,clearcoat:.8,clearcoatRoughness:.06,envMapIntensity:.55,emissive:0xffffff,emissiveMap:tex,color:0xb8b8b8,emissiveIntensity:o2.em??.4,transparent:!!o2.alpha});
const f=new THREE.Mesh(face(w,h,r),m);f.position.z=d/2+.004;g.add(f);const s=new THREE.Mesh(f.geometry,sheenMat());s.position.z=d/2+.012;g.add(s);const f2=f.clone();f2.rotation.y=PI;f2.position.z=-d/2-.004;g.add(f2);
g.userData={sheen:s.material.uniforms.p};const gl=glow(0xffc24a,Math.max(w,h)*2.1,0);gl.position.z=-.15;g.add(gl);g.userData.glow=gl;g.visible=false;scene.add(g);ALL.push(g);return g}
const wtile=(n,s)=>slab(T[n],s,s*T[n].image.height/T[n].image.width,s*.17,.16);const cropTile=t=>{const c=t.clone();const ar=t.image.width/t.image.height;if(ar>1){c.repeat.set(1/ar,1);c.offset.set((1-1/ar)/2,0)}c.needsUpdate=true;return c};
const tile=(n,s=.9)=>slab(cropTile(T[n]),s,s,s*.23,.16);
// ---- phone
const PW=2.02,PH=4.16,phone=new THREE.Group();scene.add(phone);
const ti=phys({color:0xa9adb0,metalness:1,roughness:.24,clearcoat:.4}),blk=phys({color:0x050607,roughness:.12,clearcoat:1});
phone.add(new THREE.Mesh(ext(rr(PW,PH,.34),.22,.05,28,8),ti));
{const f=new THREE.Mesh(face(PW-.05,PH-.05,.32),blk);f.position.z=.113;phone.add(f);
const bk=new THREE.Mesh(face(PW-.06,PH-.06,.31),phys({color:TH.back??TH.main,roughness:.32,metalness:.4,clearcoat:1,clearcoatRoughness:.08}));bk.rotation.y=PI;bk.position.z=-.113;phone.add(bk);
const isl=new THREE.Mesh(ext(rr(.92,.95,.24),.09,.03),phys({color:TH.back??TH.main,roughness:.2,metalness:.6,clearcoat:1}));isl.position.set(.46,1.5,-.15);phone.add(isl);
for(const[x,y]of[[.67,1.71],[.67,1.29],[.26,1.71]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.09,40),ti);l.rotation.x=PI/2;l.position.set(x,y,-.21);phone.add(l);const g=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.095,40),phys({color:0x04070c,roughness:.03,clearcoat:1,iridescence:1,iridescenceIOR:1.8}));g.rotation.x=PI/2;g.position.set(x,y,-.213);phone.add(g);const q=new THREE.Mesh(new THREE.SphereGeometry(.055,20,12),phys({color:0x15305a,roughness:.02,clearcoat:1}));q.position.set(x,y,-.245);phone.add(q)}
const fl=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.09,24),new THREE.MeshStandardMaterial({color:0xfff3d0,emissive:0xffe9b0,emissiveIntensity:.5}));fl.rotation.x=PI/2;fl.position.set(.26,1.29,-.18);phone.add(fl);
for(const[x,y,h]of[[1,.75,.34],[1,.25,.62],[-1,.7,.5]]){const b=new THREE.Mesh(ext(rr(.05,h,.022),.08,.015,6,2),ti);b.position.set(x*(PW/2+.008),y,0);phone.add(b)}}
const SW=1.9,SH=SW*870/412,CW=824,CH=1740,sc=document.createElement('canvas');sc.width=CW;sc.height=CH;const X=sc.getContext('2d');const sT=new THREE.CanvasTexture(sc);sT.colorSpace=THREE.SRGBColorSpace;sT.anisotropy=8;
const screen=new THREE.Mesh(face(SW,SH,.27),new THREE.MeshBasicMaterial({map:sT,toneMapped:false}));screen.position.z=.117;phone.add(screen);
const glass=new THREE.Mesh(face(PW-.05,PH-.05,.32),phys({color:0,roughness:.04,metalness:0,clearcoat:.35,specularIntensity:.5,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,envMapIntensity:.2}));glass.position.z=.124;phone.add(glass);
const pg=glow(TH.cool,9,.5);pg.position.z=-.8;phone.add(pg);
// ---- logo 3D: every top-level shape of logo.svg becomes one extruded layer (first = tile, last = the part that spins)
const logo=new THREE.Group(),LL=[];scene.add(logo);{const svg=new SVGLoader().parse(await(await fetch(P.logo)).text()),vb=(svg.xml.getAttribute('viewBox')||'0 0 100 100').split(/[ ,]+/).map(Number),k=1/vb[2];
svg.paths.forEach((p,i)=>{const g=new THREE.Group();SVGLoader.createShapes(p).forEach(sh=>{const d=(i?.09:.16)/k,b=(i?.018:.035)/k,ge=new THREE.ExtrudeGeometry(sh,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:4,curveSegments:32});ge.translate(-vb[0]-vb[2]/2,-vb[1]-vb[3]/2,-(d-2*b)/2);ge.scale(k,-k,k);const q=ge.index;if(!q){const a=ge.attributes.position,n=ge.attributes.normal;for(let j=0;j<a.count;j+=3)for(const at of[a,n,ge.attributes.uv]){const z=at.itemSize;for(let c=0;c<z;c++){const x=at.array[(j+1)*z+c];at.array[(j+1)*z+c]=at.array[(j+2)*z+c];at.array[(j+2)*z+c]=x}}ge.computeVertexNormals()}
const c=p.color,hs=c.getHSL({}),metal=hs.s>.5&&hs.h>.07&&hs.h<.17;g.add(new THREE.Mesh(ge,phys({color:c,roughness:.24,clearcoat:.6,metalness:metal?.7:0,emissive:c,emissiveIntensity:i?.22:.12,envMapIntensity:.8})))});
const bb=new THREE.Box3().setFromObject(g),ce=bb.getCenter(new THREE.Vector3());g.children.forEach(m=>m.geometry.translate(-ce.x,-ce.y,0));g.userData={x:ce.x,y:ce.y};logo.add(g);LL.push(g)})}
const lsh=new THREE.Mesh(face(1,1,.223),sheenMat());lsh.position.z=.22;lsh.material.uniforms.a.value=.42;logo.add(lsh);const lgl=glow(TH.accent,3.2,.8);lgl.position.z=-.4;logo.add(lgl);const lfl=glow(0xfff0c0,.9,0);lfl.position.z=.3;logo.add(lfl);
function setLogo(k){logo.visible=k>0;if(k<=0)return;const a=eb(k/.55,1.6),b=lin(k,.1,.62),n=LL.length;const sq=k>.62?Math.sin((k-.62)*22)*Math.exp(-(k-.62)*6)*.18:0;
LL.forEach((g,i)=>{const u=g.userData;if(!i){g.scale.setScalar(Math.max(.001,a));g.rotation.z=(1-eo(k/.6))*-2.2;return}const last=i==n-1&&n>2;g.position.set(u.x,u.y+Math.sin(b*PI)*.16,.06+i*.045+Math.sin(b*PI)*.5);if(last){g.scale.setScalar(Math.max(.001,a*(1+.45*Math.sin(lin(k,.62,1.1)*PI))));g.rotation.z=(1-eo(lin(k,.1,1.2)))*-TAU*1.5}else g.scale.set(Math.max(.001,a*(1+sq)),Math.max(.001,a*(1-sq)),1)});
lsh.material.uniforms.p.value=-.4+lin(k,1.05,1.9)*2;if(k>2.6)lsh.material.uniforms.p.value=-.4+((k-2.6)%2.2)/.9*2;lfl.material.opacity=.5*pulse(k,1,.25);lfl.scale.setScalar(.4+2.6*pulse(k,1,.4));lgl.material.opacity=.55*ss(k,.2,1)}
// ---- 3D symbols
const sym=(sh,m,d=.2,b=.05)=>{const g=new THREE.Group(),x=new THREE.Mesh(ext(sh,d,b,24,5),m);g.add(x);const gl=glow(0xffc24a,2,0);gl.position.z=-.2;g.add(gl);g.userData={glow:gl};g.visible=false;scene.add(g);ALL.push(g);return g};
const s5=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.215:.5,a=PI/2+i*PI/5;i?s5.lineTo(r*Math.cos(a),r*Math.sin(a)):s5.moveTo(r*Math.cos(a),r*Math.sin(a))}
const stars=[0,1,2,3,4].map(()=>sym(s5,gold));
const hs=new THREE.Shape();hs.moveTo(0,-.48);hs.bezierCurveTo(-.2,-.28,-.55,-.05,-.55,.2);hs.bezierCurveTo(-.55,.52,-.14,.58,0,.27);hs.bezierCurveTo(.14,.58,.55,.52,.55,.2);hs.bezierCurveTo(.55,-.05,.2,-.28,0,-.48);
const heart=sym(hs,phys({color:0xf0325f,roughness:.16,clearcoat:1,metalness:.1}),.34,.12);heart.userData.glow.material.color.set(0xff5f86);
const pinS=()=>{const s=new THREE.Shape();s.moveTo(0,-.5);s.bezierCurveTo(-.1,-.35,-.36,-.16,-.36,.06);s.absarc(0,.06,.36,PI,0,true);s.bezierCurveTo(.36,-.16,.1,-.35,0,-.5);const h=new THREE.Path();h.absarc(0,.08,.15,0,TAU,true);s.holes.push(h);return s};
const pin=sym(pinS(),teal,.16,.035);
const card=(n,w,r=.13)=>slab(T[n],w,w*T[n].image.height/T[n].image.width,r,.07,{em:.62});
// city on the map
const city=new THREE.Group();phone.add(city);const blds=[];for(let i=0;i<7;i++)for(let j=0;j<15;j++){const x=(i-3)*.262,y=(j-7)*.262;if(Math.abs(x)<.12||Math.abs(y-.52)<.12||Math.abs(y+.78)<.12||Math.abs(x-.78)<.05)continue;const h=.1+rnd()*.34,c=[0xfff6e4,0xf3e2c4,0xd8edf2,0xffffff,TH.cool][Math.floor(rnd()*5)];const m=new THREE.Mesh(ext(rr(.2,.2,.03),1,.012,4,1),phys({color:c,roughness:.45,clearcoat:.4}));m.userData={h,d:Math.hypot(x,y-.9)};m.position.set(x,y,.12);city.add(m);blds.push(m)}
// ---- particles, rings, streaks
const mkP=(n,f)=>{const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3),V=[];for(let i=0;i<n;i++){const q=f(i);V.push(q);const k=new THREE.Color(q.c);c.set([k.r,k.g,k.b],i*3)}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));const m=new THREE.Points(g,new THREE.PointsMaterial({size:.12,map:glowTex,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.frustumCulled=false;scene.add(m);m.userData.V=V;return m};
const pc=[0xffd257,0xffb020,TH.cool,0xffffff,0xff8a30];
const boom=mkP(900,()=>{const a=rnd()*TAU,z=rnd()*2-1,r=Math.sqrt(1-z*z),v=3+rnd()*13;return{d:[r*Math.cos(a)*v,r*Math.sin(a)*v,z*v],c:pc[Math.floor(rnd()*5)]}});
const sparks=[0,1,2].map(()=>mkP(220,()=>{const a=rnd()*TAU,z=rnd()*2-1,r=Math.sqrt(1-z*z),v=1+rnd()*5;return{d:[r*Math.cos(a)*v,r*Math.sin(a)*v,z*v],c:pc[Math.floor(rnd()*4)]}}));
const dust=mkP(160,()=>({d:[(rnd()-.5)*9,(rnd()-.5)*14,(rnd()-.5)*10-1],c:pc[Math.floor(rnd()*4)]}));dust.material.size=.06;
const burstP=(m,k,at,life=1.4,sz=.14)=>{m.visible=k>0&&k<life;if(!m.visible)return;const p=m.geometry.attributes.position,e=1-Math.exp(-k*3.2);m.userData.V.forEach((v,i)=>p.setXYZ(i,at[0]+v.d[0]*e*.4,at[1]+v.d[1]*e*.4-k*k*.5,at[2]+v.d[2]*e*.4));p.needsUpdate=true;m.material.opacity=1-k/life;m.material.size=sz*(1.4-k/life)};
const mkRing=()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,uniforms:{a:{value:0},c:{value:new THREE.Color(0xffc24a)}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float a;uniform vec3 c;void main(){float r=length(v);float k=smoothstep(.72,.93,r)*smoothstep(1.,.94,r);gl_FragColor=vec4(c*k*a,k*a);}'}));m.visible=false;scene.add(m);return m};
const rings=Array.from({length:24},mkRing);let ri=0;const rg=(k,x,y,z,s,life=.8,c=TH.accent,rx=0,ry=0)=>{if(k<=0||k>=life)return;const m=rings[ri++];if(!m)return;m.visible=true;m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.scale.setScalar(s*eo(k/life)+.01);m.material.uniforms.a.value=(1-k/life)**1.5;m.material.uniforms.c.value.set(c)};
const streaks=Array.from({length:60},()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.018,1),new THREE.MeshBasicMaterial({color:rnd()<.5?0xffe2a0:0xbff2ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));const a=rnd()*TAU,r=1.6+rnd()*3;m.userData={a,r,z:rnd()*16,s:.7+rnd()};scene.add(m);return m});
// ---- background
const bgS=new THREE.Scene(),bgC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const bgM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{M:{value:new THREE.Color(TH.main)},t:{value:0},m:{value:0},b:{value:0},ox:{value:0},w:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`varying vec2 v;uniform float t,m,b,ox,w;uniform vec3 M;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec2 p=(v-.5)*vec2(1.,1.778);
vec3 dk=mix(vec3(.004,.018,.035),M*.65,smoothstep(1.,-.9,p.y*1.2));vec3 lt=mix(vec3(.86,.93,.93),M*2.2+.05,smoothstep(-.75,.95,p.y));
vec2 q=vec2(p.x*1.7+ox,p.y*2.6-t*.10);float c1=F(q+vec2(t*.05,0.));float c2=F(q*2.1+c1*1.2+vec2(-t*.09,4.));float cl=smoothstep(.42,.78,c1*.65+c2*.45);
vec3 dc=mix(dk,M+.03,cl*.75);dc+=vec3(.5,.26,.05)*pow(cl,3.)*.35*smoothstep(.3,-.8,p.y);vec3 lc=mix(lt,vec3(1.,.985,.95),cl*.9);lc-=vec3(.10,.07,.04)*smoothstep(.5,.75,c2)*cl*.6;
float r=length(p-vec2(0.,-.06));float an=atan(p.y+.06,p.x);float ry=pow(n(vec2(an*5.,t*.35)),2.)*smoothstep(1.15,.1,r);
vec3 col=mix(dc,lc,m);col+=mix(M*2.+.03,vec3(.30,.24,.12),m)*exp(-r*r*7.)*.55;col+=vec3(1.,.8,.42)*ry*mix(.12,.10,m);
col+=b*(vec3(1.,.72,.3)*exp(-r*r*4.)*2.2+vec3(1.,.5,.15)*ry*2.);col=mix(col,vec3(1.,.98,.92),w);col*=1.-.38*dot(p,p)*mix(1.,.4,m);col+=(h(v*917.+t)-.5)*.012;gl_FragColor=vec4(pow(max(col,0.),vec3(1./2.2)),1.);}`});
bgS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),bgM));
// ---- screen content
const dr=(n,y=0,hd=0,al=1)=>{const im=typeof n=='string'?S[n]:n;X.globalAlpha=al;const k=im.width/CW;X.drawImage(im,0,y*2*k,im.width,CH*k,0,0,CW,CH);if(hd&&y>0)X.drawImage(im,0,0,im.width,hd*2*k,0,0,CW,hd*2);X.globalAlpha=1};
const tap=(k,x,y)=>{if(k<=0||k>.6)return;X.fillStyle=`rgba(23,105,170,${.45*(1-k/.6)})`;X.beginPath();X.arc(x*2,y*2,20+eo(k/.6)*110,0,TAU);X.fill()};
const st5=(x,y,r)=>{X.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.42:r,a=-PI/2+i*PI/5;X[i?'lineTo':'moveTo'](x+q*Math.cos(a),y+q*Math.sin(a))}X.closePath();X.fillStyle='#f59a00';X.fill()};
const mapDraw=(k)=>{X.fillStyle='#e9e4d6';X.fillRect(0,0,CW,CH);const px=x=>CW/2+x/SW*CW,py=y=>CH/2-y/SH*CH;X.strokeStyle='#fff';X.lineWidth=74;X.lineCap='round';for(const[a,b,c,d]of[[0,-2.2,0,2.2],[-1,.52,1,.52],[-1,-.78,1,-.78],[.78,-2.2,.78,2.2]]){X.beginPath();X.moveTo(px(a),py(b));X.lineTo(px(c),py(d));X.stroke()}
X.fillStyle='#bfe3c6';X.fillRect(px(-.95),py(-1.0),150,200);const R=[[0.78,-1.5],[.78,-.78],[0,-.78],[0,.52],[0,.9]];let L=0;const D=[];for(let i=1;i<R.length;i++){const d=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);D.push(d);L+=d}let q=L*cl(k);X.strokeStyle='#1a73e8';X.lineWidth=30;X.lineJoin='round';X.beginPath();X.moveTo(px(R[0][0]),py(R[0][1]));for(let i=1;i<R.length&&q>0;i++){const f=Math.min(1,q/D[i-1]);X.lineTo(px(mix(R[i-1][0],R[i][0],f)),py(mix(R[i-1][1],R[i][1],f)));q-=D[i-1]}X.stroke();X.fillStyle='#fff';X.beginPath();X.arc(px(.78),py(-1.5),32,0,TAU);X.fill();X.fillStyle='#1a73e8';X.beginPath();X.arc(px(.78),py(-1.5),22,0,TAU);X.fill()};
// text typed letter by letter inside a field (CSS px of the 412-wide screen)
const type=(k,txt,x,y,w,h,px=17,bg='#fff')=>{X.fillStyle=bg;X.fillRect(x*2,y*2,w*2,h*2);X.font=`500 ${px*2}px Cairo`;X.direction='rtl';X.textAlign='right';X.textBaseline='middle';X.fillStyle='#111';const s=txt.slice(0,Math.round(cl(k)*txt.length)),r=(x+w)*2-8;X.fillText(s,r,(y+h/2)*2);if(k<1){X.fillStyle='#1769aa';X.fillRect(r-X.measureText(s).width-10,(y+4)*2,4,(h-8)*2)}};
const show=(m,x,y,z,s,rx=0,ry=0,rz=0,sh=-1,gl=.35)=>{if(s<=.002){m.visible=false;return}m.visible=true;m.position.set(x,y,z);m.scale.setScalar(s);m.rotation.set(rx,ry,rz);if(m.userData.sheen)m.userData.sheen.value=sh;m.userData.glow.material.opacity=gl*G};let G=1,si=0;
const shn=(t,a,d=.75)=>-.45+lin(t,a+.25,a+.25+d)*2.1,V3=(x,y,z)=>phone.localToWorld(new THREE.Vector3(x,y,z));
const spark=(k,at,life=1.2,sz=.12)=>{if(k>0&&k<life&&si<sparks.length)burstP(sparks[si++],k,at,life,sz)};

// ==== ready-made moves. a = start, b = end (s); every one takes the current time first ====
const M={
// big burst: particles + 3 shock rings + tiles thrown outwards
explosion(t,a,tiles=[]){burstP(boom,t-a,[0,-.2,1.4],2.2,.26);[[0,14,0],[.08,10,1],[.18,18,2]].forEach(([d,s,i])=>rg(t-a-d,0,-.2,1-i*.2,s,1,i==1?TH.cool:TH.accent,i==2?-1.2:0));const n=tiles.length;
tiles.forEach((b,i)=>{const k=t-a-.02;if(k<=0||k>1.75)return;const an=PI-.3+i/Math.max(1,n-1)*(PI+.6),r=(1-Math.exp(-k*3.4))*(i%2?1.55:2.5)+k*.6,z=(1-Math.exp(-k*3))*(i%2?2.4:.9);show(b,Math.cos(an)*r*.92,Math.sin(an)*r*1.55-.2,z,eb(lin(k,0,.25))*(1-ei(lin(k,1.35,1.75))),Math.sin(k*3+i)*.5,Math.sin(k*2.6+i*2)*.9,(1-eo(k/1.2))*3*(i%2?1:-1)+Math.sin(i)*.25,shn(k,.1+(i%5)*.12),.9)})},
// tiles circle the phone without touching, then get sucked into it at b. items=[[tile,appearAt],...] (max 7)
orbit(t,b,items,o={}){if(t>b+.35)return;const n=items.length,s=eval0(t,b),st=items[0][1];items.forEach(([m,a],i)=>{if(t<a)return;const u=2.75+((i*3)%n)/n*TAU+.16*(t-st)+(o.fast?1.35*Math.max(0,t-o.fast-.4)*ss(t,o.fast,o.fast+.8):0),an=u-.1*Math.sin(2*u);show(m,Math.cos(an)*1.2*(1-s),mix(-.78+Math.sin(an)*1.68,-.4,s),1.4-(1-eo(lin(t,a,a+.4)))*1.5,eb(lin(t,a,a+.4))*(1-s)*(o.s||1.02),0,Math.sin((t-a)*2.6)*.3,Math.sin(t*2+i)*.05,shn(t,a),.8)});spark(t-b-.28,[0,-.4,.8]);rg(t-b-.28,0,-.4,.8,9,.8,0xffffff)},
// logo jumps out of the phone screen
logoOut(t,a,b){if(t<=a||t>b+.3)return;const k=t-a,q=V3(0,0,.3),e=eo(k/.7),x=ei(lin(t,b-.15,b+.25));setLogo(k);logo.position.set(mix(q.x,0,e),mix(q.y,-.42,e)+Math.sin(k*2)*.05,mix(q.z,2.3,e));logo.scale.setScalar(1.95*(1-x)+.001);logo.rotation.set(-.08,Math.sin(k*1.7)*.38,0);rg(k-.62,0,-.42,1.9,6,.8);rg(k-1.02,0,-.42,1.9,4.5,.7,TH.cool);spark(k-1,[0,-.3,2.5],1.2,.11)},
// ring of category tiles; hero=[[index,from,to],...] brings one to the front while it is named
carousel(t,a,b,tiles,hero=[]){if(t<=a||t>b+.3)return;const n=tiles.length,out=ei(lin(t,b-.1,b+.25));tiles.forEach((m,i)=>{const a0=a+.1+i*.055,k=eb(lin(t,a0,a0+.45)),u=i/n*TAU+t*.5,an=u-.13*Math.sin(2*u),r=eo(lin(t,a0,a0+.7));let x=Math.cos(an)*r*1.42,z=1.4,y=-.66+Math.sin(an)*r*1.95,s=k*Math.min(.9,9/n)*.98,ry=0,gl=.35,sv=-.45+((t*.55+i*.13)%1.6)*1.5;const q=hero.find(v=>v[0]==i);if(q){const f=eo(lin(t,q[1]-.05,q[1]+.26))*(1-io(lin(t,q[2]-.06,q[2]+.24)));if(f>0){x=mix(x,0,f);y=mix(y,-.35,f)+Math.sin(f*PI)*.35;z=mix(z,3.1,f);s=mix(s,2.1,f);ry=Math.sin((t-q[1])*2.6)*.4*f+(1-f)*2;gl=mix(gl,1,f);sv=shn(t,q[1],.55)}}show(m,x,y,z,s*(1-out),0,ry,0,sv,gl)});hero.forEach(v=>rg(t-v[1],0,-.35,2.7,5.2,.55,v[3]||TH.accent))},
// a card lifts off the phone screen towards the viewer
popOut(m,t,a,b,o={}){const k=lin(t,a,a+.5),e=eo(k),x=ei(lin(t,b-.2,b+.1));if(k<=0||x>=1)return;const q=V3(0,o.from??.5,.2);show(m,mix(q.x,o.x||0,e)+x*4,mix(q.y,o.y??-.1,e)+Math.sin(t*2)*.04,mix(q.z,2.5,e),mix(.72,o.s||1.08,eb(k)),-.05,mix(.3,-.16,e)+Math.sin((t-a)*2)*.14,.02,shn(t,a),.9);rg(t-a-.12,0,o.y??-.1,2,5,.6)},
// a card or pill flies in from the side, d=1 right / -1 left
flyIn(m,t,a,b,o={}){const d=o.d||1,k=lin(t,a,a+.45),x=ei(lin(t,b-.25,b+.05));if(k<=0||x>=1)return;const y=o.y??-.45;show(m,(1-eb(k,1.3))*4.5*d-x*d*5+(o.x||0),y+Math.sin(t*2+y)*.05,o.z||2.3,o.s||1.12,0,(1-eo(k))*d*-1.7+Math.sin((t-a)*1.9)*.16,d*.03,shn(t,a+.1),.8);rg(t-a-.2,o.x||0,y,2,3.6,.5)},
// up to 5 photos dealt out of the phone; the first is the big one
fan(t,a,b,ms){ms.forEach((m,i)=>{const a0=a+i*.09,k=lin(t,a0,a0+.5),x=ei(lin(t,b-.1+i*.05,b+.25+i*.05));if(k<=0||x>=1)return;const q=V3(0,.9,.2),e=eo(k),g=[[0,.8,2.35,-.02],[-.58,-.5,2.6,.06],[.58,-.56,2.7,-.05],[-.55,-1.76,2.8,-.05],[.58,-1.82,2.6,.05]][i%5];show(m,mix(q.x,g[0],e)-x*4,mix(q.y,g[1],e)+Math.sin(t*2+i)*.04,mix(q.z,g[2],e),eb(k)*1.08,0,(1-e)*2.2+Math.sin((t-a0)*2)*.14,g[3],shn(t,a0),.5)})},
// small glossy icon spinning in, o.shake = vibrating like a call
icon(m,t,a,b,o={}){const k=eb(lin(t,a,a+.4),2.3)*(1-ei(lin(t,b-.3,b)));if(k<=0)return;const x=o.x||0,y=o.y??-.1,r=o.shake?Math.sin(t*46)*.13*(Math.sin((t-a)*7)>-.2?1:0):0;show(m,x,y,o.z||2.7,k*(o.s||1.4),0,(o.shake?0:(1-eo(lin(t,a,a+.75)))*-TAU)+Math.sin(t*2.2)*.3,r,shn(t,a),1);if(o.shake)for(let i=0;i<3;i++)rg((t-a-.25-i*.22),x,y,2.4,5,.8,TH.cool);else rg(t-a-.1,x,y,2.4,5,.7,o.ring)},
// buildings rise from the phone lying down (phone must be tilted back about -.95), then the pin drops at p
map(t,a,p,b){const x=ei(lin(t,b-.1,b+.15));city.visible=t>a&&x<1;if(city.visible)blds.forEach(q=>{const u=q.userData,k=eb(lin(t,a+u.d*.22,a+u.d*.22+.5),2.2)*(1-x);q.scale.z=Math.max(.001,u.h*k);q.position.z=.12+u.h*k*.5});const d=p-.38,k=lin(t,d,p);if(k>0&&x<1){const q=V3(0,1,.12),h=(1-k*k)*4,bn=t>p?Math.abs(Math.sin((t-p)*9))*Math.exp(-(t-p)*4)*.4:0;show(pin,q.x,q.y+.62+h+bn,q.z+.15,1.35*(1-x),0,t*2.2,0,-1,1);rg(t-p,q.x,q.y,q.z+.05,3.4,.8,TH.accent,-.95);rg(t-p-.22,q.x,q.y,q.z+.05,2.6,.8,TH.cool,-.95);spark(t-p,[q.x,q.y+.1,q.z+.2],1,.1)}},
// five gold stars spin in one after the other
stars(t,a,b){stars.forEach((s,i)=>{const a0=a+i*.13,k=lin(t,a0,a0+.5),x=ei(lin(t,b-.2+i*.03,b+.12+i*.03));if(k<=0||x>=1)return;const q=i-2;show(s,q*.55*(1-x),mix(-1,.55+.34*(1-q*q/4)*1.2,eo(k))+Math.sin(t*3+i)*.04,2.5,(.52+(i==2?.2:0))*eb(k,2.6)*(1-x),0,(1-eo(k))*TAU*1.5+Math.sin(t*2.4+i)*.35,-q*.1,-1,.9)});spark(t-a-.65,[0,.7,2.4],1.1,.11)},
// beating heart that flies into the screen at b
heart(t,a,b){const k=lin(t,a,a+.45),f=io(lin(t,b-.1,b+.32)),q=V3(-.55,.95,.2);if(k>0&&t<b+.34){const bt=1+Math.max(0,Math.sin((t-a)*9))**6*.16;show(heart,mix(0,q.x,f),mix(-.2,q.y,f),mix(2.7,q.z,f),eb(k,2.4)*mix(1.75,.12,f)*bt,0,(1-eo(k))*TAU+Math.sin((t-a)*2.6)*.4+f*TAU,0,-1,1)}rg(t-a-.1,0,-.2,2.4,5.5,.7,0xff5f86);rg(t-b-.32,q.x,q.y,q.z,3,.7,0xff5f86);spark(t-b-.32,[q.x,q.y,q.z],1,.12)},
// a card appears at a and breaks into pieces at b ("no more X")
shatter(sh,t,a,b){const vis=t>a&&t<b+1.3,k=lin(t,a,a+.4),e=t-b;sh.forEach(s=>{s.visible=vis;if(!vis)return;const u=s.userData,z=eb(k),ry=(1-eo(k))*1.5+Math.sin((t-a)*2)*.12;if(e<0){s.position.set(u.x*Math.cos(ry)*z,u.y*z-.45,2.3-u.x*Math.sin(ry)*z);s.rotation.set(0,ry,0);s.scale.setScalar(Math.max(.001,z))}else{const q=1-Math.exp(-e*3);s.position.set(u.x+u.v[0]*q*.8,u.y-.45+u.v[1]*q*.8-e*e*3.2,2.3+u.v[2]*q*.75);s.rotation.set(u.r[0]*e,u.r[1]*e,u.r[2]*e);s.scale.setScalar(1-ei(lin(e,.7,1.3)))}});rg(e,0,-.45,2.4,8,.8,0xff6a50);rg(e-.08,0,-.45,2.4,6,.7);spark(e,[0,-.45,2.4],1.2,.15)},
// tiles spiral into the centre at c, the logo explodes out, then the store badge rises and is tapped at bAt+1.35
finale(t,c,tiles,badge,bAt){tiles.forEach((b,i)=>{const s=c-.76,k=lin(t,s+i*.015,c);if(k<=0||k>=1)return;const an=i/tiles.length*TAU+k*5,r=2.6*(1-ei(k));show(b,Math.cos(an)*r,.9+Math.sin(an)*r*1.4,1+Math.sin(an)*.8,eb(lin(k,0,.25))*(1.1-ei(k)*.9),0,Math.sin(k*5+i)*.5,k*3,.4,1)});const k=t-c;if(k>0){setLogo(k);logo.position.set(0,.95+Math.sin(k*1.8)*.05,1);logo.scale.setScalar(2.05);logo.rotation.set(-.05,(1-eo(k/1.1))*-TAU+Math.sin(k*1.2)*.3,0);rg(k,0,.95,.8,12,1);rg(k-.1,0,.95,.8,8,.9,TH.cool);rg(k-.65,0,.95,.8,5.5,.7);burstP(boom,k,[0,.95,1],1.8,.17);spark(k-1,[0,1.1,1.4],1.2,.1)}
const q=lin(t,bAt,bAt+.55);if(badge&&q>0){const tp=pulse(t,bAt+1.35,.12);show(badge,0,-1.98+(1-eo(q))*-2.4,1.6,mix(.6,1,eb(q,2))*(1-tp*.07),(1-eo(q))*-1.6,Math.sin((t-bAt)*1.7)*.2,0,t<bAt+1.3?shn(t,bAt+.15,.8):shn(t,bAt+1.25,.8),mix(.5,.9,tp));rg(t-bAt-.3,0,-1.98,1.4,5.5,.7);rg(t-bAt-1.35,0,-1.98,1.75,4.2,.7,TH.cool)}}};
const eval0=(t,b)=>ei(lin(t,b,b+.3));
const mkShatter=(n,LW=2.3)=>{const LH=LW*T[n].image.height/T[n].image.width,NX=6,NY=5,out=[],m=phys({map:T[n],roughness:.3,clearcoat:1,emissive:0xffffff,emissiveMap:T[n],emissiveIntensity:.4,alphaTest:.5});for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const g=new THREE.BoxGeometry(LW/NX,LH/NY,.06),u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,(i+u.getX(k))/NX,(j+u.getY(k))/NY);const q=new THREE.Mesh(g,m);q.visible=false;q.userData={x:(i+.5)/NX*LW-LW/2,y:(j+.5)/NY*LH-LH/2,v:[(i-NX/2+.5)*1.5+rnd()-.5,(j-NY/2+.5)*.8+rnd()*.5-.5,2+rnd()*4],r:[rnd()*9-4,rnd()*9-4,rnd()*6-3]};scene.add(q);out.push(q)}return out};
const badgeSlab=(n,w=2.75)=>slab(T[n],w,w*T[n].image.height/T[n].image.width,.12,.16,{em:.75,edge:phys({color:0x101214,roughness:.2,clearcoat:1,metalness:.3})});

// ---- project
const A={THREE,T,S,X,CW,CH,TAU,PI,phone,logo,scene,cam,M,slab,wtile,tile,card,badgeSlab,mkShatter,show,rg,spark,setLogo,V3,shn,screen:dr,tap,type,star2d:st5,mapDraw,lin,ss,eo,ei,eb,io,mix,pulse,cl};
const Z=P.scenario(A),C=Z.captions,K=Z.phone,segs=Z.screens,LIGHT=Z.light??1e9,BOOMS=Z.flashes||[],SW2=Z.swishes||segs.slice(1).map(s=>s[0]);
function drawScreen(t){let i=segs.length-1;while(i>0&&t<segs[i][0])i--;const k=lin(t,segs[i][0],segs[i][0]+.32);if(i>0&&k<1){const e=eo(k);X.save();segs[i-1][1](t);X.globalAlpha=1;X.fillStyle=`rgba(0,0,0,${.3*e})`;X.fillRect(0,0,CW,CH);X.translate((1-e)*-CW,0);X.beginPath();X.rect(0,0,CW,CH);X.clip();segs[i][1](t);X.restore()}else segs[i][1](t);X.globalAlpha=1;sT.needsUpdate=true}
function pose(t){let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1],k=lin(t,a[0],b[0]),e=k<1&&(b[0]-a[0]<.95)?io(k):k*k*(3-2*k);return a.slice(1).map((v,j)=>mix(v,b[j+1],e))}
// ---- captions [from,to,html,kind,top]  kind: '' pop | 'slam' | 'rise'
const root=document.getElementById('tx');C.forEach(c=>{const d=document.createElement('div');d.className='cap';d.innerHTML=c[2];d.style.top=(c[4]||210)+'px';root.appendChild(d);c.el=d});
function caps(t,m){root.className=m>.5?'day':'night';for(const c of C){const[a,b,,k]=c,e=c.el;if(t<a||t>=b){e.style.display='none';continue}e.style.display='block';const i=lin(t,a,a+.3),q=lin(t,b-.14,b);let s=mix(.55,1,eb(i,2.2)),y=0,op=lin(t,a,a+.1);if(k=='slam'){s=mix(3.2,1,eo(lin(t,a,a+.24)))+lin(t,a+.24,b)*.12}if(k=='rise'){s=mix(.85,1,eo(i));y=(1-eo(lin(t,a,a+.5)))*70;op=lin(t,a,a+.25)}e.style.opacity=op*(1-q);e.style.transform=`translateY(${y-q*36}px) scale(${s})`;e.style.filter=i<.5?`blur(${(1-i*2)*10}px)`:'';const n=e.querySelector('[data-count]');if(n)n.textContent=Math.max(1,Math.round(eo(lin(t,a,a+1))*n.dataset.count))}}
// ---- frame.  flashes=[[time,strength 0..1],...] -> white flash + light + camera shake
window.frame=t=>{ri=si=0;ALL.forEach(m=>m.visible=false);sparks.forEach(m=>m.visible=false);boom.visible=logo.visible=city.visible=false;rings.forEach(r=>r.visible=false);const m=Math.max(0,ss(t,LIGHT,LIGHT+.45));G=mix(1,.55,m);
let w=0,li=0,sk=0;BOOMS.forEach(([a,s])=>{w+=pulse(t,a,.17)*1.1*s;li+=pulse(t,a,.3)*150*s*s;sk+=pulse(t,a,.12+.23*s)*.3*s*s});
const U=bgM.uniforms;U.t.value=t*1.6;U.m.value=m;U.b.value=Math.max(0,...BOOMS.map(([a,s])=>s>.8?pulse(t,a,.55):0));U.w.value=cl(w)*.92;
const p=pose(t);phone.position.set(p[0]+Math.sin(t*1.3)*.05,p[1]+Math.sin(t*1.9)*.07,p[2]);phone.rotation.set(p[3]+Math.sin(t*1.1)*.03,p[4]+Math.sin(t*.9)*.05,p[5]+Math.sin(t*1.5)*.02);phone.visible=t<(Z.phoneOut??1e9);phone.updateMatrixWorld(true);U.ox.value=Math.sin(p[4]*.5)*.12+t*.03;
if(phone.visible)drawScreen(t);pg.material.opacity=mix(.55,.22,m);pop.intensity=li;
cam.position.set(Math.sin(t*61)*sk+Math.sin(t*.5)*.12,Math.cos(t*53)*sk,11.2+li*.008);cam.lookAt(0,0,0);cam.rotateZ(Math.sin(t*47)*sk*.09);
const sp=Math.max(0,...SW2.map(a=>1-Math.abs(t-a-.2)/.35));streaks.forEach(s=>{const u=s.userData;s.visible=sp>.02;if(!s.visible)return;const z=((u.z+t*26*u.s)%20)-10;s.position.set(Math.cos(u.a)*u.r,Math.sin(u.a)*u.r,z);s.rotation.order='ZXY';s.rotation.set(-PI/2,u.a,0);s.scale.y=3.5*sp;s.material.opacity=sp*mix(.5,.6,m)});
{const q=dust.geometry.attributes.position;dust.userData.V.forEach((v,i)=>q.setXYZ(i,v.d[0]+Math.sin(t*.4+i)*.3,((v.d[1]+7+t*(.25+(i%5)*.08))%14)-7,v.d[2]));q.needsUpdate=true;dust.material.opacity=mix(.7,.9,m)}
Z.frame(t);caps(t,m);R.clear();R.render(bgS,bgC);R.clearDepth();R.render(scene,cam);document.getElementById('wh').style.opacity=cl(w*.85-.08)};
window.cues={dur:P.dur,cues:Z.cues||[]};
// ---- checks: captions vs captions, screen edges and 3D objects; tile vs tile
window.check=(a,b)=>{const out={},bx=new THREE.Box3(),v=new THREE.Vector3();for(let t=a;t<b;t+=.1){window.frame(t);scene.updateMatrixWorld(true);
const cs=C.filter(c=>c.el.style.display=='block'&&+c.el.style.opacity>.6).map(c=>{const r=document.createRange();r.selectNodeContents(c.el);const q=r.getBoundingClientRect();return[q.left,q.top+18,q.right,q.bottom-18,c.el.textContent]});
cs.forEach((c,i)=>{if(c[0]<24||c[2]>1056)out['EDGE '+c[4]]=[+t.toFixed(1),c[0]|0,c[2]|0];cs.forEach((d,k)=>{if(k>i&&c[1]<d[3]&&c[3]>d[1])out['TXT '+c[4]+'|'+d[4]]=[+t.toFixed(1),(Math.min(c[3],d[3])-Math.max(c[1],d[1]))|0]})});
[...ALL,phone,logo].forEach((m,i)=>{if(!m.visible)return;bx.makeEmpty();m.traverse(o=>{if(o.isMesh&&o.visible&&!(o.material.blending==2)){o.geometry.boundingBox||o.geometry.computeBoundingBox();bx.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});let x0=9e9,y0=9e9,x1=-9e9,y1=-9e9;for(let k=0;k<8;k++){v.set(k&1?bx.max.x:bx.min.x,k&2?bx.max.y:bx.min.y,k&4?bx.max.z:bx.min.z).project(cam);x0=Math.min(x0,(v.x+1)*540);x1=Math.max(x1,(v.x+1)*540);y0=Math.min(y0,(1-v.y)*960);y1=Math.max(y1,(1-v.y)*960)}
for(const c of cs){const dy=Math.min(y1,c[3])-Math.max(y0,c[1]),dx=Math.min(x1,c[2])-Math.max(x0,c[0]);if(dx>8&&dy>8){const n=c[4]+' × '+(m==phone?'phone':m==logo?'logo':'object'+i);if(!out[n]||out[n][1]<dy)out[n]=[+t.toFixed(1),dy|0]}}})}return out};

window.over=(a,b)=>{const out=[],bx=new THREE.Box3(),v=new THREE.Vector3();for(let t=a;t<b;t+=.15){window.frame(t);scene.updateMatrixWorld(true);const B=(Z.noOverlap||[]).filter(m=>m.visible&&m.scale.x<1.5).map(m=>{bx.setFromObject(m.children[0]);v.set(bx.min.x,bx.min.y,m.position.z).project(cam);const x=v.x*540,y=v.y*960;v.set(bx.max.x,bx.max.y,m.position.z).project(cam);return[x,y,v.x*540,v.y*960]});let w=0;B.forEach((p,i)=>B.forEach((q,k)=>{if(k>i)w=Math.max(w,Math.min(Math.min(p[2],q[2])-Math.max(p[0],q[0]),Math.min(p[3],q[3])-Math.max(p[1],q[1])))}));if(w>0)out.push([+t.toFixed(2),w|0])}return out};
// transparent captions only, to lay over a filmed hook
window.capsOnly=()=>{for(const i of['c','wh'])document.getElementById(i).style.display='none';document.body.style.background=document.documentElement.style.background='transparent';document.body.classList.add('film')};window.capsAt=t=>caps(t,0);
window.ready=1;