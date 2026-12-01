// تدبُّر ح1 — ريندر الفريمات. الاستخدام: node render.js <frames_dir> [fps] [--stills] [--final]
// الموشن مربوط بتوقيت الكلمات (timing.json): كل حركة بتبدأ مع الكلمة اللي بتعبّر عنها.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const R=__dirname, EP=path.join(R,'..');
const ay=JSON.parse(fs.readFileSync(path.join(R,'ayat.json'),'utf8'));
const tm=JSON.parse(fs.readFileSync(path.join(R,'timing.json'),'utf8'));
const src=n=>JSON.parse(fs.readFileSync(path.join(EP,'sources',n),'utf8')).data;
const out=process.argv[2], FPS=+(process.argv[3]||30), STILLS=process.argv.includes('--stills'), FINAL=process.argv.includes('--final');
fs.mkdirSync(out,{recursive:true});

// ---- النصوص اللي على الشاشة: منقولة حرفيًا من ملفات المصدر ----
const afterGloss=s=>{const m=s.match(/^﴿[^﴾]*﴾:\s*([\s\S]*)$/);if(!m)throw Error('siraaj format');return m[1].trim();};
const PENDING=FINAL?'':' · قيد المراجعة';
const MEAN={
 '1':{word:ay['1'].split(' ')[0], text:afterGloss(src('siraaj-ghareeb-2-1.json')), src:'السراج في بيان غريب القرآن'+PENDING},
 '2':{word:ay['2'].split(' ').slice(-1)[0], text:afterGloss(src('siraaj-ghareeb-2-2.json')), src:'السراج في بيان غريب القرآن'+PENDING},
 'b':null,'3':null,'4':null,
 '5':{word:'', text:src('muyassar-2-5.json').trim(), src:'التفسير الميسر'+PENDING},
};
// في النهائي: سطور التفسير بتتشال لحد ما تتوقّع من المراجع (أو --with-mean بعد التوقيع)
if(FINAL&&!process.argv.includes('--with-mean'))for(const k in MEAN)MEAN[k]=null;
const MARK={'b':'','1':'۝١','2':'۝٢','3':'۝٣','4':'۝٤','5':'۝٥'};
const CTA='تابِعنا وشارِكها.. لعلّها تكون صدقةً جاريةً لك';

// ---- التايملاين ----
const INTRO=3, GAP=0.5, OUTRO=4.5, XF=0.6;
let t0=INTRO;const seg=[];
const ORDER=['b','1','2','3','4','5'];const TXT=a=>a==='b'?ay.basmala:ay[a];const LAST=ORDER.length-1;
for(const a of ORDER){seg.push({a,start:t0,dur:tm[a].dur});t0+=tm[a].dur+(a==='5'?0:GAP);}
const TOTAL=t0+OUTRO;
fs.writeFileSync(path.join(out,'..','timeline.json'),JSON.stringify({seg,TOTAL,INTRO,OUTRO,GAP}));

// ---- أدوات الحركة ----
const C={forest:'#0B2B22',emd:'#0F4D3A',em:'#1F7A5A',leaf:'#4FA77F',mint:'#A8D5BA',paper:'#F3EEDC',gold:'#D9B45A'};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,k)=>a+(b-a)*k;
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;           // easeInOutCubic
const out3=x=>1-Math.pow(1-x,3);                            // easeOutCubic
const back=x=>{const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);}; // overshoot
const W=(a,i)=>tm[a].starts[i];                             // بداية الكلمة i
const K=(lt,at,d=1,e=out3)=>e(cl((lt-at)/d));               // تقدّم حركة بتبدأ عند at
const rnd=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);};

// شخصية عصوية من غير ملامح. pose: walk|stand|bow|sujud|joy|give|recv
function fig(x,y,s,o={}){const ph=o.ph||0,p=o.pose||'stand',col=o.col||C.mint,op=o.op??1;const a=p==='walk'?Math.sin(ph)*16:0;const by=p==='walk'?-Math.abs(Math.cos(ph))*4:0;
  const g=(inner,head)=>`<g transform="translate(${x},${y+by}) scale(${s})" opacity="${op}" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">${head}${inner}</g>`;
  if(p==='bow')return g(`<line x1="0" y1="-62" x2="-50" y2="-64"/><line x1="-38" y1="-63" x2="-36" y2="-30"/><line x1="0" y1="-62" x2="0" y2="0"/>`,`<circle cx="-68" cy="-66" r="17" fill="${col}" stroke="none"/>`);
  if(p==='sujud')return g(`<polyline points="-48,-18 0,-40 22,-8 22,0"/><line x1="-30" y1="-26" x2="-46" y2="-2"/>`,`<circle cx="-62" cy="-12" r="16" fill="${col}" stroke="none"/>`);
  const arms={joy:`<line x1="0" y1="-85" x2="-36" y2="-130"/><line x1="0" y1="-85" x2="36" y2="-130"/>`,
   give:`<line x1="0" y1="-85" x2="-14" y2="-52"/><line x1="0" y1="-85" x2="46" y2="-78"/>`,
   recv:`<line x1="0" y1="-85" x2="14" y2="-52"/><line x1="0" y1="-85" x2="-46" y2="-74"/>`,
   stand:`<line x1="0" y1="-85" x2="-12" y2="-50"/><line x1="0" y1="-85" x2="12" y2="-50"/>`,
   walk:`<line x1="0" y1="-85" x2="${-16-a/2}" y2="-56"/><line x1="0" y1="-85" x2="${16+a/2}" y2="-58"/>`}[p];
  return g(`<line x1="0" y1="-98" x2="0" y2="-45"/>${arms}<line x1="0" y1="-45" x2="${-a}" y2="0"/><line x1="0" y1="-45" x2="${a}" y2="0"/>`,`<circle cx="0" cy="-118" r="17" fill="${col}" stroke="none"/>`);}
// كتاب منوّر مقفول من غير أي كتابة
const book=(x,y,s,glow=1,open=1)=>`<g transform="translate(${x},${y}) scale(${s})"><circle r="200" fill="url(#glow)" opacity="${glow}"/>
<path d="M-${110*open} 20 L0 40 L${110*open} 20 L${110*open} -70 L0 -50 L-${110*open} -70Z" fill="${C.paper}"/><path d="M0 -50 L0 40" stroke="${C.gold}" stroke-width="5"/>
<path d="M-${110*open} 20 L0 40 L${110*open} 20" stroke="${C.gold}" stroke-width="6" fill="none"/></g>`;
const rays=(x,y,n,len,rot,op)=>{let r='';for(let i=0;i<n;i++){const a=rot+i*2*Math.PI/n,w=.06;r+=`<path d="M${x} ${y} L${x+Math.cos(a-w)*len} ${y+Math.sin(a-w)*len} L${x+Math.cos(a+w)*len} ${y+Math.sin(a+w)*len}Z" fill="${C.paper}"/>`;}return `<g opacity="${op}" filter="url(#soft)">${r}</g>`;};
const dust=(t,n,op=1)=>{let d='';for(let i=0;i<n;i++){const x=(rnd(i,1)*960+t*(8+rnd(i,2)*14))%960,y=(rnd(i,3)*820-t*(6+rnd(i,4)*10)%820+820)%820;
  d+=`<circle cx="${x}" cy="${y}" r="${1.5+rnd(i,5)*2.5}" fill="${C.paper}" opacity="${op*(.15+.35*(.5+.5*Math.sin(t*2+i)))}"/>`;}return d;};
const DEFS=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.forest}"/><stop offset="1" stop-color="${C.emd}"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${C.paper}" stop-opacity=".95"/><stop offset=".35" stop-color="${C.gold}" stop-opacity=".45"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.paper}" stop-opacity=".85"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></linearGradient>
<linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.gold}" stop-opacity="0"/><stop offset=".6" stop-color="${C.paper}" stop-opacity=".9"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></linearGradient>
<filter id="blur"><feGaussianBlur stdDeviation="22"/></filter><filter id="soft"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
// كاميرا: زووم وحركة بطيئة على كل مشهد
const svg=(b,cam={})=>{const s=cam.s||1,x=cam.x||0,y=cam.y||0;return `<svg viewBox="0 0 960 820">${DEFS}<rect width="960" height="820" fill="url(#sky)"/>
<g transform="translate(${480+x},${410+y}) scale(${s}) translate(-480,-410)">${b}</g></svg>`;};

const SCN={
 // البسملة: النقط لسه متبعترة وهادية، وبتستنى «الٓمٓ» عشان تتجمع
 'b':(lt,t)=>SCN['1'](lt-tm.b.dur-GAP,t),
 // ١ «الٓمٓ»: نقط نور متبعترة بتتجمع صف ورا صف في سطور صفحة، والصفحة تنوّر (رمز إن القرآن من نفس الحروف)
 '1':(lt,t)=>{const s0=W('1',0);let d='';
   for(let i=0;i<108;i++){const row=i%9,col=Math.floor(i/9);const k=io(cl((lt-s0-.4-row*.32)/1.6));
     const tx=280+col*36+(row%2)*8,ty=230+row*42;const sx=40+rnd(i,1)*880+Math.sin(t*.7+i)*30,sy=40+rnd(i,2)*740+Math.cos(t*.6+i)*26;
     d+=`<circle cx="${lerp(sx,tx,k)}" cy="${lerp(sy,ty,k)}" r="${lerp(3+rnd(i,3)*4,4.5,k)}" fill="${k>.98?C.paper:C.gold}" opacity="${.35+.65*Math.max(k,rnd(i,4))}"/>`;}
   const pg=K(lt,s0+4,1.4);
   return svg(`${dust(t,40,.6)}<circle cx="480" cy="400" r="${80+280*pg}" fill="url(#glow)" opacity="${.25+.6*pg}"/>
   <rect x="250" y="190" width="460" height="420" rx="22" fill="${C.paper}" opacity="${.14*pg}" stroke="${C.gold}" stroke-opacity="${.5*pg}" stroke-width="3"/>${d}
   ${rays(480,400,12,520*pg,t*.15,.18*pg)}`,{s:1+.08*cl(lt/6.5)});},
 // ٢: «ذَٰلِكَ ٱلۡكِتَٰبُ» الكتاب بيطلع من ورا التل بأشعة / «لَا رَيۡبَ» موجة نور بتزق الضباب / «هُدࣰى لِّلۡمُتَّقِينَ» طريق نور ينزل والناس تمشي فيه
 '2':(lt,t)=>{const rise=K(lt,W('2',1)-.3,1.6,back),wave=K(lt,W('2',3)-.1,1.6),path=K(lt,W('2',5),1.4,io),walk=cl((lt-W('2',6))/2.7);
   const fog=[[120,240],[830,190],[200,470],[780,430],[90,380],[660,300],[330,200],[560,470]].map(([x,y],i)=>{const dx=(x-480)/Math.abs(x-480||1);
     return `<ellipse cx="${x+dx*wave*420+Math.sin(t*.5+i)*14}" cy="${y}" rx="${140-i*6}" ry="48" fill="#9aa9a2" opacity="${.42*(1-wave)}" filter="url(#blur)"/>`;}).join('');
   const by=lerp(520,320,rise);
   return svg(`${rays(480,by,14,700*rise,t*.12,.22*rise)}<circle cx="480" cy="${by}" r="${(260+30*Math.sin(t*2))*rise}" fill="url(#glow)"/>
   <circle cx="480" cy="${by}" r="${40+wave*700}" fill="none" stroke="${C.paper}" stroke-width="${10*(1-wave)}" opacity="${wave>0&&wave<1?.6*(1-wave):0}"/>
   ${fog}<path d="M0 560 Q480 330 960 560 L960 820 L0 820Z" fill="${C.em}"/>${book(480,by,1,rise,lerp(.2,1,rise))}
   <path d="M480 400 Q${480-60*path} ${600} ${480} ${lerp(400,820,path)} " stroke="${C.paper}" stroke-width="${26*path}" opacity=".35" fill="none" filter="url(#soft)"/>
   <path d="M0 650 Q480 520 960 650 L960 820 L0 820Z" fill="${C.emd}"/>
   ${[[110,780,.95,0],[240,760,.85,1.4],[720,770,.9,2.6],[850,790,1,.7]].map(([x,y,s,ph])=>{const tx=x+(480-x)*.55*walk;return fig(tx,y-20*walk,s,{pose:walk>0?'walk':'stand',ph:ph+t*7,op:.4+.6*path});}).join('')}
   ${dust(t,30,.5)}`,{s:1+.1*io(cl(lt/9.4)),y:-20*io(cl(lt/9.4))});},
 // ٣: (أ) «يُؤۡمِنُونَ بِٱلۡغَيۡبِ» بيمشي بثقة ناحية ستارة ونور خفي وراها / (ب) «وَيُقِيمُونَ ٱلصَّلَوٰةَ» صف قيام ← ركوع ← سجود والشمس ماشية / (ج) «يُنفِقُونَ» نور بيتنقل من إيد لإيد وبيزيد
 '3':(lt,t)=>{const bA=W('3',3)-.2,bB=W('3',5)+.4;
   if(lt<bA){const q=cl(lt/bA);const leak=.5+.5*Math.sin(t*3);
     return svg(`<rect x="0" y="80" width="960" height="500" fill="${C.forest}"/>
     ${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${i*120} 80 Q${i*120+60+Math.sin(t*1.2+i)*14} 330 ${i*120} 580 L${i*120+120} 580 Q${i*120+60+Math.sin(t*1.2+i+1)*14} 330 ${i*120+120} 80Z" fill="${i%2?C.emd:'#0d3a2d'}"/>`).join('')}
     ${[1,3,5,7].map(i=>`<rect x="${i*120-4}" y="80" width="8" height="500" fill="url(#beam)" opacity="${.25+.35*leak*K(lt,W('3',2),1)}"/>`).join('')}
     <rect x="0" y="540" width="960" height="60" fill="url(#hz)" opacity="${.3+.4*K(lt,W('3',2),1)}"/>
     <path d="M0 580 L960 580 L960 820 L0 820Z" fill="${C.em}"/>${fig(lerp(140,520,io(q)),720,1.15,{pose:'walk',ph:t*6})}${dust(t,25,.5)}`,{s:1+.06*q});}
   if(lt<bB){const q=(lt-bA)/(bB-bA);const sx=lerp(120,840,q),sy=210-Math.sin(q*Math.PI)*100;
     const P=['stand','bow','stand','sujud'],ph=q*4,pi=Math.min(3,Math.floor(ph)),f=ph-pi;const fade=cl((f-.82)/.18);
     const row=(pose,op)=>[200,340,480,620,760].map((x,i)=>fig(x,700,1,{pose,op})).join('');
     return svg(`<circle cx="${sx}" cy="${sy}" r="56" fill="${C.gold}"/><circle cx="${sx}" cy="${sy}" r="170" fill="url(#glow)" opacity=".6"/>
     <path d="M0 600 L960 600 L960 820 L0 820Z" fill="${C.em}"/><line x1="110" y1="702" x2="${lerp(110,850,out3(cl(q*3)))}" y2="702" stroke="${C.leaf}" stroke-width="4"/>
     ${row(P[pi],1-fade)}${pi<3?row(P[pi+1],fade):''}`,{s:1.04-.04*q});}
   const q=lt-bB;const pass=K(lt,W('3',7)-.2,1.3,io);const cx=lerp(408,560,pass);const bloom=K(lt,W('3',7)+1.1,1.4);
   let sp='';for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r=bloom*(60+rnd(i,1)*120);sp+=`<circle cx="${560+Math.cos(a)*r}" cy="${600+Math.sin(a)*r*.7-bloom*40}" r="${3+rnd(i,2)*3}" fill="${C.gold}" opacity="${(1-bloom)*.9+.1}"/>`;}
   return svg(`<path d="M0 640 L960 640 L960 820 L0 820Z" fill="${C.em}"/>
     ${fig(340,740,1.35,{pose:'give'})}${fig(640,740,1.35,{pose:'recv'})}
     <circle cx="${cx}" cy="${612-Math.sin(pass*Math.PI)*40}" r="${20+bloom*10}" fill="${C.gold}"/><circle cx="${cx}" cy="${612-Math.sin(pass*Math.PI)*40}" r="${90+bloom*120}" fill="url(#glow)" opacity=".85"/>${sp}${dust(t,30,.5)}`,{s:1+.08*cl(q/4)});},
 // ٤: «أُنزِلَ إِلَيۡكَ» عمود نور بينزل على كتاب قريب / «وَمَآ أُنزِلَ مِن قَبۡلِكَ» أعمدة بتنزل على كتب أبعد / «وَبِٱلۡأٓخِرَةِ» الكاميرا تطير لقدّام على طريق لأفق منوّر / «يُوقِنُونَ» الشخصية ثابتة والنور يملا الأفق
 '4':(lt,t)=>{const road=W('4',9)-.3;
   if(lt<road){const b1=K(lt,W('4',3)-.2,.9),b2=K(lt,W('4',6)-.2,.9),b3=K(lt,W('4',8),.9);
     const beam=(x,k,s)=>`<rect x="${x-34*s}" y="0" width="${68*s}" height="${lerp(0,430,k)}" fill="url(#beam)" opacity="${.8*k}"/>`;
     const books=[[700,420,.9,b1],[420,360,.6,b2],[230,330,.45,b3],[110,310,.35,b3]];
     return svg(`${books.map(([x,y,s,k])=>beam(x,k,s)).join('')}<path d="M0 600 L960 600 L960 820 L0 820Z" fill="${C.emd}"/>
     ${books.map(([x,y,s,k])=>`<g opacity="${k}" transform="translate(0,${(1-k)*-60})">${book(x,y,s,.8*k)}</g>`).join('')}${dust(t,30,.6)}`,{s:1+.05*cl(lt/road),x:-30*cl(lt/road)});}
   const q=lt-road,sp=t*240;const hz=K(lt,W('4',11)-.2,2.2,io);
   let dash='';for(let i=0;i<8;i++){const z=((i*120+sp)%960)/960,y=430+390*z*z,w=4+30*z*z;dash+=`<rect x="${480-w/2}" y="${y}" width="${w}" height="${10+50*z*z}" fill="${C.paper}" opacity="${.6*z}"/>`;}
   const walk=hz<.05;
   return svg(`<rect x="0" y="0" width="960" height="430" fill="${C.forest}"/>${rays(480,430,18,900*(.4+.6*hz),t*.08,.15+.25*hz)}
     <ellipse cx="480" cy="430" rx="${380+220*hz}" ry="${90+90*hz}" fill="url(#glow)" opacity="${.5+.5*hz}"/>
     <path d="M0 430 L960 430 L960 820 L0 820Z" fill="${C.em}"/><path d="M450 430 L510 430 L790 820 L170 820Z" fill="${C.leaf}" opacity=".55"/>${dash}
     ${fig(480,780,1.25,{pose:walk?'walk':'stand',ph:t*7})}`,{s:1+.05*hz});},
 // ٥: «أُوْلَٰٓئِكَ عَلَىٰ هُدࣰى مِّن رَّبِّهِمۡ» الناس ماشية ونور ماشي فوقهم يرشدهم / «هُمُ ٱلۡمُفۡلِحُونَ» يوصلوا أرض خضرا، زرع بيطلع، ودراعاتهم مفرودة وانفجار نور
 '5':(lt,t)=>{const go=cl((lt-W('5',0))/(W('5',6)+1.6-W('5',0)));const arrive=K(lt,W('5',7)-.2,.8,back),grow=K(lt,W('5',7),1.6);
   const gx=lerp(180,700,io(go));let plants='';
   for(let i=0;i<18;i++){const x=560+rnd(i,1)*400,h=grow*(30+rnd(i,2)*50);plants+=`<path d="M${x} 600 q${-8} ${-h/2} 0 ${-h}" stroke="${C.mint}" stroke-width="4" fill="none" opacity=".9"/><ellipse cx="${x+6}" cy="${600-h}" rx="${8*grow}" ry="${4*grow}" fill="${C.mint}"/>`;}
   let burst='';for(let i=0;i<30;i++){const a=i/30*Math.PI*2,r=arrive*(80+rnd(i,3)*260);burst+=`<circle cx="${760+Math.cos(a)*r}" cy="${430+Math.sin(a)*r*.6}" r="${2+rnd(i,4)*4}" fill="${C.paper}" opacity="${.9*(1-K(lt,W('5',7)+.6,1.6))}"/>`;}
   return svg(`<circle cx="${gx}" cy="170" r="${210+40*arrive}" fill="url(#glow)"/>${rays(gx,170,10,360,t*.2,.18)}
     <rect x="${gx-50}" y="170" width="100" height="520" fill="url(#beam)" opacity="${.25*(1-arrive)}"/>
     <path d="M0 620 Q480 540 960 620 L960 820 L0 820Z" fill="${C.em}"/>
     <ellipse cx="800" cy="690" rx="460" ry="170" fill="${C.leaf}" opacity="${.2+.6*grow}" filter="url(#blur)"/>${plants}
     <ellipse cx="760" cy="580" rx="${300*(.4+.6*grow)}" ry="80" fill="url(#glow)" opacity="${.7*grow}"/>${burst}
     ${[0,1,2,3].map(i=>{const x=lerp(90+i*80,600+i*90,io(go)),j=arrive>.02;return fig(x,730-(j?Math.abs(Math.sin(t*5+i))*18*cl(arrive):0),.95,{pose:j?'joy':'walk',ph:t*7+i});}).join('')}${dust(t,30,.5)}`,
     {s:1+.06*io(go),x:-40*io(go)});},
};

function sceneAt(t){ // ترجع طبقات المشهد مع كروس فيد بين الآيات
  if(t<INTRO){const k=out3(cl(t/1.2));return [{svg:SCN['1'](-INTRO+t,t),o:k}];}
  for(let i=0;i<=LAST;i++){const s=seg[i],lt=t-s.start,end=s.start+s.dur;
    if(i<LAST&&t>=end&&t<seg[i+1].start+XF){const k=io(cl((t-end)/(seg[i+1].start+XF-end)));
      return [{svg:SCN[s.a](lt,t),o:1},{svg:SCN[seg[i+1].a](t-seg[i+1].start,t),o:k}];}
    if(t>=s.start&&(i===LAST||t<end))return [{svg:SCN[s.a](lt,t),o:1}];}
  return [{svg:SCN['5'](t-seg[LAST].start,t),o:1}];}

(async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 await pg.goto('file://'+path.join(R,'ep01.html'));await pg.evaluate(()=>document.fonts.ready);
 if(FINAL)await pg.evaluate(()=>document.getElementById('draft').remove());
 const N=Math.round(TOTAL*FPS);const verified={};let fail=null;
 const pick=process.argv.find(x=>x.startsWith('--at='));
 const frames=pick?pick.slice(5).split(',').map(x=>Math.round(+x*FPS)):STILLS?seg.map(s=>Math.round((s.start+s.dur*.6)*FPS)):[...Array(N).keys()];
 for(const f of frames){const t=f/FPS;let st;
  if(t>=TOTAL-OUTRO){const lo=t-(TOTAL-OUTRO);const words=CTA.split(' ');
   st={ayahText:'',ayahOpacity:0,layers:sceneAt(t),outro:true,outroOpacity:out3(cl(lo/.7)),logoScale:lerp(.6,1,back(cl((lo-.3)/.8))),logoOp:cl((lo-.3)/.4),
       cta:CTA,ctaK:words.map((w,i)=>out3(cl((lo-1.1-i*.18)/.5)))};}
  else{let s=seg.find((s,i)=>t>=s.start&&(i===LAST||t<seg[i+1].start));
   if(!s){st={ayahText:'',ayahOpacity:0,layers:sceneAt(t),outro:false};}
   else{const lt=t-s.start;const sts=tm[s.a].starts;let act=-1;for(let i=0;i<sts.length;i++)if(lt>=sts[i])act=i;
   if(lt>=s.dur-0.15)act=sts.length;const m=MEAN[s.a];
   st={ayahText:TXT(s.a),ayahMark:MARK[s.a],active:act,ayahOpacity:cl(lt/0.35)*cl((s.dur+GAP-lt)/0.3+0.0001),
       meanWord:m?m.word:'',meanText:m?m.text:'',meanSrc:m?m.src:'',layers:sceneAt(t),outro:false};
   if(!verified[s.a]){await pg.evaluate(x=>setState(x),st);const rb=await pg.evaluate(()=>readBack());
     if(rb.ayah!==TXT(s.a))fail=`آية ${s.a}: النص المعروض مختلف عن ayat.json`;
     if(m&&rb.mean!==m.text)fail=`آية ${s.a}: المعنى المعروض مختلف عن المصدر`;
     if(fail)break;verified[s.a]=true;}}}
  await pg.evaluate(x=>setState(x),st);
  await pg.screenshot({path:path.join(out,(STILLS||pick)?`still-${String(f).padStart(5,'0')}.png`:`f${String(f).padStart(5,'0')}.jpg`),type:(STILLS||pick)?'png':'jpeg',quality:(STILLS||pick)?undefined:95});
  if(f%150===0)console.log('frame',f,'/',N);}
 await b.close();
 if(fail){console.error('STOP:',fail);process.exit(2);}
 console.log('VERIFY OK: كل الآيات والمعاني المعروضة مطابقة حرف بحرف',Object.keys(verified).join(','));
})();
