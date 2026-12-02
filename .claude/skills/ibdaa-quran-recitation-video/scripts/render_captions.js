// Render the ornamental gold frame (with reciter-name plaque) + Uthmani caption PNGs.
// Usage: node render_captions.js caps.json "محمود فتحي" outdir fontsdir
// Outputs: outdir/frame.png (1080x430: frame box x60..1020, y30..370; plaque centred on bottom edge)
//          outdir/cNN.png   (860x270 caption, auto-fit, max 2 lines) -> place at frame (110, 60)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [capsPath,name,outDir,fontDir]=process.argv.slice(2);
const caps=JSON.parse(fs.readFileSync(capsPath));const fd=path.resolve(fontDir);fs.mkdirSync(outDir,{recursive:true});
// fonts are embedded as base64: file:// fonts are blocked in setContent pages and silently fall back
const b64=f=>fs.readFileSync(path.join(fd,f)).toString('base64');
const star=(x,y)=>`<g transform="translate(${x},${y})"><rect x="-9" y="-9" width="18" height="18" fill="#e3c06e"/><rect x="-9" y="-9" width="18" height="18" fill="#e3c06e" transform="rotate(45)"/><circle r="4.5" fill="#0b1230"/></g>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:430}});
await p.setContent(`<html><head><style>
@font-face{font-family:H;src:url(data:font/ttf;base64,${b64('hafs.ttf')})}
@font-face{font-family:R;src:url(data:font/ttf;base64,${b64('ArefRuqaa-Bold.ttf')})}
html,body{margin:0;background:transparent}
#fr{position:relative;width:1080px;height:430px}
#plq{position:absolute;left:50%;top:370px;transform:translate(-50%,-50%);padding:6px 44px 12px;border-radius:40px;
background:linear-gradient(180deg,#121a3d,#0a1028);border:2px solid #e3c06e;box-shadow:0 0 18px rgba(255,190,90,.45),inset 0 0 0 4px rgba(227,192,110,.25)}
#n{font-family:R;font-size:42px;line-height:1.3;color:#f3d38a;direction:rtl;white-space:nowrap;text-shadow:0 0 12px rgba(255,190,90,.55)}
#box{width:860px;height:270px;display:flex;align-items:center;justify-content:center}
#t{font-family:H;direction:rtl;text-align:center;color:#fff8ea;width:840px;line-height:1.6;
text-shadow:0 0 20px rgba(255,196,110,.5),0 0 5px rgba(255,220,160,.3),0 3px 8px rgba(0,0,0,.9)}
</style></head><body>
<div id=fr><svg width=1080 height=430 style="position:absolute;left:0;top:0">
<defs><radialGradient id=g cx=50% cy=50% r=65%><stop offset=0 stop-color="#0a1130" stop-opacity=".62"/><stop offset=1 stop-color="#060a1e" stop-opacity=".42"/></radialGradient>
<linearGradient id=gl x1=0 x2=1><stop offset=0 stop-color="#b8913f"/><stop offset=.5 stop-color="#f6dc95"/><stop offset=1 stop-color="#b8913f"/></linearGradient></defs>
<rect x=60 y=30 width=960 height=340 rx=22 fill="url(#g)" stroke="url(#gl)" stroke-width=2.5 />
<rect x=74 y=44 width=932 height=312 rx=14 fill=none stroke="#e3c06e" stroke-opacity=".55" stroke-width=1 />
<path d="M470 30 Q540 2 610 30" fill=none stroke="url(#gl)" stroke-width=2.5 />
<g transform="translate(540,14)"><rect x="-6" y="-6" width="12" height="12" fill="#f3d38a" transform="rotate(45)"/></g>
${star(60,30)}${star(1020,30)}${star(60,370)}${star(1020,370)}
</svg><div id=plq><div id=n></div></div></div>
<div id=box style="display:none"><div id=t></div></div></body></html>`);
await p.evaluate(n=>{document.getElementById('n').textContent=n},name);
await p.evaluate(()=>document.fonts.ready);
await (await p.$('#fr')).screenshot({path:`${outDir}/frame.png`,omitBackground:true});
await p.evaluate(()=>{document.getElementById('fr').style.display='none';document.getElementById('box').style.display='flex'});
for(let i=0;i<caps.length;i++){
 const r=await p.evaluate(t=>{const e=document.getElementById('t');e.textContent=t;let s=66;
  for(;s>=38;s-=2){e.style.fontSize=s+'px';const h=e.getBoundingClientRect().height;if(Math.round(h/(s*1.6))<=2&&h<=262)break;}
  return s},caps[i].t);
 if(r<38)console.warn('caption',i,'too long - split it');
 await (await p.$('#box')).screenshot({path:`${outDir}/c${String(i).padStart(2,'0')}.png`,omitBackground:true});}
await b.close();})();
