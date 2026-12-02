// Render word-by-word glowing Uthmani captions (no frame) + reciter name line.
// Usage: node render_captions.js caps.json "محمود فتحي" outdir fontsdir
// Outputs per caption i: cNN_dim.png (unspoken words, faint), cNN_lit.png (glowing), cNN.json (word rects [x0,y0,x1,y1])
//          name.png (1080x80: small gold name between thin gold lines)
// Caption box is 940x240 -> place at x=70. Fonts are embedded as base64 (file:// fonts silently fall back).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [capsPath,name,outDir,fontDir]=process.argv.slice(2);
const caps=JSON.parse(fs.readFileSync(capsPath));const fd=path.resolve(fontDir);fs.mkdirSync(outDir,{recursive:true});
const b64=f=>fs.readFileSync(path.join(fd,f)).toString('base64');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:400}});
await p.setContent(`<html><head><style>
@font-face{font-family:H;src:url(data:font/ttf;base64,${b64('hafs.ttf')})}
@font-face{font-family:R;src:url(data:font/ttf;base64,${b64('ArefRuqaa-Bold.ttf')})}
html,body{margin:0;background:transparent}
#box{width:940px;height:240px;display:flex;align-items:center;justify-content:center}
#t{font-family:H;direction:rtl;text-align:center;width:920px;line-height:1.6}
.dim #t{color:rgba(255,248,234,.30);text-shadow:0 2px 6px rgba(0,0,0,.55)}
.lit #t{color:#fff6e0;text-shadow:0 0 26px rgba(255,190,95,.85),0 0 10px rgba(255,214,150,.6),0 0 3px rgba(255,240,210,.8),0 3px 8px rgba(0,0,0,.7)}
#nb{width:1080px;height:80px;display:flex;align-items:center;justify-content:center;gap:20px}
#n{font-family:R;font-size:38px;line-height:1.3;color:#f0cf86;direction:rtl;text-shadow:0 0 14px rgba(255,190,90,.6),0 2px 6px rgba(0,0,0,.9)}
.l{height:1.5px;width:90px;background:linear-gradient(90deg,transparent,#e3c06e)}.l.r{transform:scaleX(-1)}
.d{width:8px;height:8px;background:#e3c06e;transform:rotate(45deg);box-shadow:0 0 8px #ffcf70}
</style></head><body>
<div id=nb><div class="d"></div><div class="l r"></div><div id=n></div><div class="l"></div><div class="d"></div></div>
<div id=box class=dim style="display:none"><div id=t></div></div></body></html>`);
await p.evaluate(n=>{document.getElementById('n').textContent=n},name);
await p.evaluate(()=>document.fonts.ready);
await (await p.$('#nb')).screenshot({path:`${outDir}/name.png`,omitBackground:true});
await p.evaluate(()=>{document.getElementById('nb').style.display='none';document.getElementById('box').style.display='flex'});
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
