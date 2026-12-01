// تدبُّر ح3 — سورة الفاتحة (١–٧) — ريندر الفريمات.
// الاستخدام: node render.js <frames_dir> [fps] [--stills | --at=t1,t2] [--final]
// كل حركة مربوطة ببداية كلمتها في timing.json (بعد ما اتظبط ترقيم الكلمات على كلمات المصحف).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const R=__dirname, EP=path.join(R,'..');
const ay=JSON.parse(fs.readFileSync(path.join(R,'ayat.json'),'utf8'));
const raw=JSON.parse(fs.readFileSync(path.join(R,'timing.json'),'utf8'));
const src=n=>JSON.parse(fs.readFileSync(path.join(EP,'sources',n),'utf8')).data;
const out=process.argv[2], FPS=+(process.argv[3]||30), STILLS=process.argv.includes('--stills'), FINAL=process.argv.includes('--final');
fs.mkdirSync(out,{recursive:true});

// ---- توقيت الكلمات على ترقيم المصحف ----
// ٧: Whisper قسم «أنعمت» (بنشيل «عمت»)، ودمج «ولا الضالين» في كلمة (بنحط لـ«الضالين» بداية بعد «ولا» بنص ثانية).
const DROP={'7':[3]};const INS={'7':[[8,.55]]};
const tm={};
for(let n=1;n<=7;n++){const a=String(n);const d=DROP[a]||[];let st=raw[a].starts.filter((_,i)=>!d.includes(i));
  for(const [k,off] of INS[a]||[])st.splice(k,0,+(st[k-1]+off).toFixed(2));
  const c=ay[a].split(' ').length;if(st.length!==c)throw Error(`آية ${a}: ${st.length} توقيت قصاد ${c} كلمة`);tm[a]={dur:raw[a].dur,starts:st};}
tm.i={dur:7.192,starts:[0.46,2.66,3.46,3.46,4.9]};   // أعوذ بالله من الشيطان الرجيم (Whisper)
const W=(a,i)=>tm[a].starts[i];

// ---- المعنى على الشاشة: السراج بالحرف (ومعاه معنى «أعوذ» و«الرجيم» للاستعاذة)، والآية ٣ الميسر كامل بالحرف ----
// معنى واحد لكل آية قصيرة عشان يلحق يتقري، واتنين بس لما الآية تشيل.
const PENDING=FINAL?'':' · قيد المراجعة';
const SJ=a=>src(`siraaj-ghareeb-1-${a}.json`).split('\n').map(l=>{const m=l.match(/^﴿([^﴾]*)﴾:\s*(.*)$/);if(!m)throw Error('siraaj format '+a);return {word:m[1],text:m[2].trim(),src:'السراج في بيان غريب القرآن'};});
const s1=SJ(1);
const MEAN={
 'i':[{...s1[0],at:.3},{...s1[1],at:4.75}],
 '1':[{...s1[2],at:0}],
 '2':[{...SJ(2)[0],at:.6}],
 '3':[{word:'',text:src('muyassar-1-3.json').trim(),src:'التفسير الميسر',at:0}],
 '4':[{...SJ(4)[0],at:.4}],
 '5':[{...SJ(5)[0],at:.5},{...SJ(5)[1],at:W('5',2)-.15}],
 '6':[{...SJ(6)[0],at:.4}],
 '7':[{...SJ(7)[0],at:W('7',5)-.15},{...SJ(7)[1],at:W('7',7)-.15}],
};
const meanAt=(a,lt)=>{const L=MEAN[a];if(!L)return null;let m=null;for(const x of L)if(lt>=x.at)m=x;return m;};
const ISTI='أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ';
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const MARK={'i':''};for(let n=1;n<=7;n++)MARK[n]='۝'+AR(n);
const CTA='تابِعنا | وشارِكها.. لعلّها تكون صدقةً جاريةً لك';
const HDR_S='سُورَةُ الفَاتِحَة', HDR='الآيات ١ – ٧';

// ---- التايملاين ----
const INTRO=0.8, GAP=0.6, OUTRO=4.5, XF=0.7;
const ORDER=['i','1','2','3','4','5','6','7'];const LAST=ORDER.length-1;
let t0=INTRO;const seg=[];for(const a of ORDER){seg.push({a,start:t0,dur:tm[a].dur});t0+=tm[a].dur+(a===ORDER[LAST]?0:GAP);}
const TOTAL=t0+OUTRO;
fs.writeFileSync(path.join(out,'..','timeline.json'),JSON.stringify({seg,TOTAL}));

// ---- أدوات ----
const C={forest:'#0B2B22',emd:'#0F4D3A',em:'#1F7A5A',leaf:'#4FA77F',mint:'#A8D5BA',paper:'#F3EEDC',gold:'#D9B45A',
  goldMan:'#F0C75E',blueMan:'#8EC9E8',soil:'#5E4A33',soilD:'#4A3926',trunk:'#8A5F38',trunkD:'#6B4528',frond:'#3E9E68',frondD:'#2C7A4F',
  grapeG:'#A9D36E',grapeP:'#6A3C82',date:'#D9822B',river:'#4FA9D6',riverL:'#BFE6F5',wheat:'#D8C46A',stone:'#9AA39C'};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,k)=>a+(b-a)*k;
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, out3=x=>1-Math.pow(1-x,3);
const back=x=>{const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const K=(lt,at,d=1,e=out3)=>e(cl((lt-at)/d));
const rnd=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,k)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('');};

// ---- الشخصيات: عصوية من غير ملامح ----
// pose: stand|walk|proud|point|talk|humble|wave|lookup ، dir: 1 يمين / -1 شمال ، puff: نفخة الصدر
function fig(x,y,s,o={}){const col=o.col||C.mint,op=o.op??1,p=o.pose||'stand',ph=o.ph||0,dir=o.dir||1,puff=o.puff||0;
  const a=p==='walk'?Math.sin(ph)*18:0, by=p==='walk'?-Math.abs(Math.cos(ph))*4:0;
  const lean=(p==='proud'?-6:p==='humble'?5:p==='startle'?-12:p==='kneel'?7:p==='dig'?28:p==='push'?22:0)-puff*6, hy=p==='lookup'?-4:0, hx=p==='lookup'?-4:0, ky=p==='kneel'?0:0;
  const sh=-86, nk=-100;
  const arms={stand:`M0 ${sh} L-13 -50 M0 ${sh} L13 -50`,
    walk:`M0 ${sh} L${-16-a/2} -56 M0 ${sh} L${16+a/2} -58`,
    proud:`M0 ${sh} L-30 -66 L-12 -50 M0 ${sh} L30 -66 L12 -50`,
    point:`M0 ${sh} L-12 -50 M0 ${sh} L58 -96`,
    talk:`M0 ${sh} L-12 -50 M0 ${sh} L34 -70 L48 -88`,
    humble:`M0 ${sh} L-10 -58 L6 -56 M0 ${sh} L10 -58 L-6 -56`,
    wave:`M0 ${sh} L-12 -50 M0 ${sh} L44 -84 L70 -70`,
    lookup:`M0 ${sh} L-14 -50 M0 ${sh} L14 -50`,
    oneup:`M0 ${sh} L-12 -50 M0 ${sh} L22 -112 L22 -150`,
    startle:`M0 ${sh} L-34 -104 M0 ${sh} L34 -104`,
    regret:`M0 ${sh} L-26 -66 L${-10-8*(o.flip||0)} -72 M0 ${sh} L26 -66 L${10+8*(o.flip||0)} -72`,
    kneel:`M0 ${sh} L-10 -50 M0 ${sh} L14 -48`,
    dig:`M0 ${sh} L30 -40 M0 ${sh} L40 -46`,
    dua:`M0 ${sh} L-26 -66 L-30 -104 M0 ${sh} L26 -66 L30 -104`,
    joy:`M0 ${sh} L-36 -130 M0 ${sh} L36 -130`,
    push:`M0 ${sh} L40 -80 L58 -84 M0 ${sh} L36 -70 L56 -72`}[p];
  return `<g transform="translate(${x},${y+by}) scale(${s*dir*(1+puff*.12)},${s*(1+puff*.12)}) translate(0,${ky})" opacity="${op}">
   <ellipse cx="0" cy="2" rx="30" ry="7" fill="#000" opacity=".22"/>
   <g transform="rotate(${lean} 0 -45)" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M0 ${nk} L0 -45"/><path d="${arms}"/><path d="${p==='kneel'?'M0 -45 L18 -6 L-22 -3 M0 -45 L10 -4 L-30 -2':'M0 -45 L'+(-a-6)+' 0 M0 -45 L'+(a+6)+' 0'}"/>
    ${p==='regret'?`<ellipse cx="${-10-8*(o.flip||0)}" cy="-74" rx="5" ry="${1.5+3*Math.abs(o.flip||0)}" fill="${col}"/><ellipse cx="${10+8*(o.flip||0)}" cy="-74" rx="5" ry="${1.5+3*Math.abs(o.flip||0)}" fill="${col}"/>`:''}
    <circle cx="${hx}" cy="${-121+hy}" r="${18+puff*2}" fill="${col}" stroke="none"/>
   </g></g>`;}

// ---- عناصر الحديقة ----
// نخلة: k نمو الجذع، f فتح السعف، dates ظهور البلح
function palm(x,y,s,h,t,k,f,dates=0,i=0){if(k<=0)return '';const H=h*k,bend=18*Math.sin(i*1.7);const sw=Math.sin(t*1.3+i)*4*f;
  const tx=x+bend*k,ty=y-H;let rings='';for(let j=1;j<H/14;j++){const q=j*14/H;const rx=x+bend*k*q*q;rings+=`<path d="M${rx-7} ${y-j*14} q7 4 14 0" stroke="${C.trunkD}" stroke-width="2.5" fill="none"/>`;}
  let fr='';const N=9;for(let j=0;j<N;j++){const ang=-170+j*(160/(N-1))+sw;const L=(70+rnd(i,j)*22)*f;const r=ang*Math.PI/180;
    const ex=tx+Math.cos(r)*L,ey=ty+Math.sin(r)*L*.55+L*.38;const mx=tx+Math.cos(r)*L*.5,my=ty+Math.sin(r)*L*.5-12*f;
    const nx=-Math.sin(r)*9*f,ny=Math.cos(r)*9*f;
    fr+=`<path d="M${tx} ${ty} Q${mx+nx} ${my+ny} ${ex} ${ey} Q${mx-nx} ${my-ny} ${tx} ${ty}Z" fill="${j%2?C.frond:C.frondD}"/>`;
    fr+=`<path d="M${tx} ${ty} Q${mx} ${my} ${ex} ${ey}" stroke="#1f5c3a" stroke-width="1.6" fill="none"/>`;}
  let dt='';if(dates>0)for(let j=0;j<10;j++){const dx=-14+rnd(i+9,j)*28,dy=6+rnd(i+3,j)*20;dt+=`<ellipse cx="${tx+dx}" cy="${ty+dy}" rx="${4.2*dates}" ry="${5.6*dates}" fill="${mix(C.grapeG,C.date,dates)}"/>`;}
  return `<g transform="translate(${x},${y}) scale(${s}) translate(${-x},${-y})">
   <path d="M${x-9} ${y} Q${x+bend*k*.4-6} ${y-H*.5} ${tx-5} ${ty} L${tx+5} ${ty} Q${x+bend*k*.4+6} ${y-H*.5} ${x+9} ${y}Z" fill="${C.trunk}"/>${rings}${dt}${fr}</g>`;}
// عنقود عنب
function bunch(x,y,s,ripe,k){if(k<=0)return '';const c=mix(C.grapeG,C.grapeP,ripe);let g='';const rows=[4,3,3,2,1];let yy=0;
  rows.forEach((n,r)=>{for(let j=0;j<n;j++){const gx=(j-(n-1)/2)*7.5;g+=`<circle cx="${gx}" cy="${yy}" r="4.4" fill="${c}"/><circle cx="${gx-1.4}" cy="${yy-1.4}" r="1.3" fill="#fff" opacity="${.35+.2*ripe}"/>`;}yy+=6.5;});
  return `<g transform="translate(${x},${y-(1-k)*18}) scale(${s*k})" opacity="${k}"><path d="M0 -8 L0 0" stroke="${C.trunkD}" stroke-width="2"/>${g}</g>`;}
// صف عريش عنب: k نمو الكرمة، gk العناقيد، ripe الاستواء
function vineRow(x0,x1,y,s,t,k,gk,ripe,seed){if(k<=0)return '';const xe=lerp(x0,x1,k);let posts='',lv='',bn='';
  const hgt=46*s;for(let x=x0;x<=x1+1;x+=(x1-x0)/4)if(x<=xe+1)posts+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-hgt}" stroke="${C.trunkD}" stroke-width="${4*s}"/>`;
  let d=`M${x0} ${y-hgt}`;for(let x=x0;x<=xe;x+=12)d+=` L${x} ${y-hgt+Math.sin(x*.09+seed)*4*s}`;
  for(let x=x0+8,j=0;x<=xe;x+=14*s,j++){const sw=Math.sin(t*1.6+j)*1.5;lv+=`<ellipse cx="${x}" cy="${y-hgt-4*s+Math.sin(x*.3+seed)*5*s+sw}" rx="${10*s}" ry="${7*s}" fill="${j%3?C.leaf:'#3b8c62'}" transform="rotate(${(rnd(j,seed)*60-30)} ${x} ${y-hgt})"/>`;}
  for(let x=x0+22,j=0;x<=xe-10;x+=36*s,j++)bn+=bunch(x+rnd(j,seed+1)*8,y-hgt+8*s,s*.95,ripe,cl(gk*1.6-j*.08));
  return `<g><path d="${d}" stroke="#4d6b2f" stroke-width="${3*s}" fill="none"/>${posts}${lv}${bn}</g>`;}
// سنبلة زرع
function stalk(x,y,h,t,i,ripe){const sw=Math.sin(t*1.8+i*.7)*5;return `<path d="M${x} ${y} Q${x+sw*.4} ${y-h*.5} ${x+sw} ${y-h}" stroke="#6FBF6A" stroke-width="2.6" fill="none"/>
 <ellipse cx="${x+sw}" cy="${y-h-6}" rx="3.2" ry="8" fill="${mix('#8FD27A',C.wheat,ripe)}" transform="rotate(${sw*2} ${x+sw} ${y-h-6})"/>`;}
// خط النهر: نقطة المنتصف وعرضه عند كل y (منظور)
// جنة صغيرة للمؤمن (رجاء، مش تصوير لغيب)
function blueGarden(x,y,k,t){return `<g opacity="${k}"><ellipse cx="${x}" cy="${y}" rx="${120*k}" ry="${40*k}" fill="url(#glow)" opacity=".7"/><ellipse cx="${x}" cy="${y}" rx="${105*k}" ry="${32*k}" fill="${C.soil}"/>
  ${palm(x-70,y-6,.45,150,t,k,k,k,61)}${palm(x+70,y-6,.45,150,t,k,k,k,62)}${vineRow(x-60,x+60,y+12,.7,t,k,k,1,9)}</g>`;}
const HZ=330;const rx=y=>480+34*Math.sin((y-HZ)/70);const rw=y=>6+(y-HZ)*.16;

// ---- العالم: أرض الحكاية في أي لحظة ----
// st: hz, plots, palms, palmF, grapes, gbunch, ripe, crops, crack, river, dark, t
function world(st){const t=st.t;let g='';
  // سما وأفق
  g+=`<rect width="960" height="820" fill="url(#sky)"/>`;
  g+=`<circle cx="760" cy="140" r="${120}" fill="url(#sun)" opacity="${.85*st.hz}"/>`;
  g+=`<path d="M0 ${HZ} Q200 ${HZ-38} 380 ${HZ-10} Q560 ${HZ-46} 760 ${HZ-16} Q880 ${HZ-30} 960 ${HZ-8} L960 ${HZ} Z" fill="#164536" opacity="${st.hz}"/>`;
  g+=`<rect x="0" y="${HZ}" width="960" height="${820-HZ}" fill="url(#ground)" opacity="${st.hz}"/>`;
  g+=`<line x1="${480-480*st.hz}" y1="${HZ}" x2="${480+480*st.hz}" y2="${HZ}" stroke="${C.gold}" stroke-width="3" opacity="${.9*(1-cl((st.plots-.3)/.5))}"/>`;
  // قطعتين الأرض (الجنتين)
  const P=st.plots;if(P>0){for(const cx of [255,705]){g+=`<ellipse cx="${cx}" cy="545" rx="${210*P}" ry="${92*P}" fill="${C.soilD}"/><ellipse cx="${cx}" cy="540" rx="${200*P}" ry="${84*P}" fill="${C.soil}"/>
     <ellipse cx="${cx}" cy="536" rx="${186*P}" ry="${74*P}" fill="#3f7d4e" opacity="${.7*cl(P*1.4-.3)}"/>`;}}
  // نخل الخلفية
  const back=[[70,420],[150,400],[235,392],[320,396],[620,396],[705,392],[790,400],[875,420]];
  const D=st.destroy||0,B=st.barren||0;const fall=(x,y,i,inner)=>D?`<g transform="rotate(${D*(70+rnd(i,4)*20)*(rnd(i,6)>.5?1:-1)} ${x} ${y})" opacity="${1-.75*B}">${inner}</g>`:inner;
  back.forEach(([x,y],i)=>{g+=fall(x,y,i,palm(x,y,.62,170,t,cl(st.palms*1.5-i*.06),cl(st.palmF*1.4-i*.05)*(1-.6*D),st.dates*(1-D),i));});
  // زرع ونهر في النص
  if(st.crops>0){for(let i=0;i<46;i++){const yy=HZ+40+rnd(i,7)*420,side=i%2?1:-1;const xx=rx(yy)+side*(rw(yy)/2+8+rnd(i,8)*26);
     const h=(14+(yy-HZ)*.07)*cl(st.crops*1.6-rnd(i,9)*.6)*(1-D);if(h>1)g+=stalk(xx,yy,h,t,i,st.ripe);}}
  if(st.crack>0&&st.river<1){let d=`M${rx(HZ+10)} ${HZ+10}`;const ye=HZ+10+480*st.crack;for(let y=HZ+10;y<=ye;y+=16)d+=` L${rx(y)+(y/16%2?6:-6)} ${y}`;
     g+=`<path d="${d}" stroke="#2a1d10" stroke-width="${5}" fill="none" stroke-linejoin="bevel" opacity="${1-st.river}"/>`;}
  const dr=1-(st.drain||0);if(st.drain){let d=`M${rx(HZ+10)} ${HZ+10}`;for(let y=HZ+10;y<=810;y+=16)d+=` L${rx(y)+(y/16%2?7:-7)} ${y}`;g+=`<path d="${d}" stroke="#2a1d10" stroke-width="${2+5*st.drain}" fill="none" stroke-linejoin="bevel"/>`;}
  if(st.river>0&&dr>.02){const ye=HZ+12+(820-HZ)*st.river;let L='',Rr='';for(let y=HZ+12;y<=ye;y+=6){L+=`${rx(y)-rw(y)*dr/2},${y} `;Rr=`${rx(y)+rw(y)*dr/2},${y} `+Rr;}
     g+=`<polygon points="${L}${Rr}" fill="${C.river}"/>`;
     for(let i=0;i<22;i++){const y=HZ+14+((i*37+t*60)%(820-HZ));if(y>ye)continue;const w=rw(y)*.35;g+=`<line x1="${rx(y)-w/2+Math.sin(i)*w*.3}" y1="${y}" x2="${rx(y)+w/2+Math.sin(i)*w*.3}" y2="${y}" stroke="${C.riverL}" stroke-width="${1.5+(y-HZ)*.006}" opacity=".7"/>`;}}
  // عرايش العنب في الجنتين
  const rows=[[520,.8],[560,.95],[600,1.1]];
  for(const cx of [255,705])rows.forEach(([y,s],r)=>{const sk=D*(r%2?32:-28);g+=`<g transform="translate(0,${D*18}) translate(${cx},${y}) skewX(${sk}) scale(1,${1-.55*D}) translate(${-cx},${-y})" opacity="${1-.8*B}">`+vineRow(cx-150*s+10,cx+150*s-10,y,s,t,cl(st.grapes*1.5-r*.2),cl(st.gbunch*1.4-r*.15)*(1-D),st.ripe,r*3+(cx>400?7:0))+'</g>';});
  if(B)for(const cx of [255,705])g+=`<ellipse cx="${cx}" cy="540" rx="205" ry="88" fill="#8d877c" opacity="${B}"/><ellipse cx="${cx-30}" cy="520" rx="120" ry="22" fill="#fff" opacity="${.22*B}"/><ellipse cx="${cx+60}" cy="560" rx="70" ry="10" fill="#fff" opacity="${.15*B}"/>`;
  // نخل حوالين (الجوانب والقدام)
  const ring=[[40,520],[30,640],[925,520],[935,640],[470,438],[120,720],[840,720]];
  ring.forEach(([x,y],i)=>{g+=fall(x,y,i+20,palm(x,y,.8+(y-500)/600,180,t,cl(st.palms*1.5-.3-i*.05),cl(st.palmF*1.4-.25-i*.04)*(1-.6*D),st.dates*(1-D),i+20));});
  if(st.bg)g+=blueGarden(st.bgx||800,st.bgy||700,st.bg,t);
  if(st.dark)g+=`<rect width="960" height="820" fill="#06140f" opacity="${st.dark}"/>`;
  return g;}

const DEFS=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E3A2D"/><stop offset=".7" stop-color="#1E5A45"/><stop offset="1" stop-color="#3C7A5C"/></linearGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F7A55"/><stop offset="1" stop-color="#174D37"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="${C.paper}" stop-opacity=".95"/><stop offset=".3" stop-color="${C.gold}" stop-opacity=".55"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${C.paper}" stop-opacity=".95"/><stop offset=".35" stop-color="${C.gold}" stop-opacity=".45"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
<radialGradient id="spot"><stop offset="0" stop-color="${C.goldMan}" stop-opacity=".55"/><stop offset="1" stop-color="${C.goldMan}" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.paper}" stop-opacity=".8"/><stop offset="1" stop-color="${C.paper}" stop-opacity="0"/></linearGradient>
<filter id="blur"><feGaussianBlur stdDeviation="18"/></filter><filter id="soft"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
const svg=(b,cam={},over='')=>{const s=Math.max(1,cam.s||1),x=cl(cam.cx??480,480/s,960-480/s),y=cl(cam.cy??410,410/s,820-410/s);const sat=cam.sat??1,sep=cam.sepia||0;
  const f=(sat<1||sep)?`<filter id="cm"><feColorMatrix type="saturate" values="${sat}"/>${sep?`<feComponentTransfer><feFuncR type="linear" slope="${1+.25*sep}"/><feFuncB type="linear" slope="${1-.35*sep}"/></feComponentTransfer>`:''}</filter>`:'';
  return `<svg viewBox="0 0 960 820">${DEFS}${f}<g ${f?'filter="url(#cm)"':''}><g transform="translate(480,410) scale(${s}) translate(${-x},${-y})">${b}</g></g><g transform="translate(480,410) scale(${s}) translate(${-x},${-y})">${cam.front||''}</g>${over}</svg>`;};
const FULL={hz:1,plots:1,palms:1,palmF:1,grapes:1,gbunch:1,ripe:1,dates:1,crops:1,crack:1,river:1};
const dust=(t,n,op=1)=>{let d='';for(let i=0;i<n;i++){const x=(rnd(i,1)*960+t*(6+rnd(i,2)*10))%960,y=(rnd(i,3)*820-t*(5+rnd(i,4)*8)%820+820)%820;
  d+=`<circle cx="${x}" cy="${y}" r="${1.4+rnd(i,5)*2.2}" fill="${C.paper}" opacity="${op*(.12+.3*(.5+.5*Math.sin(t*2+i)))}"/>`;}return d;};
// كيس مال وصندوق
const sack=(x,y,s)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-26 0 Q-34 -30 -12 -44 L-8 -52 L8 -52 L12 -44 Q34 -30 26 0Z" fill="#B8894A"/><path d="M-10 -46 L10 -46" stroke="#6b4a22" stroke-width="4"/><circle cx="0" cy="-20" r="8" fill="${C.gold}"/></g>`;
const chest=(x,y,s)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-32" y="-34" width="64" height="34" rx="4" fill="#7A4E2A"/><path d="M-32 -34 Q0 -56 32 -34Z" fill="#8E5C33"/><rect x="-32" y="-30" width="64" height="5" fill="${C.gold}"/><rect x="-5" y="-30" width="10" height="12" fill="${C.gold}"/></g>`;
const coins=(x,y,n,s=1)=>{let c='';for(let i=0;i<n;i++)c+=`<ellipse cx="${x}" cy="${y-i*7*s}" rx="${22*s}" ry="${6*s}" fill="${i%2?'#E6C365':'#C9A447'}" stroke="#8d7330" stroke-width="1"/>`;return c;};

// ---- أدوات رسم الفاتحة ----
const ME='#F3EEDC', GREY='#9AA59F';
const stars=(t,n,op=1,y1=420)=>{let s='';for(let i=0;i<n;i++){const x=rnd(i,11)*960,y=rnd(i,12)*y1;s+=`<circle cx="${x}" cy="${y}" r="${.8+rnd(i,13)*2}" fill="${C.paper}" opacity="${op*(.3+.7*(.5+.5*Math.sin(t*2.2+i*1.7)))}"/>`;}return s;};
const rays=(x,y,n,len,rot,op)=>{let r='';for(let i=0;i<n;i++){const a=rot+i*2*Math.PI/n,w=.05;r+=`<path d="M${x} ${y} L${x+Math.cos(a-w)*len} ${y+Math.sin(a-w)*len} L${x+Math.cos(a+w)*len} ${y+Math.sin(a+w)*len}Z" fill="${C.paper}"/>`;}return `<g opacity="${op}" filter="url(#soft)">${r}</g>`;};
// مصحف مفتوح منوّر من غير أي كتابة
const book=(x,y,s,glow=1,open=1)=>`<g transform="translate(${x},${y}) scale(${s})"><circle r="200" fill="url(#glow)" opacity="${glow}"/>
<path d="M-${110*open} 20 L0 40 L${110*open} 20 L${110*open} -70 L0 -50 L-${110*open} -70Z" fill="${C.paper}"/><path d="M0 -50 L0 40" stroke="${C.gold}" stroke-width="5"/>
<path d="M-${110*open} 20 L0 40 L${110*open} 20" stroke="${C.gold}" stroke-width="6" fill="none"/>
${[0,1,2,3].map(i=>`<path d="M${-95*open} ${-50+i*16} L${-14*open} ${-36+i*16} M${14*open} ${-36+i*16} L${95*open} ${-50+i*16}" stroke="${C.gold}" stroke-width="2" opacity=".35"/>`).join('')}</g>`;
// دخان أسود (رمز الوسوسة، من غير أي ملامح)
const smoke=(x,y,s,t,i,op)=>op<=0?'':`<g transform="translate(${x},${y}) scale(${s})" opacity="${op}" filter="url(#soft)">${[0,1,2,3].map(j=>`<ellipse cx="${Math.sin(t*2+i+j)*14+j*10-15}" cy="${Math.cos(t*1.7+i*2+j)*10-j*6}" rx="${34-j*5}" ry="${22-j*3}" fill="${j%2?'#2a2036':'#3b2e4a'}"/>`).join('')}</g>`;
const tree=(x,y,s,k=1,col='#3f9a63')=>k<=0?'':`<g transform="translate(${x},${y}) scale(${s*k})"><rect x="-6" y="-60" width="12" height="60" fill="${C.trunk}"/><circle cx="0" cy="-78" r="34" fill="${col}"/><circle cx="-22" cy="-62" r="22" fill="${col}"/><circle cx="22" cy="-62" r="22" fill="${col}"/></g>`;
const bird=(x,y,s,t,col='#E8E2CF')=>{const f=Math.sin(t*9+x)*10;return `<path d="M${x-14*s} ${y+f*s*.4} Q${x-6*s} ${y-6*s} ${x} ${y} Q${x+6*s} ${y-6*s} ${x+14*s} ${y+f*s*.4}" stroke="${col}" stroke-width="${3*s}" fill="none" stroke-linecap="round"/>`;};
const fish=(x,y,s,t,col='#F0B65A')=>`<g transform="translate(${x+Math.sin(t+x)*12},${y+Math.cos(t*1.3+x)*4}) scale(${s})"><ellipse rx="16" ry="8" fill="${col}"/><path d="M14 0 L26 -8 L26 8Z" fill="${col}"/><circle cx="-8" cy="-2" r="1.8" fill="#123"/></g>`;
const animal=(x,y,s,t,col='#E6DDC8',graze=0)=>{const h=graze?Math.sin(t*2+x)*4+12:0;return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="-30" rx="30" ry="16" fill="${col}"/>
 ${[-18,-8,8,18].map(l=>`<line x1="${l}" y1="-20" x2="${l}" y2="0" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`).join('')}<ellipse cx="34" cy="${-40+h}" rx="11" ry="8" fill="${col}"/><path d="M26 -36 L34 ${-40+h}" stroke="${col}" stroke-width="9"/></g>`;};
// عش فيه صغار والأم بتأكّلهم
const nest=(x,y,s,t,k=1)=>{const b=Math.max(0,Math.sin(t*4))*8;return `<g transform="translate(${x},${y}) scale(${s})" opacity="${k}"><path d="M-30 0 Q0 22 30 0Z" fill="#8a6234"/>
 ${[-14,0,14].map((cx,i)=>`<circle cx="${cx}" cy="${-4-Math.abs(Math.sin(t*6+i))*3}" r="6" fill="#F2D47E"/><path d="M${cx-2} ${-12-Math.abs(Math.sin(t*6+i))*3} L${cx} ${-18} L${cx+2} ${-12}" fill="#E8913A"/>`).join('')}
 <g transform="translate(30,${-26+b}) rotate(${-20+b*2})"><ellipse rx="16" ry="10" fill="#7FB2D8"/><circle cx="-14" cy="-6" r="7" fill="#7FB2D8"/><path d="M-20 -6 L-30 -2 L-20 -2Z" fill="#E8913A"/></g></g>`;};
// ميزان
const scale=(x,y,s,tilt,k)=>k<=0?'':`<g transform="translate(${x},${y}) scale(${s*k})" opacity="${k}"><circle r="160" fill="url(#glow)" opacity=".5"/><rect x="-4" y="-10" width="8" height="150" fill="${C.gold}"/><path d="M-40 140 L40 140 L20 125 L-20 125Z" fill="${C.gold}"/>
 <g transform="rotate(${tilt})"><rect x="-130" y="-14" width="260" height="8" rx="4" fill="${C.gold}"/><circle r="12" fill="${C.paper}"/>
 ${[-120,120].map(px=>`<g transform="translate(${px},-10) rotate(${-tilt})"><line x1="0" y1="0" x2="-26" y2="60" stroke="${C.gold}" stroke-width="2"/><line x1="0" y1="0" x2="26" y2="60" stroke="${C.gold}" stroke-width="2"/><path d="M-34 60 Q0 82 34 60Z" fill="${C.gold}"/></g>`).join('')}</g></g>`;
// صلاة (من ح1): bow / sujud
function prayer(x,y,s,p,col,op=1){const g=(inner,head)=>`<g transform="translate(${x},${y}) scale(${s})" opacity="${op}" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">${head}${inner}</g>`;
  if(p==='bow')return g(`<line x1="0" y1="-62" x2="-50" y2="-64"/><line x1="-38" y1="-63" x2="-36" y2="-30"/><line x1="0" y1="-62" x2="0" y2="0"/>`,`<circle cx="-68" cy="-66" r="17" fill="${col}" stroke="none"/>`);
  if(p==='sujud')return g(`<polyline points="-48,-18 0,-40 22,-8 22,0"/><line x1="-30" y1="-26" x2="-46" y2="-2"/>`,`<circle cx="-62" cy="-12" r="16" fill="${col}" stroke="none"/>`);
  return fig(x,y,s,{col,op,pose:p==='dua'?'dua':'stand'});}
const prayRow=(q,xs,y,s,col)=>{const P=['stand','bow','stand','sujud'],ph=cl(q,0,.999)*4,pi=Math.floor(ph),f=ph-pi;const fade=cl((f-.75)/.25);
  return xs.map(x=>prayer(x,y,s,P[pi],col,1-fade)+(pi<3?prayer(x,y,s,P[pi+1],col,fade):'')).join('');};
const fog=(t,pts,op)=>pts.map(([x,y,r],i)=>`<ellipse cx="${x+Math.sin(t*.5+i)*16}" cy="${y}" rx="${r}" ry="${r*.38}" fill="#9aa9a2" opacity="${op}" filter="url(#blur)"/>`).join('');
const BG=(top,bot)=>`<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="960" height="820" fill="url(#bg)"/>`;

const SCN={
 // الاستعاذة: دخان أسود بيقرّب من شخص / «أعوذ» بيرفع إيده يدعي / «بالله» نور من فوق وقبة نور حواليه / «الشيطان الرجيم» الدخان يرتد ويتطرد بعيد
 'i':(lt,t)=>{const x=480,y=660,dua=lt>=W('i',0)-.1,dome=K(lt,W('i',1)-.1,1,back),push=K(lt,W('i',2),2.2,io),far=K(lt,W('i',4)-.1,1.8);
   let sm='';for(let i=0;i<7;i++){const a=-Math.PI*.95+i*(Math.PI*.9/6);const r0=lerp(560,175+(1-dome)*10,io(cl(lt/3.2)));const r=r0+push*(260+far*400);
     sm+=smoke(x+Math.cos(a)*r*1.2,y-80+Math.sin(a)*r*.9,1.3,t,i,(.95-.8*far)*cl(lt/.6));}
   const beam=`<rect x="${x-90}" y="0" width="180" height="${y-60}" fill="url(#beam)" opacity="${.55*dome}"/>`;
   const dm=dome>0?`<ellipse cx="${x}" cy="${y-80}" rx="${150*dome}" ry="${170*dome}" fill="url(#glow)" opacity=".45"/><ellipse cx="${x}" cy="${y-80}" rx="${150*dome}" ry="${170*dome}" fill="none" stroke="${C.paper}" stroke-width="3" opacity="${.5+.3*Math.sin(t*5)}"/>`:'';
   return svg(BG('#050d0a','#10291f')+stars(t,60,.7)+`<path d="M0 ${y} Q480 ${y-40} 960 ${y} L960 820 L0 820Z" fill="#0f2a1f"/>`+beam+dm+sm+fig(x,y,1.35,{col:ME,pose:dua?'dua':'stand'}),{s:lerp(1.15,1,io(cl(lt/7)))});},
 // ١ «بسم الله»: مصحف بيتفتح وينوّر / «الرحمن»: موجة رحمة بتغطي كل المخلوقات / «الرحيم»: النور بيحضن المؤمن
 '1':(lt,t)=>{const op=K(lt,0,1.2,back),wave=cl((lt-W('1',2)+.1)/1.8),hug=K(lt,W('1',3)-.1,1.2);const R_=wave*1000;const bx=480,by=380;
   const items=[[120,640,'tree'],[230,700,'animal'],[360,660,'bird'],[620,650,'tree'],[760,700,'animal'],[870,640,'tree'],[190,560,'bird'],[700,560,'bird'],[540,700,'animal'],[420,560,'tree']];
   let cr='';items.forEach(([ix,iy,k],i)=>{const d=Math.hypot(ix-bx,iy-by);const on=cl((R_-d)/120);const c=mix('#3c5248','#E8E2CF',on);
     cr+=`<g opacity="${.35+.65*on}">`+(k==='tree'?tree(ix,iy,.9,1,mix('#2d4a3a','#4FB07A',on)):k==='animal'?animal(ix,iy,.9,t,c,1):k==='bird'?bird(ix,iy-80,1.4,t,c):fish(ix,iy,1.2,t))+`</g>`;});
   const ring=wave>0&&wave<1?`<circle cx="${bx}" cy="${by}" r="${R_}" fill="none" stroke="${C.gold}" stroke-width="${18*(1-wave)}" opacity="${.6*(1-wave)}" filter="url(#soft)"/>`:'';
   const mx=480,my=760;const hg=hug>0?`<circle cx="${mx}" cy="${my-70}" r="${120*hug}" fill="url(#glow)" opacity=".8"/><ellipse cx="${mx}" cy="${my-70}" rx="${90*hug}" ry="${110*hug}" fill="none" stroke="${C.gold}" stroke-width="5" opacity="${.8*hug}"/>`:'';
   return svg(BG('#0b2219','#1b4a36')+stars(t,30,.4)+`<rect x="0" y="${560}" width="960" height="260" fill="#173f2d"/>`+`<circle cx="${bx}" cy="${by}" r="${R_}" fill="${C.gold}" opacity="${.06*wave}"/>`+ring+cr+rays(bx,by,14,520*op,t*.1,.2*op)+book(bx,by,1.2,op,lerp(.15,1,op))+hg+fig(mx,my,1.1,{col:ME,pose:hug>.2?'lookup':'stand'}),{s:1.05});},
 // ٢ «الحمد لله»: إيدين مرفوعة شكر وشرارات طالعة لفوق / «رب العالمين»: الكاميرا تبعد: مطر يسقي، أم بتأكّل صغارها، سمك، حيوانات، ناس، ونجوم وكواكب
 '2':(lt,t)=>{const zoom=K(lt,W('2',2)-.3,2.2,io),far=K(lt,W('2',3),2,io),sp=K(lt,W('2',1)-.2,1.6);const fx=480,fy=650;
   let sparks='';for(let i=0;i<16;i++){const q=((t*.5+rnd(i,1))%1);sparks+=`<circle cx="${fx+(rnd(i,2)-.5)*80+Math.sin(t*3+i)*8}" cy="${fy-140-q*360*sp}" r="${2+rnd(i,3)*3}" fill="${C.gold}" opacity="${sp*(1-q)}"/>`;}
   const rainL=(()=>{let r='';for(let i=0;i<26;i++){const x=90+rnd(i,4)*170,y=200+((rnd(i,5)*200+t*260)%220);r+=`<line x1="${x}" y1="${y}" x2="${x-4}" y2="${y+14}" stroke="#bfe6f5" stroke-width="2.5" opacity=".8"/>`;}return r;})();
   const cloud=`<g fill="#d7e6e0" opacity=".9"><ellipse cx="170" cy="190" rx="90" ry="34"/><ellipse cx="120" cy="175" rx="50" ry="30"/><ellipse cx="215" cy="172" rx="56" ry="32"/></g>`;
   const planet=`<path d="M-200 900 Q480 380 1160 900Z" fill="#2c7a52"/><path d="M560 640 Q760 560 1160 640 L1160 900 L560 900Z" fill="#2f7fb0"/>`;
   const sea=[0,1,2,3].map(i=>fish(650+i*70,700+(i%2)*40,1.1,t+i)).join('');
   const land=`${tree(150,560,1.1)}${tree(250,575,.9)}${rainL}${cloud}${tree(380,530,1.2)}${nest(410,436,1.1,t)}${animal(240,640,.9,t,'#E6DDC8',1)}${animal(320,660,.8,t,'#C9B48E',1)}
     ${fig(520,620,.6,{col:'#C9D6CF'})}${fig(550,626,.5,{col:'#C9D6CF'})}${bird(300,300,1.4,t)}${bird(360,270,1.2,t+1)}${bird(600,250,1.3,t+2)}`;
   const sky=`${stars(t,110,.3+.7*far,520)}<circle cx="820" cy="120" r="34" fill="#E9E1C7"/><circle cx="834" cy="112" r="30" fill="#0c2a20"/>
     <g transform="translate(140,90)"><circle r="22" fill="#D9A25A"/><ellipse rx="40" ry="9" fill="none" stroke="#E8C98A" stroke-width="3" transform="rotate(-18)"/></g>
     <g transform="translate(560,90) rotate(${t*8})" opacity="${far}">${[...Array(60)].map((_,i)=>{const a=i*.35,r=4+i*1.4;return `<circle cx="${Math.cos(a)*r}" cy="${Math.sin(a)*r*.5}" r="1.6" fill="${C.paper}" opacity="${.9-i/70}"/>`;}).join('')}</g>`;
   return svg(BG('#06150f','#123828')+sky+planet+sea+land+sparks+fig(fx,fy,1.0,{col:ME,pose:'joy'}),{s:lerp(2.6,1.0,zoom),cx:lerp(fx,480,zoom),cy:lerp(fy-120,410,zoom)});},
 // ٣ «الرحمن»: أرض ناشفة مشققة ومطر نور بيحييها لكل المخلوقات / «الرحيم»: ساجد والنور بيحضنه
 '3':(lt,t)=>{const rn=K(lt,W('3',0),1.8),gr=K(lt,W('3',0)+.4,1.6,io),zoom=K(lt,W('3',1)-.2,1.4,io),hug=K(lt,W('3',1),1.2);
   const ground=mix('#7a5a36','#2f8a57',gr);let cracks='';for(let i=0;i<14;i++){const x=rnd(i,1)*960,y=470+rnd(i,2)*330;cracks+=`<path d="M${x} ${y} l${20} ${8} l${12} ${-10} l${18} ${6}" stroke="#4a3520" stroke-width="3" fill="none" opacity="${1-gr}"/>`;}
   let drops='';for(let i=0;i<70;i++){const x=rnd(i,4)*960,y=((rnd(i,5)*820+t*420)%860)-40;drops+=`<circle cx="${x}" cy="${y}" r="${2.2+rnd(i,6)*2}" fill="${C.gold}" opacity="${.75*rn*(1-zoom*.6)}"/>`;}
   let pl='';for(let i=0;i<40;i++){const x=rnd(i,7)*960,y=480+rnd(i,8)*320,h=gr*(12+rnd(i,9)*26);pl+=`<path d="M${x} ${y} q-5 ${-h/2} 0 ${-h}" stroke="#7fd08f" stroke-width="3" fill="none"/><ellipse cx="${x+4}" cy="${y-h}" rx="${6*gr}" ry="${3*gr}" fill="#7fd08f"/>`;}
   const pond=`<ellipse cx="720" cy="600" rx="${110*gr}" ry="${30*gr}" fill="${C.river}"/>`;
   const life=`${animal(660,600,.9,t,'#E6DDC8',1)}${animal(800,610,.8,t,'#C9B48E',1)}${tree(150,520,lerp(.5,1,gr),1,mix('#6b5a3a','#3f9a63',gr))}${tree(300,500,lerp(.4,.9,gr),1,mix('#6b5a3a','#3f9a63',gr))}`;
   const px=480,py=700;const hg=hug>0?`<circle cx="${px-20}" cy="${py-30}" r="${160*hug}" fill="url(#glow)" opacity=".85"/><path d="M${px-110} ${py-20} Q${px-20} ${py-170*hug} ${px+70} ${py-20}" stroke="${C.gold}" stroke-width="6" fill="none" opacity="${hug}"/>`:'';
   return svg(BG(mix('#3a3020','#1d4f3a',gr),mix('#5a4428','#2a6a49',gr))+`<rect x="0" y="460" width="960" height="360" fill="${ground}"/>`+cracks+pond+pl+life+hg+prayer(px,py,1.3,'sujud',ME)+drops,{s:lerp(1,1.7,zoom),cx:lerp(480,px,zoom),cy:lerp(410,py-60,zoom)});},
 // ٤ «مالك يوم الدين»: صفوف ناس لحد الأفق، وميزان كبير، وصحايف بتنزل (رموز بس)
 '4':(lt,t)=>{const sk=K(lt,0,1.2,back),rows=K(lt,W('4',1)-.2,1.4),books=K(lt,W('4',2)-.2,1.6);
   let ppl='';for(let r=0;r<9;r++){const y=lerp(430,790,(r/8)**1.6),s=lerp(.16,.55,(r/8)**1.6),n=Math.round(lerp(40,12,r/8));const k=cl(rows*1.6-(8-r)*.08);
     for(let j=0;j<n;j++){const x=(j+.5)*960/n+(r%2)*10;ppl+=`<g opacity="${k}"><circle cx="${x}" cy="${y-120*s}" r="${17*s}" fill="#C9D3CD"/><line x1="${x}" y1="${y-100*s}" x2="${x}" y2="${y}" stroke="#C9D3CD" stroke-width="${8*s}" stroke-linecap="round"/></g>`;}}
   let pages='';for(let i=0;i<18;i++){const x=rnd(i,1)*960,y=lerp(-40,430+rnd(i,2)*300,cl(books*1.4-rnd(i,3)*.4));pages+=`<g transform="translate(${x},${y}) rotate(${Math.sin(t*2+i)*20})" opacity="${books>0?.9:0}"><rect x="-9" y="-12" width="18" height="24" rx="2" fill="${C.paper}"/><line x1="-5" y1="-5" x2="5" y2="-5" stroke="#9a8f6e" stroke-width="1.5"/><line x1="-5" y1="1" x2="5" y2="1" stroke="#9a8f6e" stroke-width="1.5"/></g>`;}
   return svg(BG('#2b2a1c','#6b5c34')+`<circle cx="480" cy="420" r="420" fill="url(#sun)" opacity=".7"/><rect x="0" y="420" width="960" height="400" fill="#4f4a35"/>`+ppl+scale(480,150,1.1,Math.sin(t*1.4)*6,sk)+pages,{s:lerp(1.12,1,io(cl(lt/4)))});},
 // ٥ «إياك نعبد»: صف بيصلي (قيام، ركوع، قيام، سجود) / «وإياك نستعين»: بيزق صخرة على طلعة، يدعي، فالنور يخففها وتطلع بسهولة
 '5':(lt,t)=>{const cut=W('5',2)-.25;
   const A=()=>{const q=cl((lt-W('5',0)+.2)/(cut-W('5',0)+.1));return svg(BG('#0a2219','#174633')+`<circle cx="480" cy="260" r="260" fill="url(#glow)" opacity=".25"/><rect x="0" y="600" width="960" height="220" fill="#1f5a3f"/><line x1="90" y1="602" x2="870" y2="602" stroke="${C.leaf}" stroke-width="4"/>`+prayRow(q,[170,325,480,635,790],600,1.1,ME));};
   const B=()=>{const help=K(lt,W('5',3)-.15,1,back);const strug=cl((lt-cut)/(W('5',3)-cut));const p=lerp(0,.12,strug)+Math.sin(t*14)*.004*(1-help)+help*.55*cl((lt-W('5',3))/1.8);
     const sx=lerp(120,820,p),sy=lerp(740,300,p);const ang=-32;
     const boulder=`<g transform="translate(${sx+70},${sy-62}) rotate(${p*600})"><circle r="62" fill="#7d7468"/><path d="M-30 -20 L10 -34 M-10 20 L30 10" stroke="#5d564d" stroke-width="6"/></g>`;
     const light=help>0?`<circle cx="${sx+70}" cy="${sy-62}" r="${110*help}" fill="url(#glow)" opacity=".9"/><rect x="${sx+20}" y="0" width="100" height="${sy-60}" fill="url(#beam)" opacity="${.5*help}"/>`:'';
     return svg(BG('#0a2219','#174633')+`<path d="M0 820 L0 760 L960 220 L960 820Z" fill="#2c6a4a"/>`+light+boulder+
       `<g transform="rotate(${ang} ${sx} ${sy})">${fig(sx,sy,1.2,{col:ME,pose:help>.05&&help<.7?'oneup':'push'})}</g>`,{s:1.25,cx:lerp(240,620,p*1.4),cy:lerp(600,380,p*1.4)});};
   if(lt<cut)return A();const k=io(cl((lt-cut)/.5));return k>=1?B():[{svg:A(),o:1},{svg:B(),o:k}];},
 // ٦ «اهدنا»: مفترق طرق كلها ضباب وهو بيبص حواليه / «الصراط المستقيم»: طريق مستقيم بينوّر لحد الأفق والضباب يتزق، وفي الآخر نور وجنة، وبيبدأ يمشي
 '6':(lt,t)=>{const path_=K(lt,W('6',1)-.15,1.2,io),bright=K(lt,W('6',2)-.1,1.4),walk=cl((lt-W('6',2))/2.6);const look=lt<W('6',1)?(Math.sin(lt*4)>0?1:-1):1;
   let paths='';const ends=[[60,380],[180,340],[320,330],[640,330],[780,340],[900,380],[960,520],[0,520]];
   ends.forEach(([ex,ey],i)=>{paths+=`<path d="M480 780 Q${(480+ex)/2+(i%2?90:-90)} ${(780+ey)/2+40} ${ex} ${ey}" stroke="#3b4a44" stroke-width="${28}" fill="none" opacity=".9"/>`;});
   const fpts=[[120,420,150],[300,380,160],[660,380,160],[840,420,150],[200,540,170],[760,540,170],[480,400,140],[480,520,120]];
   const fogs=fpts.map(([x,y,r],i)=>{const push=(x<480?-1:1)*path_*260;return `<ellipse cx="${x+push+Math.sin(t*.5+i)*16}" cy="${y}" rx="${r}" ry="${r*.4}" fill="#a3b1ab" opacity="${.55*(1-.7*path_)}" filter="url(#blur)"/>`;}).join('');
   const sp=`<path d="M465 330 L495 330 L${480+60} 780 L${480-60} 780Z" fill="${C.paper}" opacity="${.85*path_}"/><path d="M480 330 L480 780" stroke="${C.gold}" stroke-width="3" stroke-dasharray="18 14" opacity="${path_}"/>`;
   const goal=`<circle cx="480" cy="320" r="${60+200*bright}" fill="url(#glow)" opacity="${bright}"/>${rays(480,320,16,500*bright,t*.1,.25*bright)}${[440,465,495,520].map((x,i)=>tree(x,332,.32,bright,'#5fbf86')).join('')}`;
   const fx=480,fy=lerp(770,640,io(walk)),fs=lerp(1.15,.85,io(walk));
   return svg(BG('#0b1f18','#1a3a2c')+`<rect x="0" y="330" width="960" height="490" fill="#203f31"/>`+goal+paths+sp+fogs+fig(fx,fy,fs,{col:ME,pose:walk>0?'walk':'stand',dir:look,ph:t*6}),{s:lerp(1.2,1,path_),cy:lerp(520,410,path_)});},
 // ٧ «صراط الذين أنعمت عليهم»: آثار أقدام منوّرة وقناديل على الطريق المستقيم (رمز للي سبقونا، من غير تصوير أشخاص)
 //   «غير المغضوب عليهم»: واحد معاه قنديل (عِلم) بس ماشي ناحية الضلمة بعيد عن النور، وفوقه سحابة غضب (عِلم من غير عمل)
 //   «ولا الضالين»: واحد تايه بيلف في دواير في الضباب من غير نور (عمل من غير عِلم) / وفي الآخر إحنا ماشيين ثابتين على الطريق للنور
 '7':(lt,t)=>{const steps=cl((lt-W('7',0))/(W('7',4)-W('7',0)+.6)),L=lt>=W('7',5)-.3&&lt<W('7',7)-.3,Rr=lt>=W('7',7)-.3&&lt<W('7',8)+2.4,end=K(lt,W('7',8)+2.2,1.4,io);
   const vp=[480,330];let fp='';for(let i=0;i<14;i++){const q=i/14,y=lerp(780,350,q),x=480+(i%2?10:-10)*(1-q);const k=cl(steps*14-i);fp+=`<ellipse cx="${x}" cy="${y}" rx="${9*(1-q*.7)}" ry="${5*(1-q*.7)}" fill="${C.gold}" opacity="${.9*k}"/>`;}
   let lamps='';for(let i=0;i<5;i++){const q=i/5,y=lerp(740,380,q),s=1-q*.75,k=cl(steps*5-i);[-1,1].forEach(sd=>{const x=480+sd*(75*(1-q)+12);lamps+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-70*s}" stroke="#6b5a3a" stroke-width="${4*s}"/><circle cx="${x}" cy="${y-74*s}" r="${9*s}" fill="${k?C.paper:'#3a3a30'}"/><circle cx="${x}" cy="${y-74*s}" r="${50*s}" fill="url(#glow)" opacity="${.8*k}"/>`;});}
   const road=`<path d="M465 330 L495 330 L560 820 L400 820Z" fill="${C.paper}" opacity=".7"/>`;
   const leftB=`<path d="M440 640 Q260 560 60 600" stroke="#3b4a44" stroke-width="34" fill="none"/>`, rightB=`<path d="M520 640 Q700 560 900 600" stroke="#3b4a44" stroke-width="34" fill="none"/>`;
   const lq=cl((lt-W('7',5)+.3)/3.2);const lx=lerp(330,110,lq),ly=lerp(590,600,lq);
   const lamp=`<g transform="translate(${lx-26},${ly-80})"><line x1="0" y1="0" x2="0" y2="20" stroke="#6b5a3a" stroke-width="3"/><circle cy="24" r="8" fill="${C.paper}"/><circle cy="24" r="40" fill="url(#glow)" opacity=".7"/></g>`;
   const dark=`<ellipse cx="120" cy="600" rx="220" ry="160" fill="#05080a" opacity=".75" filter="url(#blur)"/>`;
   const angry=`<g opacity="${L?1:.75}">${[0,1,2,3,4].map(i=>`<ellipse cx="${40+i*60}" cy="${440+Math.sin(t+i)*5}" rx="70" ry="34" fill="${i%2?'#1a1416':'#2a1e22'}"/>`).join('')}${((t*1.5)%1)<.1?`<path d="M150 470 L130 520 L160 520 L140 570" stroke="#e8c07a" stroke-width="4" fill="none"/>`:''}</g>`;
   const ra=t*1.6,wx=760+Math.cos(ra)*70,wy=600+Math.sin(ra)*22;
   const lost=`${fog(t,[[760,590,170],[700,520,140],[860,540,150],[800,640,160]],.6)}<ellipse cx="760" cy="600" rx="70" ry="22" fill="none" stroke="#c8d2cd" stroke-width="2" stroke-dasharray="6 8" opacity=".6"/>`;
   const me=fig(480,lerp(760,560,end),lerp(1.1,.7,end),{col:ME,pose:'walk',ph:t*6});
   const cam=L?{s:1.6,cx:260,cy:560}:Rr?{s:1.6,cx:720,cy:560}:{s:lerp(1.35,1.0,end),cx:480,cy:lerp(560,410,end)};
   return svg(BG('#0a1d16','#1a3a2c')+`<rect x="0" y="330" width="960" height="490" fill="#1f3d30"/><circle cx="480" cy="320" r="230" fill="url(#glow)" opacity=".8"/>${rays(480,320,16,520,t*.1,.22)}`+
     leftB+rightB+road+fp+lamps+dark+angry+fig(lx,ly,.95,{col:GREY,pose:'walk',dir:-1,ph:t*5})+lamp+lost+fig(wx,wy,.95,{col:GREY,pose:'walk',dir:Math.sin(ra)>0?-1:1,ph:t*6})+me,cam);},
};

const LY=(r,o)=>Array.isArray(r)?r.map(x=>({svg:x.svg,o:x.o*o})):[{svg:r,o}];
function sceneAt(t){
  if(t<INTRO)return LY(SCN.i(t-INTRO,t),out3(cl(t/INTRO)));
  for(let i=0;i<=LAST;i++){const s=seg[i],lt=t-s.start,end=s.start+s.dur;
    if(i<LAST&&t>=end&&t<seg[i+1].start+XF){const k=io(cl((t-end)/(seg[i+1].start+XF-end)));
      return [...LY(SCN[s.a](lt,t),1),...LY(SCN[seg[i+1].a](t-seg[i+1].start,t),k)];}
    if(t>=s.start&&(i===LAST||t<end))return LY(SCN[s.a](lt,t),1);}
  return LY(SCN[ORDER[LAST]](t-seg[LAST].start,t),1);}

(async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 await pg.goto('file://'+path.join(R,'page.html'));await pg.evaluate(([h,s])=>{document.querySelector('#hdr .a').textContent=h;document.querySelector('#hdr .s').textContent=s;},[HDR,HDR_S]);await pg.evaluate(()=>document.fonts.ready);
 if(FINAL)await pg.evaluate(()=>document.getElementById('draft').remove());
 const N=Math.round(TOTAL*FPS);const verified={};let fail=null;
 const pick=process.argv.find(x=>x.startsWith('--at='));
 const frames=pick?pick.slice(5).split(',').map(x=>Math.round(+x*FPS)):STILLS?seg.flatMap(s=>[.35,.8].map(q=>Math.round((s.start+s.dur*q)*FPS))):[...Array(N).keys()];
 for(const f of frames){const t=f/FPS;let st;
  if(t>=TOTAL-OUTRO){const lo=t-(TOTAL-OUTRO);const words=CTA.split(' ');
   st={ayahText:'',ayahOpacity:0,layers:sceneAt(t),outro:true,outroOpacity:out3(cl(lo/.7)),logoScale:lerp(.6,1,back(cl((lo-.3)/.8))),logoOp:cl((lo-.3)/.4),
       cta:CTA,ctaK:words.map((w,i)=>out3(cl((lo-1.1-i*.15)/.5)))};}
  else{const s=seg.find((s,i)=>t>=s.start&&(i===LAST||t<seg[i+1].start));
   if(!s)st={ayahText:'',ayahOpacity:0,layers:sceneAt(t),outro:false};
   else{const lt=t-s.start;const plain=s.a==='i';const txt=plain?ISTI:ay[s.a];const sts=tm[s.a].starts;let act=plain?-1:-1;
    for(let i=0;i<sts.length;i++)if(lt>=sts[i])act=i;if(!plain&&lt>=s.dur-0.15)act=sts.length;if(plain)act=999;
    const m=meanAt(s.a,lt);
    st={ayahText:txt,ayahMark:MARK[s.a],active:act,plain,ayahOpacity:cl(lt/0.35)*cl((s.dur+GAP-lt)/0.3+0.0001),
        meanWord:m?m.word:'',meanText:m?m.text:'',meanSrc:m?m.src+PENDING:'',layers:sceneAt(t),outro:false};
    if(!plain){await pg.evaluate(x=>setState(x),st);const rb=await pg.evaluate(()=>readBack());
     if(!verified[s.a]){if(rb.ayah!==ay[s.a])fail=`آية ${s.a}: النص المعروض مختلف عن ayat.json`;verified[s.a]=true;}
     if(m&&!verified[s.a+'|'+m.word]){if(rb.mean!==m.text)fail=`آية ${s.a}: معنى «${m.word}» مختلف عن المصدر`;verified[s.a+'|'+m.word]=true;}
     if(fail)break;}
    if(plain&&m&&!verified['i'+m.word]){await pg.evaluate(x=>setState(x),st);const rb=await pg.evaluate(()=>readBack());if(rb.mean!==m.text)fail='الاستعاذة: معنى «'+m.word+'» مختلف عن المصدر';verified['i'+m.word]=true;if(fail)break;}}}
  await pg.evaluate(x=>setState(x),st);
  const still=STILLS||pick;
  await pg.screenshot({path:path.join(out,still?`still-${String(f).padStart(5,'0')}.png`:`f${String(f).padStart(5,'0')}.jpg`),type:still?'png':'jpeg',quality:still?undefined:92});
  if(f%150===0)console.log('frame',f,'/',N);}
 await b.close();
 if(fail){console.error('STOP:',fail);process.exit(2);}
 console.log('VERIFY OK:',Object.keys(verified).join(','),'TOTAL',TOTAL.toFixed(2));
})();
