const { chromium } = require('playwright');
const fs=require('fs');const mode=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:1});
 p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.goto('file://'+__dirname+'/video.html');await p.evaluate(()=>window.ready);if(fs.existsSync('vo/plan.json'))await p.evaluate(a=>{window.AN=a},JSON.parse(fs.readFileSync('vo/plan.json')).anchors);await p.waitForTimeout(300);
 if(mode==='stills'){const ts=process.argv[3].split(',').map(Number);fs.mkdirSync('stills',{recursive:true});
  for(const t of ts){await p.evaluate(t=>seek(t),t);await p.screenshot({path:`stills/t${t.toFixed(2)}.png`});}
 } else if(mode==='qa'){const ts=process.argv[3].split(',').map(Number);
  for(const t of ts){await p.evaluate(t=>seek(t),t);
   const r=await p.evaluate(()=>{const eff=e=>{let o=1;while(e&&e!==document.body){const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden')return 0;o*=parseFloat(c.opacity);e=e.parentElement}return o};
    const els=[...document.querySelectorAll('.t,.tt,.chip,.pbadge')].filter(e=>!e.closest('.phone')&&eff(e)>.5);
    const R=els.map(e=>{const rs=[...e.getClientRects()];const range=document.createRange();range.selectNodeContents(e);const rr=range.getBoundingClientRect();const bb=e.getBoundingClientRect();const tx=e.classList.contains('t')||e.classList.contains('tt');const x=tx?rr:bb;return {n:(e.id||e.className)+':'+e.innerText.slice(0,18).replace(/\n/g,' '),x:x.left,y:bb.top,w:x.width,h:bb.height}});
    const out=[];R.forEach(a=>{if(a.y<88||a.y+a.h>872||a.x<8||a.x+a.w>532)out.push('BOUNDS '+a.n+' '+[a.x,a.y,a.w,a.h].map(Math.round))});
    for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(ox>1&&oy>1){const inside=(document.querySelector('#card11'));out.push('OVERLAP '+a.n+' <> '+b.n)}}
    return out});
   console.log('t='+t, r.length?r.join(' | '):'OK');}
 } else { // frames
  const [a,bb]=[+process.argv[3],+process.argv[4]];fs.mkdirSync('frames',{recursive:true});
  for(let f=a;f<bb;f++){await p.evaluate(t=>seek(t),f/30);await p.screenshot({path:`frames/f${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:95});}
 }
 await b.close();})();
