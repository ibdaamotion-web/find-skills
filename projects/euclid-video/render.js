// node render.js check <dir> t1 t2 ... | node render.js full <dir>   (30fps, 85.5s)
const {chromium}=require('playwright'),fs=require('fs');const [,,mode,dir,...ts]=process.argv;fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await chromium.launch();const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.log('ERR',e.message);process.exit(1)});await p.goto('file://'+__dirname+'/anim.html');await p.evaluate(async()=>{for(let t=0;t<86;t+=2)frame(t);await document.fonts.ready;await Promise.all([...document.fonts].map(f=>f.load()))});return p};
if(mode=='check'){const p=await mk();let i=0;for(const t of ts){await p.evaluate(t=>frame(t),+t);await p.screenshot({path:`${dir}/c${String(i++).padStart(2,'0')}.png`})}
 // text-vs-text collision sweep over the whole timeline
 console.log(await p.evaluate(()=>{const o={};for(let t=0;t<85.5;t+=.25){frame(t);const it=[];
  document.querySelectorAll('#t .b').forEach(e=>{if(e.style.display=='none'||+e.style.opacity<.3)return;[...e.children].forEach(d=>{const r=document.createRange();r.selectNodeContents(d);const q=r.getBoundingClientRect();it.push([d.textContent,q.left,q.top+14,q.right,q.bottom-14])})});
  document.querySelectorAll('#v text').forEach(e=>{if(+e.getAttribute('opacity')<.3)return;const q=e.getBoundingClientRect(),h=q.height*.2;it.push([e.textContent,q.left,q.top+h,q.right,q.bottom-h])});
  it.forEach((a,i)=>{if(a[1]<40||a[3]>1040)(o['edge '+a[0]]??=[]).push(t);it.slice(i+1).forEach(b=>{if(a[1]<b[3]&&b[1]<a[3]&&a[2]<b[4]&&b[2]<a[4])(o[a[0]+'|'+b[0]]??=[]).push(t)})})}
  return JSON.stringify(o)}))}
else{const N=2565,W=4;let n=0;await Promise.all([...Array(W)].map(async()=>{const p=await mk();while(n<N){const i=n++;await p.evaluate(t=>frame(t),i/30);await p.screenshot({path:`${dir}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:97})}}))}
await b.close()})()
