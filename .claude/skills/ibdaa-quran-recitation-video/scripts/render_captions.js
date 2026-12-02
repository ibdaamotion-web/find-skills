// Render word-by-word glowing Uthmani captions (no frame) + reciter name line.
// Usage: node render_captions.js caps.json "محمود فتحي" outdir fontsdir [gold|silver] [label e.g. "سُورَةُ ٱلۡفُرۡقَانِ"]
// silver theme = cool moonlight look; label.png (1080x80) = small surah title above the caption box
// Outputs per caption i: cNN_dim.png (unspoken words, faint), cNN_lit.png (glowing), cNN.json (word rects [x0,y0,x1,y1])
//          name.png (1080x80: small gold name between thin gold lines)
// Caption box is 940x240 -> place at x=70. Fonts are embedded as base64 (file:// fonts silently fall back).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [capsPath,name,outDir,fontDir,theme='gold',label='',capW='920']=process.argv.slice(2);  // capW: text width (narrower keeps words off bright edges)
const T=theme==='silver'?{lit:'#f5f7fb',g1:'rgba(185,205,255,.75)',g2:'rgba(220,230,255,.55)',g3:'rgba(245,248,255,.8)',name:'#d6dce8',ng:'rgba(170,195,255,.55)',line:'#c9d2e3'}:{lit:'#fff6e0',g1:'rgba(255,190,95,.85)',g2:'rgba(255,214,150,.6)',g3:'rgba(255,240,210,.8)',name:'#f0cf86',ng:'rgba(255,190,90,.6)',line:'#e3c06e'};
const caps=JSON.parse(fs.readFileSync(capsPath));const fd=path.resolve(fontDir);fs.mkdirSync(outDir,{recursive:true});
const b64=f=>fs.readFileSync(path.join(fd,f)).toString('base64');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:400}});
await p.setContent(`<html><head><style>
@font-face{font-family:H;src:url(data:font/ttf;base64,${b64('hafs.ttf')})}
@font-face{font-family:R;src:url(data:font/ttf;base64,${b64('ArefRuqaa-Bold.ttf')})}
html,body{margin:0;background:transparent}
#box{width:940px;height:240px;display:flex;align-items:center;justify-content:center}
#t{font-family:H;direction:rtl;text-align:center;width:${capW}px;line-height:1.6}
.dim #t{color:rgba(255,248,234,.30);text-shadow:0 2px 6px rgba(0,0,0,.55)}
.lit #t{color:${T.lit};text-shadow:0 0 26px ${T.g1},0 0 10px ${T.g2},0 0 3px ${T.g3},0 3px 8px rgba(0,0,0,.7)}
#nb{width:1080px;height:80px;display:flex;align-items:center;justify-content:center;gap:20px}
#n{font-family:R;font-size:38px;line-height:1.3;color:${T.name};direction:rtl;text-shadow:0 0 14px ${T.ng},0 2px 6px rgba(0,0,0,.9)}
.l{height:1.5px;width:90px;background:linear-gradient(90deg,transparent,${T.line})}.l.r{transform:scaleX(-1)}
.d{width:8px;height:8px;background:${T.line};transform:rotate(45deg);box-shadow:0 0 8px ${T.ng}}
#lb{width:1080px;height:80px;display:flex;align-items:center;justify-content:center}
#lt{font-family:H;font-size:44px;line-height:1.6;color:${T.name};direction:rtl;text-shadow:0 0 12px ${T.ng},0 2px 6px rgba(0,0,0,.9)}
</style></head><body>
<div id=nb><div class="d"></div><div class="l r"></div><div id=n></div><div class="l"></div><div class="d"></div></div>
<div id=lb><div id=lt></div></div>
<div id=box class=dim style="display:none"><div id=t></div></div></body></html>`);
await p.evaluate(n=>{document.getElementById('n').textContent=n},name);
await p.evaluate(()=>document.fonts.ready);
await (await p.$('#nb')).screenshot({path:`${outDir}/name.png`,omitBackground:true});
if(label){await p.evaluate(l=>{document.getElementById('lt').textContent=l},label);await (await p.$('#lb')).screenshot({path:`${outDir}/label.png`,omitBackground:true});}
await p.evaluate(()=>{document.getElementById('nb').style.display='none';document.getElementById('lb').style.display='none';document.getElementById('box').style.display='flex'});
for(let i=0;i<caps.length;i++){
 const r=await p.evaluate(t=>{const e=document.getElementById('t');e.innerHTML='';
  t.split(' ').forEach((w,k)=>{if(k)e.appendChild(document.createTextNode(' '));const s=document.createElement('span');s.textContent=w;e.appendChild(s)});
  let s=66;for(;s>=38;s-=2){e.style.fontSize=s+'px';const h=e.getBoundingClientRect().height;if(Math.round(h/(s*1.6))<=2&&h<=232)break;}
  const B=document.getElementById('box').getBoundingClientRect();
  return {size:s,rects:[...e.querySelectorAll('span')].map(x=>{const q=x.getBoundingClientRect();return [q.left-B.left,q.top-B.top,q.right-B.left,q.bottom-B.top]})}},caps[i].t);
 if(r.size<38)console.warn('caption',i,'too long - split it');
 const nn=String(i).padStart(2,'0');fs.writeFileSync(`${outDir}/c${nn}.json`,JSON.stringify(r));
 for(const m of ['dim','lit']){await p.evaluate(m=>{document.getElementById('box').className=m},m);
  await (await p.$('#box')).screenshot({path:`${outDir}/c${nn}_${m}.png`,omitBackground:true});}}
await b.close();})();
