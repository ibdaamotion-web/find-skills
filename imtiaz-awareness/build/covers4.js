// node covers4.js -> covers/C11..C20.png (old C01-C10 style) (1080x1920; all text inside the 1080x1350 centre grid-safe zone)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');
const FONTDIR='file://'+path.resolve(__dirname,'../build3/fonts');
const C=[
 {n:11,img:'11-00b',acc:'#ffd84a',h:'ابنك شرب *كلور*|وهتخلّيه يرجّع؟',s:'استنى! ممكن يتشرّق'},
 {n:12,img:'12-00b',acc:'#ff8a1f',h:'صباعك في بُقه|عشان *تطلّعها*؟',s:'بتزقّها لجوه أكتر!'},
 {n:13,img:'13-00b',acc:'#ffb347',h:'زي *الأفلام*؟|تشفط سم التعبان؟',s:'ملهاش فايدة… وخطيرة!'},
 {n:14,img:'14-00b',acc:'#ffd84a',h:'رز *امبارح*|وبتسخّنه تاني؟',s:'التسخين مبيشيلش السم!'},
 {n:15,img:'15-00b',acc:'#4fb6ff',h:'*القطرة* اللي|فاتحها من شهرين؟',s:'بتأذي عينك!'},
 {n:16,img:'16-00b',acc:'#ff9a3c',h:'*منقد الفحم*|في أوضة مقفولة؟',s:'ممكن متصحاش تاني!'},
 {n:17,img:'17-00b',acc:'#b8ff3c',h:'*الكلور* على|منظف تاني؟',s:'بتطلّع غاز سام!'},
 {n:18,img:'18-01b',acc:'#ff5a4a',h:'*إزاز* دخل في الجسم|وشدّيته بسرعة؟',s:'النزيف هيزيد!'},
 {n:19,img:'19-00b',acc:'#5ee3ff',h:'حد *بيتكهرب*|وتشدّه بإيدك؟',s:'وتبقوا اتنين!'},
 {n:20,img:'20-01b',acc:'#ffd84a',h:'ابنك بلع|*بطارية زرار*؟',s:'متستناش تنزل لوحدها!'}];
const CSS=`@font-face{font-family:Cairo;font-weight:900;src:url(${FONTDIR}/cairo-arabic-900-normal.woff2)}
@font-face{font-family:Cairo;font-weight:700;src:url(${FONTDIR}/cairo-arabic-700-normal.woff2)}
*{margin:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#0f1130}
body{font-family:Cairo;position:relative}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,12,36,.55) 0%,rgba(10,12,36,.05) 22%,rgba(10,12,36,0) 38%,rgba(10,12,36,.55) 55%,rgba(10,12,36,.95) 80%,rgba(10,12,36,1) 100%)}
.col{position:absolute;left:60px;right:60px;top:300px;bottom:300px;display:flex;flex-direction:column;align-items:center;direction:rtl}
.topr{display:flex;gap:18px;align-items:center}
.ser{background:#DD352A;color:#fff;font-weight:900;font-size:46px;line-height:1.4;padding:6px 38px 12px;border-radius:60px;box-shadow:0 10px 26px rgba(0,0,0,.5)}
.num{background:#fff;color:#262A5C;font-weight:900;font-size:46px;line-height:1.4;padding:6px 26px 12px;border-radius:60px;direction:ltr}
.sp{flex:1}
.h{white-space:nowrap;color:#fff;font-weight:900;text-align:center;line-height:1.28;text-shadow:0 6px 0 rgba(0,0,0,.35),0 10px 40px rgba(0,0,0,.7)}
.h b{color:var(--acc);text-shadow:0 0 30px var(--acc),0 6px 0 rgba(0,0,0,.35)}
.st{margin-top:34px;display:flex;align-items:center;gap:20px;background:#DD352A;color:#fff;font-weight:900;font-size:62px;line-height:1.3;padding:10px 40px 18px 34px;border-radius:18px;transform:rotate(-3deg);box-shadow:0 16px 40px rgba(221,53,42,.45);white-space:nowrap}
.st i{font-style:normal;width:74px;height:74px;border-radius:50%;background:#fff;color:#DD352A;display:flex;align-items:center;justify-content:center;font-size:58px;line-height:1;flex:none}
.lg{margin-top:44px;display:flex;align-items:center;gap:20px}
.lg img{width:108px;height:108px;border-radius:50%;border:5px solid #fff;object-fit:cover}
.lg span{color:#fff;font-weight:700;font-size:40px;line-height:1.3}`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
 // v10 has no photo: render the X-ray ankle (no text) from the video engine as its background
 const spec=JSON.parse(fs.readFileSync(`${ROOT}/html/v11.json`,'utf8'));
 spec.layers=spec.layers.filter((l,i)=>i<5&&(l.type==='bg'||l.type==='xfoot')).map(l=>({...l,t1:99,...(l.type==='xfoot'?{y:760,scale:1.05}:{})}));spec.captions=[];spec.shakes=[];
 fs.writeFileSync(`${ROOT}/html/engine_run.html`,fs.readFileSync(__dirname+'/engine.html','utf8').replaceAll('FONTDIR',FONTDIR));
 await pg.goto(`file://${ROOT}/html/engine_run.html`);await pg.evaluate(s=>build(s),spec);await pg.evaluate(()=>document.fonts.ready);
 await pg.evaluate(()=>render(0.3));await pg.addStyleTag({content:'.grain,.top,.vig{display:none!important}'});
 await pg.screenshot({path:`${ROOT}/html/tmp-coverbg.png`});
 const bad={};
 for(const c of C){const img=c.img==='@v10'?`${ROOT}/html/tmp-coverbg.png`:`${ROOT}/images/${c.img}.png`;
  const h=c.h.split('|').map(l=>l.replace(/\*(.+?)\*/g,'<b>$1</b>')).join('<br>');
  await pg.setContent(`<html><head><style>${CSS}</style></head><body style="--acc:${c.acc}"><div class="bg" style="background-image:url(file://${img});transform:translateY(-${c.up||0}px) scale(${1+(c.up||0)/700})"></div><div class="sh"></div>
  <div class="col"><div class="topr"><div class="ser">غلط بنعمله كلنا</div><div class="num">#${c.n}</div></div><div class="sp"></div>
  <div class="h">${h}</div><div class="st"><i>✕</i>${c.s}</div><div class="lg"><img src="file://${ROOT}/logo.jpg"><span>معمل امتياز للتحاليل الطبية</span></div></div></body></html>`);
  await pg.evaluate(()=>document.fonts.ready);
  await pg.evaluate(()=>{const h=document.querySelector('.h');let s=128;h.style.fontSize=s+'px';while((h.scrollWidth>960||h.offsetHeight>520)&&s>60){s-=4;h.style.fontSize=s+'px';}});
  const r=await pg.evaluate(()=>{const o=[];const els=[...document.querySelectorAll('.ser,.num,.h,.st,.lg')];const R=els.map(e=>e.getBoundingClientRect());
   R.forEach((a,i)=>{if(a.left<40||a.right>1040||a.top<285||a.bottom>1635)o.push('OUT '+els[i].className);});
   for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],q=R[j];if(Math.min(a.right,q.right)-Math.max(a.left,q.left)>4&&Math.min(a.bottom,q.bottom)-Math.max(a.top,q.top)>4)o.push('HIT '+els[i].className+'|'+els[j].className);}return o;});
  if(r.length)bad[c.n]=r;
  await pg.screenshot({path:`${ROOT}/covers/C${String(c.n).padStart(2,'0')}-cover.png`});}
 console.log(Object.keys(bad).length?JSON.stringify(bad):'COVERS OK, NO TEXT COLLISIONS');await b.close();})();
