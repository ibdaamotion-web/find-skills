const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const ay={};for(const l of fs.readFileSync('uthmani.txt','utf8').trim().split('\n')){const i=l.indexOf(' ');ay[+l.slice(0,i)]=l.slice(i+1);}
const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.cwd()+'/scene.html');await p.evaluate(()=>window.ready);await p.evaluate(a=>window.setAyat(a),ay);
let bad=0;for(const t of [2,3.5,4.3,34,180,191]){const bx=await p.evaluate(t=>window.renderAt(t),t);
 for(const q of bx){if(q.l<60||q.r>1020||q.t<0||q.b>1920){console.log('OUT',t,q.name);bad++;}}
 for(let i=0;i<bx.length;i++)for(let j=i+1;j<bx.length;j++){const A=bx[i],B=bx[j];if(A.l<B.r&&B.l<A.r&&A.t<B.b+8&&B.t<A.b+8){console.log('HIT',t,A.name,B.name);bad++;}}
 await p.locator('canvas').screenshot({path:`preview_t${t}.png`});}
console.log('collisions:',bad);await b.close();})();
