// تدبُّر ح1 — ريندر الفريمات. الاستخدام: node render.js <frames_dir> [fps] [--stills]
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const R=__dirname, EP=path.join(R,'..');
const ay=JSON.parse(fs.readFileSync(path.join(R,'ayat.json'),'utf8'));
const tm=JSON.parse(fs.readFileSync(path.join(R,'timing.json'),'utf8'));
const src=n=>JSON.parse(fs.readFileSync(path.join(EP,'sources',n),'utf8')).data;
const out=process.argv[2], FPS=+(process.argv[3]||30), STILLS=process.argv.includes('--stills');
fs.mkdirSync(out,{recursive:true});

// ---- النصوص اللي على الشاشة: منقولة حرفيًا من ملفات المصدر (مفيش كتابة باليد) ----
const afterGloss=s=>{const m=s.match(/^﴿[^﴾]*﴾:\s*([\s\S]*)$/);if(!m)throw Error('siraaj format');return m[1].trim();};
const MEAN={
 '1':{word:ay['1'].split(' ')[0], text:afterGloss(src('siraaj-ghareeb-2-1.json')), src:'السراج في بيان غريب القرآن'},
 '2':{word:ay['2'].split(' ').slice(-1)[0], text:afterGloss(src('siraaj-ghareeb-2-2.json')), src:'السراج في بيان غريب القرآن'},
 '3':null,'4':null,
 '5':{word:'', text:src('muyassar-2-5.json').trim(), src:'التفسير الميسر'},
};
const MARK={'1':'۝١','2':'۝٢','3':'۝٣','4':'۝٤','5':'۝٥'};

// ---- التايملاين ----
const INTRO=3, GAP=0.5, OUTRO=4;
let t0=INTRO;const seg=[];
for(const a of '12345'){seg.push({a,start:t0,dur:tm[a].dur});t0+=tm[a].dur+(a==='5'?0:GAP);}
const TOTAL=t0+OUTRO;
fs.writeFileSync(path.join(out,'..','timeline.json'),JSON.stringify({seg,TOTAL,INTRO,OUTRO,GAP}));

// ---- الرسم (شخصيات عصوية من غير ملامح، كتاب منوّر من غير كتابة، مفيش حروف) ----
const C={forest:'#0B2B22',emd:'#0F4D3A',em:'#1F7A5A',leaf:'#4FA77F',mint:'#A8D5BA',paper:'#F3EEDC',gold:'#D9B45A'};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2, lerp=(a,b,k)=>a+(b-a)*k;
function fig(x,y,s,o={}){ // pose: walk|stand|bow|joy|give
  const ph=o.ph||0,p=o.pose||'walk',col=o.col||C.mint;const a=p==='walk'?Math.sin(ph)*14:0;
  let body,arms,legs;
  if(p==='bow'){body=`<line x1="0" y1="-60" x2="-48" y2="-62"/>`;arms=`<line x1="-40" y1="-62" x2="-40" y2="-30"/>`;legs=`<line x1="0" y1="-60" x2="0" y2="0"/>`;
    return `<g transform="translate(${x},${y}) scale(${s})" stroke="${col}" stroke-width="7" stroke-linecap="round" fill="none"><circle cx="-66" cy="-64" r="17" fill="${col}" stroke="none"/>${body}${arms}${legs}</g>`;}
  const al=p==='joy'?`<line x1="0" y1="-85" x2="-34" y2="-128"/><line x1="0" y1="-85" x2="34" y2="-128"/>`
         :p==='give'?`<line x1="0" y1="-85" x2="${-18}" y2="-58"/><line x1="0" y1="-85" x2="44" y2="-80"/>`
         :p==='stand'?`<line x1="0" y1="-85" x2="-12" y2="-50"/><line x1="0" y1="-85" x2="12" y2="-50"/>`
         :`<line x1="0" y1="-85" x2="${-16-a/2}" y2="-58"/><line x1="0" y1="-85" x2="${16+a/2}" y2="-60"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})" stroke="${col}" stroke-width="7" stroke-linecap="round" fill="none">
<circle cx="0" cy="-118" r="17" fill="${col}" stroke="none"/><line x1="0" y1="-98" x2="0" y2="-45"/>${al}
<line x1="0" y1="-45" x2="${-a}" y2="0"/><line x1="0" y1="-45" x2="${a}" y2="0"/></g>`;}
const book=(x,y,s,glow=1)=>`<g transform="translate(${x},${y}) scale(${s})"><circle r="190" fill="url(#glow)" opacity="${glow}"/>
<path d="M-110 20 L0 40 L110 20 L110 -70 L0 -50 L-110 -70Z" fill="${C.paper}"/><path d="M0 -50 L0 40" stroke="${C.gold}" stroke-width="5"/>
<path d="M-110 20 L0 40 L110 20" stroke="${C.gold}" stroke-width="6" fill="none"/></g>`;
const DEFS=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.forest}"/><stop offset="1" stop-color="${C.emd}"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${C.paper}" stop-opacity=".95"/><stop offset=".35" stop-color="${C.gold}" stop-opacity=".45"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
<linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.gold}" stop-opacity="0"/><stop offset=".6" stop-color="${C.paper}" stop-opacity=".9"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></linearGradient>
<filter id="blur"><feGaussianBlur stdDeviation="22"/></filter><filter id="soft"><feGaussianBlur stdDeviation="4"/></filter></defs>`;
const svg=b=>`<svg viewBox="0 0 960 820">${DEFS}<rect width="960" height="820" fill="url(#sky)"/>${b}</svg>`;
const rnd=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);};

const SCN={
 // ١: نقط نور متفرقة بتتجمع في سطور صفحة منوّرة (من غير حروف)
 '1':(p)=>{const k=ease(cl((p-.15)/.7));let d='';
   for(let i=0;i<90;i++){const row=i%9,col=Math.floor(i/9);const tx=300+col*36,ty=250+row*40;
     const sx=60+rnd(i,1)*840,sy=60+rnd(i,2)*700+Math.sin(p*6+i)*12;
     d+=`<circle cx="${lerp(sx,tx,k)}" cy="${lerp(sy,ty,k)}" r="${lerp(4+rnd(i,3)*4,5,k)}" fill="${C.gold}" opacity="${.5+.5*rnd(i,4)}"/>`;}
   return svg(`<rect x="250" y="200" width="460" height="400" rx="20" fill="${C.paper}" opacity="${.12*k}"/>
   <circle cx="480" cy="400" r="${300*k}" fill="url(#glow)" opacity="${.5*k}"/>${d}`);},
 // ٢: كتاب منوّر فوق تل، الضباب بيتبدد، والشخصيات ماشية ناحية النور
 '2':(p,t)=>{const fog=1-ease(cl(p*1.3));const w=p*90;
   return svg(`<circle cx="480" cy="300" r="${300+20*Math.sin(t*2)}" fill="url(#glow)"/>
   <g opacity="${.75*fog}">${[[120,240],[830,190],[200,470],[780,430],[90,380],[660,300]].map(([x,y],i)=>`<ellipse cx="${x+(x<480?-1:1)*p*140}" cy="${y}" rx="${130-i*8}" ry="44" fill="#9aa9a2" opacity=".4" filter="url(#blur)"/>`).join('')}</g>
   <path d="M0 560 Q480 330 960 560 L960 820 L0 820Z" fill="${C.em}"/><path d="M0 650 Q480 520 960 650 L960 820 L0 820Z" fill="${C.emd}"/>
   ${book(480,330,1)}
   ${[[170,770,.95,0],[290,750,.85,1.4],[690,760,.9,2.6],[800,780,1,.7]].map(([x,y,s,ph])=>fig(x+(x<480?w:-w),y,s,{ph:ph+t*7})).join('')}`);},
 // ٣: (أ) ماشي بثقة ناحية أفق مستور (ب) صف صلاة والشمس بتتحرك (ج) إيد بتدي نور لإيد
 '3':(p,t)=>{if(p<.36){const q=p/.36;return svg(`<rect x="0" y="0" width="960" height="560" fill="${C.forest}"/>
     ${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${i*120}" y="120" width="120" height="440" fill="${i%2?C.emd:'#0d3a2d'}" opacity=".9"/>`).join('')}
     <rect x="0" y="520" width="960" height="60" fill="url(#hz)" opacity=".5"/>
     <path d="M0 580 L960 580 L960 820 L0 820Z" fill="${C.em}"/>${fig(lerp(180,560,q),700,1.1,{ph:t*7})}`);}
   if(p<.68){const q=(p-.36)/.32;const sx=lerp(120,840,q),sy=200-Math.sin(q*Math.PI)*90;const bow=Math.floor(q*3)%2===1;
     return svg(`<circle cx="${sx}" cy="${sy}" r="60" fill="${C.gold}"/><circle cx="${sx}" cy="${sy}" r="140" fill="url(#glow)" opacity=".6"/>
     <path d="M0 600 L960 600 L960 820 L0 820Z" fill="${C.em}"/><line x1="120" y1="702" x2="840" y2="702" stroke="${C.leaf}" stroke-width="4"/>
     ${[220,360,500,640,780].map(x=>fig(x,700,1,{pose:bow?'bow':'stand'})).join('')}`);}
   const q=ease(cl((p-.68)/.28));const cx=lerp(420,560,q);
   return svg(`<path d="M0 620 L960 620 L960 820 L0 820Z" fill="${C.em}"/>
     ${fig(360,720,1.3,{pose:'give'})}${fig(640,720,1.3,{pose:'stand'})}
     <circle cx="${cx}" cy="${lerp(612,620,q)}" r="22" fill="${C.gold}"/><circle cx="${cx}" cy="616" r="80" fill="url(#glow)" opacity=".8"/>`);},
 // ٤: كتب منوّرة جاية من بعيد لقريب، وبعدين طريق لأفق منوّر والشخصية بتبص بثبات
 '4':(p,t)=>{if(p<.5){const q=p/.5;let b='';for(let i=0;i<4;i++){const k=cl(q*4-i*.8,0,1);if(k<=0)continue;b+=`<g opacity="${k}">${book(180+i*200,380-i*20,.45+i*.12,.7)}</g>`;}
     return svg(`<path d="M0 640 L960 640 L960 820 L0 820Z" fill="${C.emd}"/>${b}`);}
   const q=ease((p-.5)/.5);return svg(`<rect x="0" y="0" width="960" height="430" fill="${C.forest}"/>
     <ellipse cx="480" cy="420" rx="${400+100*q}" ry="${90+40*q}" fill="url(#glow)" opacity="${.5+.4*q}"/>
     <path d="M0 430 L960 430 L960 820 L0 820Z" fill="${C.em}"/><path d="M440 430 L520 430 L760 820 L200 820Z" fill="${C.leaf}" opacity=".55"/>
     <path d="M476 430 L484 430 L500 820 L460 820Z" fill="${C.paper}" opacity=".5"/>${fig(480,780,1.2,{pose:'stand'})}`);},
 // ٥: الشخصيات ماشية على طريق ونور ماشي فوقها، لحد أرض خضرا منوّرة ودراعاتها مفرودة
 '5':(p,t)=>{const q=ease(cl(p/.7)),j=p>.72;const land=cl((p-.55)/.2);
   return svg(`<circle cx="${lerp(200,620,q)}" cy="170" r="200" fill="url(#glow)"/>
     <path d="M0 600 Q480 520 960 600 L960 820 L0 820Z" fill="${C.em}"/>
     <path d="M560 560 Q760 520 960 540 L960 820 L560 820Z" fill="${C.leaf}" opacity="${.3+.6*land}"/>
     <ellipse cx="760" cy="560" rx="260" ry="70" fill="url(#glow)" opacity="${.6*land}"/>
     ${[0,1,2,3].map(i=>fig(lerp(120+i*80,560+i*95,q),720-(j?0:0),.95,{pose:j?'joy':'walk',ph:t*7+i})).join('')}`);},
};

(async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 await pg.goto('file://'+path.join(R,'ep01.html'));await pg.evaluate(()=>document.fonts.ready);
 const N=Math.round(TOTAL*FPS);const verified={};let fail=null;
 const stills=STILLS?seg.map(s=>s.start+s.dur*.6):null;
 const frames=STILLS?stills.map(t=>Math.round(t*FPS)):[...Array(N).keys()];
 for(const f of frames){const t=f/FPS;let st;
  if(t<INTRO){const k=t/INTRO;st={ayahText:'',ayahOpacity:0,sceneSVG:SCN['1'](0.05*k,t),outro:false};}
  else if(t>=TOTAL-OUTRO){const k=cl((t-(TOTAL-OUTRO))/0.6);st={ayahText:'',ayahOpacity:0,sceneSVG:SCN['5'](1,t),outro:true,outroOpacity:k};}
  else{let s=seg.find((s,i)=>t>=s.start&&(i===4||t<seg[i+1].start));const lt=t-s.start,p=cl(lt/s.dur);
   const sts=tm[s.a].starts;let act=-1;for(let i=0;i<sts.length;i++)if(lt>=sts[i])act=i;
   if(lt>=s.dur-0.15)act=sts.length;const m=MEAN[s.a];
   st={ayahText:ay[s.a],ayahMark:MARK[s.a],active:act,ayahOpacity:cl(lt/0.35)*cl((s.dur+GAP-lt)/0.3+0.0001),
       meanWord:m?m.word:'',meanText:m?m.text:'',meanSrc:m?m.src:'',sceneSVG:SCN[s.a](p,t),outro:false};
   if(!verified[s.a]){await pg.evaluate(x=>setState(x),st);const rb=await pg.evaluate(()=>readBack());
     if(rb.ayah!==ay[s.a])fail=`آية ${s.a}: النص المعروض مختلف عن ayat.json`;
     if(m&&rb.mean!==m.text)fail=`آية ${s.a}: المعنى المعروض مختلف عن المصدر`;
     if(fail)break;verified[s.a]=true;}}
  await pg.evaluate(x=>setState(x),st);
  await pg.screenshot({path:path.join(out,STILLS?`still-${String(f).padStart(5,'0')}.png`:`f${String(f).padStart(5,'0')}.jpg`),type:STILLS?'png':'jpeg',quality:STILLS?undefined:95});
  if(f%150===0)console.log('frame',f,'/',N);}
 await b.close();
 if(fail){console.error('STOP:',fail);process.exit(2);}
 console.log('VERIFY OK: كل الآيات والمعاني المعروضة مطابقة حرف بحرف',Object.keys(verified).join(','));
})();
