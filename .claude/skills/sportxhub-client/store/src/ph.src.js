import * as THREE from 'three';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const rr=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,1.5*Math.PI);return s};
window.go=async(img,rx,ry,rz)=>{const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(1500,2300);document.body.appendChild(R.domElement);R.toneMapping=THREE.NoToneMapping;
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(24,1500/2300,.1,100);C.position.z=13.6;const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.02).texture;
const d=new THREE.DirectionalLight(0xffffff,2.5);d.position.set(-4,5,6);S.add(d);const l2=new THREE.DirectionalLight(0xc6f432,1.2);l2.position.set(6,-2,1);S.add(l2);
const W=2.16,H=W*2285/1082,g=new THREE.Group();S.add(g);
const E=(w,h,r,dp,b)=>{const x=new THREE.ExtrudeGeometry(rr(w,h,r),{depth:dp,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:8,curveSegments:40});x.translate(0,0,-dp/2);return x};
const ti=new THREE.MeshPhysicalMaterial({color:0x8fa8a1,metalness:1,roughness:.24,clearcoat:.6});g.add(new THREE.Mesh(E(W+.17,H+.17,.4,.17,.045),ti));
const bl=new THREE.Mesh(new THREE.ShapeGeometry(rr(W+.1,H+.1,.365),40),new THREE.MeshBasicMaterial({color:0x050807}));bl.position.z=.132;g.add(bl);
const t=await new THREE.TextureLoader().loadAsync(img);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;const f=new THREE.ShapeGeometry(rr(W,H,.315),40),p=f.attributes.position;for(let i=0;i<p.count;i++)f.attributes.uv.setXY(i,p.getX(i)/W+.5,p.getY(i)/H+.5);
const sc=new THREE.Mesh(f,new THREE.MeshBasicMaterial({map:t}));sc.position.z=.137;g.add(sc);
const is=new THREE.Mesh(new THREE.ShapeGeometry(rr(.56,.155,.077),24),new THREE.MeshBasicMaterial({color:0}));is.position.set(0,H/2-.135,.142);g.add(is);
for(const[y,h,s]of[[1.1,.5,1],[.95,.3,-1],[.5,.3,-1],[1.45,.16,-1]]){const b=new THREE.Mesh(new THREE.BoxGeometry(.05,h,.075),ti);b.position.set(s*(W/2+.09),y,0);g.add(b)}
g.rotation.set(rx,ry,rz);R.render(S,C);return R.domElement.toDataURL('image/png')};
