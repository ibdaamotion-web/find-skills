// one PDF with the spoken text only, one page per video
const fs=require('fs'),{chromium}=require('playwright'),D=__dirname,S=JSON.parse(fs.readFileSync(D+'/scripts.json','utf8'));
const strip=s=>s.replace(/[\u064B-\u0652]/g,'');
const b=w=>fs.readFileSync(D+`/../assets/Alexandria-${w}.ttf`).toString('base64');
const css=`${[600,800,900].map(w=>`@font-face{font-family:A;font-weight:${w};src:url(data:font/ttf;base64,${b(w)})}`).join('')}@page{size:A4;margin:0}*{box-sizing:border-box;margin:0}body{font:800 24px/1.75 A;color:#161514;direction:rtl;font-feature-settings:"liga" 0,"dlig" 0,"calt" 0;font-variant-ligatures:none;background:#fff;-webkit-print-color-adjust:exact}
.p{width:210mm;height:296.8mm;padding:16mm;break-after:page;overflow:hidden}.p:last-child{break-after:auto}h1{font:900 30px/1.4 A;color:#FF5A20}.m{font:600 15px/1.7 A;color:#5b5750;border-bottom:4px solid #13C2B5;padding-bottom:10px;margin-bottom:16px}p{margin-bottom:12px}`;
(async()=>{const br=await chromium.launch(),p=await br.newPage();await p.setContent(`<!doctype html><meta charset=utf8><style>${css}</style>`+S.map(v=>`<section class=p><h1>${v.id} – ${strip(v.title)}</h1><div class=m>${v.dialect.replace(' (نجدية خفيفة)','')}. الصوت: ${v.voice}. اسم الملف: ${v.id}</div>${v.lines.map(l=>`<p>${strip(l[0])}</p>`).join('')}</section>`).join(''));
await p.evaluate(()=>document.fonts.ready);console.log(await p.evaluate(()=>[...document.querySelectorAll('.p')].map(s=>s.scrollHeight-s.clientHeight)));await p.pdf({path:D+'/pdf/كل-نصوص-الصوت.pdf',preferCSSPageSize:true,printBackground:true});await br.close()})()
