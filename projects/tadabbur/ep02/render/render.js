// تدبُّر ح2 (صاحب الجنتين، الكهف ٣٢–٤٤) — ريندر الفريمات للأجزاء التلاتة.
// الاستخدام: node render.js <frames_dir> [fps] --part=0|1|2|3  (0 = الريلز المدموج ٣٢–٤٤) [--stills | --at=t1,t2] [--final]
// كل حركة مربوطة ببداية كلمتها في timing.json (بعد ما اتظبط ترقيم الكلمات على كلمات المصحف).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const R=__dirname, EP=path.join(R,'..');
const ay=JSON.parse(fs.readFileSync(path.join(R,'ayat.json'),'utf8'));
const raw=JSON.parse(fs.readFileSync(path.join(R,'timing.json'),'utf8'));
const src=n=>JSON.parse(fs.readFileSync(path.join(EP,'sources',n),'utf8')).data;
const out=process.argv[2], FPS=+(process.argv[3]||30), STILLS=process.argv.includes('--stills'), FINAL=process.argv.includes('--final');
const PART=+((process.argv.find(x=>x.startsWith('--part='))||'--part=1').slice(7));
fs.mkdirSync(out,{recursive:true});

// ---- توقيت الكلمات على ترقيم المصحف ----
// DROP: كلمات Whisper قسمها أو اتكررت في التلاوة (الشيخ بيعيد «ويقول يا ليتني» في ٤٢، فالتظليل بيفضل على «يا ليتني» وقت الإعادة).
// INS: كلمة Whisper دمجها مع اللي قبلها («لكنا هو» في ٣٨)، فبنحط لها بداية في النص.
const DROP={'33':[10],'36':[12],'39':[1],'42':[15,16,17,18],'43':[11],'44':[1]};
const INS={'38':[1]};
const tm={};
for(let n=32;n<=44;n++){const a=String(n);const d=DROP[a]||[];let st=raw[a].starts.filter((_,i)=>!d.includes(i));
  for(const k of INS[a]||[])st.splice(k,0,+((st[k-1]+st[k])/2).toFixed(2));
  const c=ay[a].split(' ').length;if(st.length!==c)throw Error(`آية ${a}: ${st.length} توقيت قصاد ${c} كلمة`);tm[a]={dur:raw[a].dur,starts:st};}
tm.i={dur:7.192,starts:[]};
// السكوت اللي في أول وآخر كل ملف بيتشال (render/trim.json من trim_silence.py) عشان مايبقاش فيه سكتة طويلة بين الآيات. الكلام نفسه ماحدش بيلمسه.
const TRIM=JSON.parse(fs.readFileSync(path.join(R,'trim.json'),'utf8'));
for(const a in tm){const T=TRIM[a];if(!T)continue;tm[a].off=T.off;tm[a].dur=+(T.end-T.off).toFixed(3);tm[a].starts=tm[a].starts.map(x=>+(x-T.off).toFixed(2));}
const W=(a,i)=>tm[a].starts[i];

// ---- المعنى على الشاشة: السراج بالحرف عند كلمته، والآيات اللي مالهاش مدخل في السراج (٣٧، ٣٩) أول جملة كاملة من الميسر بالحرف ----
const PENDING=FINAL?'':' · قيد المراجعة';
const gloss=a=>src(`siraaj-ghareeb-18-${a}.json`).split('\n').map(l=>{const m=l.match(/^﴿([^﴾]*)﴾:\s*(.*)$/);if(!m)throw Error('siraaj format '+a);return {word:m[1],text:m[2].trim(),src:'السراج في بيان غريب القرآن'};});
const firstSentence=(a,end)=>{const x=src(`muyassar-18-${a}.json`);const i=x.indexOf(end);if(i<0)throw Error('muyassar '+a);return [{word:'',text:x.slice(0,i+1).trim(),src:'التفسير الميسر'}];};
const GL={'32':[6,9],'33':[2,5,9],'34':[2,11],'35':[6,9],'36':[9],'37':[5],'38':[0],'39':[5],'40':[9,13],'41':[3],'42':[0,3,10],'43':[3],'44':[8]};
const MEAN={};for(const a in GL){const g=a==='37'?firstSentence(a,'؟'):a==='39'?firstSentence(a,'.'):gloss(a);if(g.length!==GL[a].length)throw Error('gloss count '+a);MEAN[a]=g.map((x,i)=>({...x,at:W(a,GL[a][i])-.15}));}
const meanAt=(a,lt)=>{const L=MEAN[a];if(!L)return null;let m=null;for(const x of L)if(lt>=x.at)m=x;return m;};
const ISTI='أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ';
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const MARK={'i':''};for(let n=32;n<=44;n++)MARK[n]='۝'+AR(n);
const PARTS={0:{ay:[32,44],name:'قصة صاحب الجنتين',cta:'تابِعنا | وشارِكها.. لعلّها تكون صدقةً جاريةً لك'},1:{ay:[32,36],name:'الجزء الأول',cta:'تابِعنا للجزء الثاني | وشارِكها.. لعلّها تكون صدقةً جاريةً لك'},
             2:{ay:[37,41],name:'الجزء الثاني',cta:'تابِعنا للجزء الثالث | وشارِكها.. لعلّها تكون صدقةً جاريةً لك'},
             3:{ay:[42,44],name:'الجزء الثالث',cta:'تابِعنا | وشارِكها.. لعلّها تكون صدقةً جاريةً لك'}};
const P_=PARTS[PART];const CTA=P_.cta;const HDR=`${P_.name}: الآيات ${AR(P_.ay[0])} – ${AR(P_.ay[1])}`;

// ---- التايملاين ----
const INTRO=0.8, GAP=0.25, OUTRO=4.5, XF=0.6;
const ORDER=['i'];for(let n=P_.ay[0];n<=P_.ay[1];n++)ORDER.push(String(n));const LAST=ORDER.length-1;
let t0=INTRO;const seg=[];for(const a of ORDER){seg.push({a,start:t0,dur:tm[a].dur,off:tm[a].off||0});t0+=tm[a].dur+(a===ORDER[LAST]?0:GAP);}
const TOTAL=t0+OUTRO;
fs.writeFileSync(path.join(out,'..',`timeline-p${PART}.json`),JSON.stringify({seg,TOTAL}));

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
  const lean=(p==='proud'?-6:p==='humble'?5:p==='startle'?-12:p==='kneel'?7:p==='dig'?28:0)-puff*6, hy=p==='lookup'?-4:0, hx=p==='lookup'?-4:0, ky=p==='kneel'?0:0;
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
    dig:`M0 ${sh} L30 -40 M0 ${sh} L40 -46`}[p];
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
function bunch(x,y,s,ripe,k,col,rot=0){if(k<=0)return '';const c=col||mix(C.grapeG,C.grapeP,ripe);let g='';const rows=[4,3,3,2,1];let yy=0;
  rows.forEach((n,r)=>{for(let j=0;j<n;j++){const gx=(j-(n-1)/2)*7.5;g+=`<circle cx="${gx}" cy="${yy}" r="4.4" fill="${c}"/><circle cx="${gx-1.4}" cy="${yy-1.4}" r="1.3" fill="#fff" opacity="${.35+.2*ripe}"/>`;}yy+=6.5;});
  return `<g transform="translate(${x},${y-(1-k)*18}) rotate(${rot}) scale(${s*k})" opacity="${k}"><path d="M0 -8 L0 0" stroke="${C.trunkD}" stroke-width="2"/>${g}</g>`;}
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

// ---- سور صاحب الجنتين: سور واحد دهبي حوالين الجنتين الاتنين (ملكه هو بس)، والمؤمن دايمًا برّه ----
// الحافة القدامية بتعدّي قدام مكان الدهبي (y≈790) وورا مكان الأزرق (y≈640)
const fenceFront=x=>x<470?790:x>590?640:lerp(790,640,io((x-470)/120));
const fenceBack=x=>545-118*Math.sqrt(cl(1-((x-480)/470)**2));
function fencePts(front){const p=[];for(let x=14;x<=946;x+=26)p.push([x,front?fenceFront(x):fenceBack(x)]);return p;}
function fence(k,ruin,t,front){if(k<=0)return '';const P=fencePts(front);let g='';
  const H=y=>(12+(y-330)*.075),col=mix('#D2A447','#7a6038',ruin),cap=mix(C.gold,'#6d5a3a',ruin);
  for(let i=0;i<P.length-1;i++){const [x1,y1]=P[i],[x2,y2]=P[i+1];const br=rnd(i,front?71:72)<.55*ruin;if(br)continue;
    const dr=ruin*(rnd(i,73)-.5)*16;
    g+=`<path d="M${x1} ${y1-H(y1)*.75} L${x2} ${y2-H(y2)*.75+dr}" stroke="${col}" stroke-width="${2+H(y1)*.12}" opacity="${k}"/><path d="M${x1} ${y1-H(y1)*.35} L${x2} ${y2-H(y2)*.35+dr*.5}" stroke="${col}" stroke-width="${2+H(y1)*.1}" opacity="${k}"/>`;}
  P.forEach(([x,y],i)=>{const a=ruin*(rnd(i,front?74:75)-.5)*70,h=H(y)*(1-.5*ruin*(rnd(i,76)>.6?1:0));
    g+=`<g transform="rotate(${a} ${x} ${y})" opacity="${k}"><rect x="${-2.2-H(y)*.08+x}" y="${y-h}" width="${4.4+H(y)*.16}" height="${h}" fill="${col}"/><circle cx="${x}" cy="${y-h}" r="${2+H(y)*.1}" fill="${cap}"/></g>`;});
  return g;}

// ---- الهلاك (٤٠ تحذير، ٤٢–٤٤ وقع): k من 0 (الجنة سليمة) لـ1 (خراب) ----
// النخلة بتنكسر من جذعها وتقع، والسعف ينشف / العريش أعمدته تميل وتتكسر والعارضة تقع على الأرض (خاوية على عروشها)
const BROWN='#8A6A3E', DRY='#9C7B47', ROT='#3b2a3e';
function fallingPalm(x,y,s,h,t,k,i){const dir=rnd(i,6)>.5?1:-1,ang=dir*(78+rnd(i,4)*14)*io(cl(k*1.25-rnd(i,7)*.25)),sh=22*s,bx=x,by=y-sh;
  const live=palm(x,y,s,h,t,1,1-.35*k,1-k,i);
  return `<g transform="rotate(${ang} ${bx} ${by})"><g opacity="${1-k}">${live}</g><g opacity="${k}" filter="url(#wither)">${live}</g></g>
   <path d="M${x-9*s} ${y} L${x-8*s} ${by} L${x-3*s} ${by-6*s} L${x+1*s} ${by+2*s} L${x+5*s} ${by-5*s} L${x+9*s} ${y}Z" fill="${C.trunkD}" opacity="${cl(k*3)}"/>`;}
function ruinTrellis(x0,x1,y,s,t,k,seed){const hgt=46*s;let g='';const n=5;
  // العارضة بتقع: من فوق الأعمدة للأرض، ومايلة
  const ya=lerp(y-hgt,y-4*s,io(k)),yb=lerp(y-hgt,y+3*s,io(cl(k*1.2))),xa=x0+8*k,xb=x1-6*k;
  for(let j=0;j<n;j++){const px=lerp(x0,x1,j/(n-1)),brk=rnd(j,seed)>.45,a=(rnd(j,seed+2)-.5)*80*k,ph=brk?lerp(hgt,14*s,k):hgt;
    g+=`<g transform="rotate(${a} ${px} ${y})"><line x1="${px}" y1="${y}" x2="${px}" y2="${y-ph}" stroke="${C.trunkD}" stroke-width="${4*s}"/>${brk&&k>.3?`<path d="M${px-3*s} ${y-ph} l${3*s} ${-6*s} l${3*s} ${6*s}" fill="${C.trunkD}"/>`:''}</g>`;}
  const sag=(u)=>Math.sin(u*Math.PI)*10*s*k;let d=`M${xa} ${ya}`;for(let u=0;u<=1.001;u+=.1)d+=` L${lerp(xa,xb,u)} ${lerp(ya,yb,u)+sag(u)}`;
  g+=`<path d="${d}" stroke="${mix('#4d6b2f',BROWN,k)}" stroke-width="${3*s}" fill="none"/>`;
  for(let u=.04,j=0;u<1;u+=.07,j++){if(rnd(j,seed+5)<k*.5)continue;const lx=lerp(xa,xb,u),ly=lerp(ya,yb,u)+sag(u)-4*s*(1-k);
    g+=`<ellipse cx="${lx}" cy="${ly}" rx="${(10-3*k)*s}" ry="${(7-3*k)*s}" fill="${mix(j%3?C.leaf:'#3b8c62',j%2?DRY:BROWN,k)}" transform="rotate(${rnd(j,seed)*60-30+k*40} ${lx} ${ly})"/>`;}
  for(let u=.12,j=0;u<.95;u+=.16,j++){if(k>.5&&j%2)continue;const bx=lerp(xa,xb,u)+rnd(j,seed+1)*8+k*(rnd(j,seed+8)-.5)*30,top=lerp(y-hgt+8*s,y+8*s,io(cl(k*1.4-j*.06)));
    g+=bunch(bx,top,s*lerp(.95,.7,k),1,1,mix('#6a3c82',ROT,k),k*(rnd(j,seed+9)>.5?75:-75));}
  return g;}
function ruinWorld(st){const t=st.t,k=st.destroy;let g='';
  g+=`<rect width="960" height="820" fill="url(#sky)"/><rect width="960" height="${HZ}" fill="#3a2414" opacity="${.45*k}"/>`;
  g+=`<circle cx="760" cy="140" r="120" fill="url(#sun)" opacity="${.85*(1-.6*k)}"/>`;
  g+=`<path d="M0 ${HZ} Q200 ${HZ-38} 380 ${HZ-10} Q560 ${HZ-46} 760 ${HZ-16} Q880 ${HZ-30} 960 ${HZ-8} L960 ${HZ} Z" fill="${mix('#164536','#3d3122',k)}"/>`;
  g+=`<rect x="0" y="${HZ}" width="960" height="${820-HZ}" fill="url(#ground)"/><rect x="0" y="${HZ}" width="960" height="${820-HZ}" fill="#5a4329" opacity="${.65*k}"/>`;
  for(const cx of [255,705]){g+=`<ellipse cx="${cx}" cy="545" rx="210" ry="92" fill="${mix(C.soilD,'#2e2218',k)}"/><ellipse cx="${cx}" cy="540" rx="200" ry="84" fill="${mix(C.soil,'#3e2e20',k)}"/>
    <ellipse cx="${cx}" cy="536" rx="186" ry="74" fill="#3f7d4e" opacity="${.7*(1-k)}"/>`;
    for(let j=0;j<7;j++){const x=cx-150+rnd(j,cx)*300,y=490+rnd(j,cx+1)*100;g+=`<path d="M${x} ${y} l14 6 l9 -8 l16 5 l8 -6" stroke="#20160d" stroke-width="2.5" fill="none" opacity="${k}"/>`;}
    for(let j=0;j<5;j++){g+=`<ellipse cx="${cx-120+rnd(j,cx+3)*240}" cy="${500+rnd(j,cx+4)*80}" rx="${26+rnd(j,cx+5)*20}" ry="9" fill="#6d6860" opacity="${.5*k}"/>`;}}
  g+=fence(1,k,t,false);
  const back=[[70,420],[150,400],[235,392],[320,396],[620,396],[705,392],[790,400],[875,420]];
  back.forEach(([x,y],i)=>{g+=fallingPalm(x,y,.62,170,t,k,i);});
  for(let i=0;i<46;i++){const yy=HZ+40+rnd(i,7)*420,side=i%2?1:-1;const xx=rx(yy)+side*(rw(yy)/2+8+rnd(i,8)*26);const h=(14+(yy-HZ)*.07);
    g+=k<.5?stalk(xx,yy,h*(1-k*1.6),t,i,1):`<path d="M${xx} ${yy} l${side*h*.6} ${-h*.25}" stroke="${DRY}" stroke-width="2.4" opacity="${k}"/>`;}
  const dr=1-(st.drain||0);
  if(dr>.02){const ye=820;let L='',Rr='';for(let y=HZ+12;y<=ye;y+=6){L+=`${rx(y)-rw(y)*dr/2},${y} `;Rr=`${rx(y)+rw(y)*dr/2},${y} `+Rr;}
    g+=`<polygon points="${L}${Rr}" fill="${mix(C.river,'#4f6f72',k)}"/>`;}
  const rows=[[520,.8],[560,.95],[600,1.1]];
  for(const cx of [255,705])rows.forEach(([y,s],r)=>{g+=ruinTrellis(cx-150*s+10,cx+150*s-10,y,s,t,cl(k*1.3-r*.12),r*3+(cx>400?7:0));});
  const ring=[[40,520],[30,640],[925,520],[935,640],[470,438],[120,720],[840,720]];
  ring.forEach(([x,y],i)=>{g+=fallingPalm(x,y,.8+(y-500)/600,180,t,k,i+20);});
  g+=fence(1,k,t,true);
  if(k>.5)[[200,520],[330,560],[640,510],[760,570],[480,470]].forEach(([x,y],i)=>{for(let j=0;j<4;j++){const q=((t*.25+j/4+i*.13)%1);
    g+=`<ellipse cx="${x+Math.sin(t+j+i)*14+q*30}" cy="${y-q*220}" rx="${18+q*40}" ry="${12+q*26}" fill="#7a7468" opacity="${(k-.5)*1.2*(1-q)*.55}" filter="url(#soft)"/>`;}});
  const B=st.barren||0;if(B)for(const cx of [255,705])g+=`<ellipse cx="${cx}" cy="540" rx="205" ry="88" fill="#8d877c" opacity="${B}"/><ellipse cx="${cx-30}" cy="520" rx="120" ry="22" fill="#fff" opacity="${.22*B}"/><ellipse cx="${cx+60}" cy="560" rx="70" ry="10" fill="#fff" opacity="${.15*B}"/>`;
  if(st.bg)g+=blueGarden(st.bgx||800,st.bgy||700,st.bg,t);
  if(st.dark)g+=`<rect width="960" height="820" fill="#06140f" opacity="${st.dark}"/>`;
  return g;}

function world(st){if(st.destroy>0)return ruinWorld(st);const t=st.t;let g='';
  // سما وأفق
  g+=`<rect width="960" height="820" fill="url(#sky)"/>`;
  g+=`<circle cx="760" cy="140" r="${120}" fill="url(#sun)" opacity="${.85*st.hz}"/>`;
  g+=`<path d="M0 ${HZ} Q200 ${HZ-38} 380 ${HZ-10} Q560 ${HZ-46} 760 ${HZ-16} Q880 ${HZ-30} 960 ${HZ-8} L960 ${HZ} Z" fill="#164536" opacity="${st.hz}"/>`;
  g+=`<rect x="0" y="${HZ}" width="960" height="${820-HZ}" fill="url(#ground)" opacity="${st.hz}"/>`;
  g+=`<line x1="${480-480*st.hz}" y1="${HZ}" x2="${480+480*st.hz}" y2="${HZ}" stroke="${C.gold}" stroke-width="3" opacity="${.9*(1-cl((st.plots-.3)/.5))}"/>`;
  // قطعتين الأرض (الجنتين)
  const P=st.plots;if(P>0){for(const cx of [255,705]){g+=`<ellipse cx="${cx}" cy="545" rx="${210*P}" ry="${92*P}" fill="${C.soilD}"/><ellipse cx="${cx}" cy="540" rx="${200*P}" ry="${84*P}" fill="${C.soil}"/>
     <ellipse cx="${cx}" cy="536" rx="${186*P}" ry="${74*P}" fill="#3f7d4e" opacity="${.7*cl(P*1.4-.3)}"/>`;}}
  g+=fence(cl(st.plots*1.4-.3),0,t,false);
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
  g+=fence(cl(st.plots*1.4-.3),0,t,true);
  if(st.bg)g+=blueGarden(st.bgx||800,st.bgy||700,st.bg,t);
  if(st.dark)g+=`<rect width="960" height="820" fill="#06140f" opacity="${st.dark}"/>`;
  return g;}

const DEFS=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E3A2D"/><stop offset=".7" stop-color="#1E5A45"/><stop offset="1" stop-color="#3C7A5C"/></linearGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F7A55"/><stop offset="1" stop-color="#174D37"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="${C.paper}" stop-opacity=".95"/><stop offset=".3" stop-color="${C.gold}" stop-opacity=".55"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${C.paper}" stop-opacity=".95"/><stop offset=".35" stop-color="${C.gold}" stop-opacity=".45"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
<radialGradient id="spot"><stop offset="0" stop-color="${C.goldMan}" stop-opacity=".55"/><stop offset="1" stop-color="${C.goldMan}" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.paper}" stop-opacity=".8"/><stop offset="1" stop-color="${C.paper}" stop-opacity="0"/></linearGradient>
<filter id="wither"><feColorMatrix type="matrix" values=".55 .35 .1 0 .06  .38 .4 .08 0 .03  .2 .2 .1 0 0  0 0 0 1 0"/></filter><filter id="blur"><feGaussianBlur stdDeviation="18"/></filter><filter id="soft"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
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

// ---- المشاهد ----
const SCN={
 // الاستعاذة: ضلمة، ونقطة نور بتكبر بهدوء وتفتح على المشهد الجاي
 'i':(lt,t)=>{const k=io(cl(lt/tm.i.dur));return svg(`<rect width="960" height="820" fill="#06140f"/>${dust(t,26,.35+.4*k)}
   <circle cx="480" cy="410" r="${30+330*k}" fill="url(#glow)" opacity="${.35+.5*k}"/><circle cx="480" cy="410" r="${6+6*k}" fill="${C.paper}"/>`);},
 // ٣٢: الأفق بيترسم، الراجلين، النور على صاحب الجنتين، والجنتين بتطلع وحواليها النخل وبينهم الزرع
 '32':(lt,t)=>{const hz=K(lt,W('32',0),1.8,io),men=K(lt,W('32',3)-.2,.9),spot=K(lt,W('32',5)-.1,.8),
   plots=K(lt,W('32',6)-.1,1.6,back),grapes=K(lt,W('32',8)-.3,1.6),palms=K(lt,W('32',9)-.2,2.2,io),palmF=K(lt,W('32',10)-.2,1.8),crops=K(lt,W('32',12)-.1,1.8);
   const zoom=io(cl((lt-W('32',6)+.3)/2.2));
   const st={...FULL,t,hz,plots,palms,palmF,grapes,gbunch:grapes,ripe:0,dates:0,crops,crack:0,river:0};
   const mx=480,my=748,ms=lerp(1.25,1.0,zoom);
   const menSvg=`<ellipse cx="${mx-90}" cy="${my-4}" rx="${90*spot}" ry="${26*spot}" fill="url(#spot)"/><circle cx="${mx-90}" cy="${my-80}" r="${140*spot}" fill="url(#spot)" opacity=".6"/>
     ${fig(mx-90,my,ms,{col:C.goldMan,op:men,pose:spot>.5?'proud':'stand',puff:.3*spot})}${fig(mx+90,my,ms,{col:C.blueMan,op:men*(1-.45*spot),pose:'stand',dir:-1})}`;
   return svg(world(st)+menSvg+dust(t,18,.4),{s:lerp(1.35,1.0,zoom),cy:lerp(560,410,zoom)});},
 // ٣٣: الكاميرا بتعدّي على الجنتين، الثمر بيستوي، سلال مليانة، الأرض بتنشق والنهر يجري
 '33':(lt,t)=>{const ripe=K(lt,W('33',2)-.2,2.2,io),full=K(lt,W('33',5)-.1,1.6,back),crack=K(lt,W('33',8)-.1,1.2,io),river=K(lt,W('33',9)-.2,2.4,io);
   const pan=io(cl(lt/tm['33'].dur));const st={...FULL,t,ripe,dates:ripe,crack,river};
   let baskets='';[[150,640],[360,640],[600,640],[810,640]].forEach(([x,y],i)=>{const k=cl(full*1.5-i*.15);
     baskets+=`<g transform="translate(${x},${y})"><path d="M-30 -24 L30 -24 L22 6 L-22 6Z" fill="#A8743F"/><path d="M-30 -24 L30 -24" stroke="#6b4a22" stroke-width="4"/>
     ${[...Array(9)].map((_,j)=>`<circle cx="${-22+(j%5)*11+(j>4?5:0)}" cy="${-26-(j>4?9:0)-(1-k)*30}" r="6.5" fill="${j%3?C.grapeP:C.date}" opacity="${k}"/>`).join('')}</g>`;});
   const tick=full>.95?`<g opacity="${cl((lt-W('33',7))/.6)}"><circle cx="880" cy="90" r="36" fill="${C.leaf}"/><path d="M864 90 L876 102 L898 78" stroke="${C.paper}" stroke-width="7" fill="none" stroke-linecap="round"/></g>`:'';
   const cam=lt<W('33',8)?{s:1.45,cx:lerp(250,710,pan*1.3),cy:520}:{s:lerp(1.45,1.05,K(lt,W('33',8)-.2,1.4,io)),cx:lerp(lerp(250,710,cl(pan*1.3)),480,K(lt,W('33',8)-.2,1.4,io)),cy:lerp(520,450,K(lt,W('33',8)-.2,1.4,io))};
   return svg(world(st)+baskets+dust(t,14,.35),cam,tick);},
 // ٣٤: الكنوز بتتكوّم، الاتنين قصاد بعض، «أنا» صدره بيتنفخ، عمود المال، والأتباع وراه
 '34':(lt,t)=>{const wealth=K(lt,W('34',0),1.6),close=K(lt,W('34',3)-.3,1.4,io),talk=lt>=W('34',6)-.1&&lt<W('34',7),
   ana=K(lt,W('34',7)-.1,.7,back),mal=K(lt,W('34',8)-.1,1.4,back),nafar=K(lt,W('34',11)-.1,1.6);
   const st={...FULL,t};const gx=360,bx=640,y=740;
   let pile='';[[gx-150,y,1.1],[gx-95,y+6,.9],[gx-200,y-8,.8],[gx-130,y-40,.8]].forEach(([x,yy,s],i)=>{const k=cl(wealth*1.5-i*.15);pile+=`<g opacity="${k}" transform="translate(0,${(1-k)*-40})">${i%2?chest(x,yy,s):sack(x,yy,s)}</g>`;});
   let fol='';for(let i=0;i<5;i++){const k=cl(nafar*1.6-i*.15);fol+=fig(gx-60-i*52,y-70-(i%2)*16,.62,{col:'#A7B3AD',op:.85*k,pose:'stand'});}
   const bub=(x,y,k,flip)=>k?`<g transform="translate(${x},${y}) scale(${flip})"><path d="M-46 -30 Q-46 -62 0 -62 Q46 -62 46 -30 Q46 0 4 0 L-10 16 L-8 0 Q-46 0 -46 -30Z" fill="${C.paper}" opacity=".92"/>
     ${[0,1,2].map(j=>`<circle cx="${-16+j*16}" cy="-31" r="5" fill="#5d6b64" opacity="${.4+.6*(Math.floor(t*4)%3===j)}"/>`).join('')}</g>`:'';
   const turn=Math.floor((lt-W('34',6))*1.8)%2===0;
   const ov=`${coins(gx+70,y-6,Math.round(18*mal),1)}${coins(bx-70,y-6,Math.round(3*mal),1)}`;
   const body=`${pile}${fol}<ellipse cx="${gx}" cy="${y}" rx="${130*ana}" ry="${34*ana}" fill="url(#spot)"/>
     ${fig(gx,y,1.25,{col:C.goldMan,pose:ana>.1?'proud':talk?'talk':'stand',puff:.9*ana})}${fig(bx,y,1.25,{col:C.blueMan,pose:'humble',dir:-1})}
     ${bub(gx+40,y-190,talk&&turn,1)}${bub(bx-40,y-190,talk&&!turn,-1)}${ov}`;
   return svg(world(st)+`<rect width="960" height="820" fill="#06140f" opacity="${.25*close}"/>`+body,{s:lerp(1.1,1.5,close),cy:lerp(450,600,close)});},
 // ٣٥: بيدخل جنته، ضله بيغمق ويطول، بيشاور بثقة، ورقة بتدبل وترجع، والكاميرا تبعد
 '35':(lt,t)=>{const walk=cl((lt-W('35',0))/(W('35',2)-W('35',0)+.6)),shade=K(lt,W('35',3)-.1,1.6,io),point=lt>=W('35',5)-.1,
   wilt=lt>=W('35',9)-.1?Math.sin(cl((lt-W('35',9)+.1)/1.4)*Math.PI):0,wide=K(lt,W('35',11)-.4,1.8,io);
   const st={...FULL,t,dark:.28*shade};const x=lerp(-10,255,io(walk)),y=700;
   const gate=`<g transform="translate(255,700)"><path d="M-80 0 L-80 -150 Q0 -230 80 -150 L80 0" stroke="${C.trunkD}" stroke-width="14" fill="none"/>${[...Array(9)].map((_,j)=>{const a=Math.PI+j*Math.PI/8;return `<ellipse cx="${Math.cos(a)*86}" cy="${-150+Math.sin(a)*70}" rx="16" ry="7" fill="${C.frond}" transform="rotate(${a*57} ${Math.cos(a)*86} ${-150+Math.sin(a)*70})"/>`;}).join('')}</g>`;
   const shadow=`<path d="M${x-16} ${y} L${x+16} ${y} L${x+60+260*shade} ${y+40+30*shade} L${x+20+240*shade} ${y+52+30*shade}Z" fill="#000" opacity="${.18+.4*shade}" filter="url(#soft)"/>`;
   const leaf=wilt>0?`<g transform="translate(820,150)"><circle r="92" fill="${C.paper}" opacity=".93"/><circle r="92" fill="none" stroke="${C.gold}" stroke-width="4"/>
     <g transform="rotate(${wilt*55} -30 30)"><path d="M-40 40 Q-50 -40 30 -50 Q40 30 -40 40Z" fill="${mix(C.leaf,'#8B6A3A',wilt)}"/><path d="M-40 40 L25 -45" stroke="${mix('#2c7a4f','#5a4020',wilt)}" stroke-width="3"/></g></g>`:'';
   const body=`${gate}${shadow}${fig(x,y,1.3,{col:C.goldMan,pose:point?'wave':walk<1?'walk':'proud',ph:t*7,puff:.5})}`;
   return svg(world(st)+body,{s:lerp(1.35,1.0,wide),cx:lerp(lerp(200,300,io(walk)),480,wide),cy:lerp(560,410,wide)},leaf);},
 // ٣٦: ساعة رملية في السما وهو مديلها ضهره، نور من فوق وهو رافع راسه بغرور، فقاعة بجنة أكبر، وبعدين تتشرخ
 '36':(lt,t)=>{const hg=K(lt,W('36',2)-.2,1.2),light=K(lt,W('36',4)-.1,1.4),up=lt>=W('36',4)-.1,dream=K(lt,W('36',8)-.1,1.2,back),crack=K(lt,W('36',11)-.1,1.3,io);
   const st={...FULL,t,dark:.35};const x=300,y=720;
   let sand='';for(let i=0;i<14;i++){const p=((t*1.2+i/14)%1);sand+=`<circle cx="${190+Math.sin(i)*1.2}" cy="${200+p*48}" r="2.2" fill="${C.wheat}" opacity="${hg}"/>`;}
   const glass=`<g opacity="${hg}"><circle cx="190" cy="200" r="120" fill="url(#glow)" opacity=".35"/>
     <path d="M150 130 L230 130 L196 200 L230 270 L150 270 L184 200Z" fill="${C.paper}" opacity=".22" stroke="${C.paper}" stroke-width="4"/>
     <rect x="142" y="120" width="96" height="12" rx="4" fill="${C.trunk}"/><rect x="142" y="268" width="96" height="12" rx="4" fill="${C.trunk}"/>
     <path d="M${160+lt*1.2} 140 L${220-lt*1.2} 140 L190 192Z" fill="${C.wheat}"/><path d="M160 268 Q190 ${262-lt*2.6} 220 268Z" fill="${C.wheat}"/>${sand}</g>`;
   const beam=`<rect x="${x-110}" y="0" width="220" height="${y-40}" fill="url(#beam)" opacity="${.35*light}"/>`;
   const bub=dream>0?`<g transform="translate(640,250) scale(${.85*dream})"><circle cx="-150" cy="300" r="10" fill="${C.paper}" opacity=".8"/><circle cx="-115" cy="250" r="16" fill="${C.paper}" opacity=".85"/>
     <ellipse cx="0" cy="80" rx="190" ry="130" fill="${C.paper}" opacity=".95"/>
     <g clip-path="url(#bc)"><clipPath id="bc"><ellipse cx="0" cy="80" rx="180" ry="120"/></clipPath>
      <rect x="-180" y="-40" width="360" height="120" fill="#bfe3cf"/><rect x="-180" y="80" width="360" height="130" fill="#7cc48f"/>
      ${[-140,-90,-40,10,60,110,150].map((px,i)=>palm(px,110,.55,150,t,1,1,1,i+40)).join('')}
      <ellipse cx="0" cy="150" rx="150" ry="40" fill="${C.soil}"/>${vineRow(-120,120,170,.9,t,1,1,1,5)}
      <circle cx="120" cy="10" r="60" fill="url(#glow)"/></g>
     <path d="M-60 -40 L-30 20 L-50 60 L-10 110 L-30 160 L0 210" stroke="#1d2a24" stroke-width="${6*crack}" fill="none" opacity="${crack}" stroke-linejoin="bevel"/>
     <path d="M-30 20 L30 40 M-10 110 L50 120" stroke="#1d2a24" stroke-width="${4*crack}" fill="none" opacity="${crack}"/></g>`:'';
   const body=`${beam}${fig(x,y,1.3,{col:C.goldMan,pose:up?'lookup':'proud',dir:1,puff:up?.8:.5})}`;
   return svg(world(st)+body,{s:lerp(1.25,1.0,K(lt,W('36',11)-.3,2,io)),cx:lerp(380,480,K(lt,W('36',11)-.3,2,io)),cy:lerp(500,410,K(lt,W('36',11)-.3,2,io))},glass+bub);},
};

// ---- أدوات الجزء ٢ و٣ ----
const panel=(x,y,r,inner,k,id)=>k<=0?'':`<g transform="translate(${x},${y}) scale(${k})"><circle r="${r+10}" fill="${C.gold}" opacity=".9"/><circle r="${r}" fill="#123a2d"/>
  <clipPath id="${id}"><circle r="${r}"/></clipPath><g clip-path="url(#${id})">${inner}</g></g>`;
const frameDash=k=>`<rect x="16" y="16" width="928" height="788" rx="34" fill="none" stroke="${C.paper}" stroke-width="5" stroke-dasharray="22 16" opacity="${.65*k}"/>`;
function clouds(cx,k,t){if(k<=0)return '';let c='';for(let i=0;i<9;i++){const x=cx-260+i*65+Math.sin(t*.6+i)*10,y=120+rnd(i,2)*70-(1-k)*120;
  c+=`<ellipse cx="${x}" cy="${y}" rx="${80+rnd(i,3)*40}" ry="${40+rnd(i,4)*18}" fill="${i%2?'#1c2422':'#262f2c'}" opacity="${.92*k}"/>`;}
  return `<rect width="960" height="820" fill="#050a08" opacity="${.35*k}"/>${c}`;}
function bolts(cx,t,on){if(!on)return '';let b='';for(let i=0;i<3;i++){const ph=(t*1.7+i*.37)%1;if(ph>.18)continue;const x0=cx-180+i*170+rnd(Math.floor(t*1.7),i)*60;
  let d=`M${x0} 170`;let x=x0;for(let y=170;y<520;y+=45){x+=(rnd(i,y)-.5)*60;d+=` L${x} ${y}`;}
  b+=`<path d="${d}" stroke="#fff6c8" stroke-width="7" fill="none" filter="url(#soft)"/><path d="${d}" stroke="#fffbe6" stroke-width="3" fill="none"/>`;}
  const fl=((t*1.7)%1)<.12?.25:0;return b+`<rect width="960" height="820" fill="#fff" opacity="${fl}"/>`;}
const rain=(t,k,x0=0,w=960)=>{if(k<=0)return '';let r='';for(let i=0;i<70;i++){const x=x0+rnd(i,1)*w,y=((rnd(i,2)*820+t*700)%900)-60;r+=`<line x1="${x}" y1="${y}" x2="${x-8}" y2="${y+26}" stroke="#cfe3dc" stroke-width="2" opacity="${.45*k}"/>`;}return r;};
const kids=(x,y,k)=>[0,1,2].map(i=>fig(x+i*46,y,.55,{col:C.goldMan,op:k*.95,pose:'stand'})).join('');
const RUIN={...FULL,destroy:1,barren:0};

Object.assign(SCN,{
 // ٣٧: المؤمن بيرد، «أكفرت» الدهبي بيتخض، و«خلقك من تراب ثم من نطفة ثم سواك رجلا» في دايرة: تراب بيتجمع، نقطة، وبعدين إنسان كامل
 '37':(lt,t)=>{const tk=lt>=W('37',0)-.1&&lt<W('37',5),ak=lt>=W('37',5)-.1,stl=ak&&lt<W('37',5)+1.6;
   const pk=K(lt,W('37',6),1.2,back),dust_=K(lt,W('37',8)-.4,1.8),drop=K(lt,W('37',12)-.2,1),man=K(lt,W('37',14)-.1,1.2,io),full=K(lt,W('37',15)-.1,.8);
   let inner=`<rect x="-200" y="-200" width="400" height="400" fill="#123a2d"/><circle cx="0" cy="-120" r="160" fill="url(#glow)" opacity=".35"/>`;
   for(let i=0;i<60;i++){const fx=(rnd(i,1)-.5)*240,fy=-130+rnd(i,2)*60;const tx=(rnd(i,3)-.5)*170*(1-Math.abs(rnd(i,3)-.5)),ty=95-rnd(i,4)*38*(1-Math.abs((rnd(i,3)-.5)*2));
     const q=cl(dust_*1.4-rnd(i,5)*.4);inner+=`<circle cx="${lerp(fx,tx,io(q))}" cy="${lerp(fy,ty,io(q))}" r="4" fill="#B08A5A" opacity="${q*(1-.6*drop)}"/>`;}
   inner+=`<path d="M-95 100 Q0 ${100-60*dust_} 95 100Z" fill="#9C7A4E" opacity="${dust_*(1-.6*drop)}"/>`;
   if(drop>0){const dy=lerp(-40,30,man);inner+=`<g transform="translate(0,${dy}) scale(${(1-man)*drop})"><path d="M0 -34 Q26 4 0 22 Q-26 4 0 -34Z" fill="${C.riverL}"/><circle r="40" fill="url(#glow)" opacity=".6"/></g>`;}
   if(man>0){const L=320;inner+=`<g transform="translate(0,95) scale(.95)" stroke="${C.paper}" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-man)}">
     <path d="M0 -98 L0 -45 M0 -86 L-13 -50 M0 -86 L13 -50 M0 -45 L-8 0 M0 -45 L8 0"/></g><circle cx="0" cy="${95-121*.95}" r="${17*man}" fill="${C.paper}"/><circle cx="0" cy="40" r="${130*full}" fill="url(#glow)" opacity="${.5*full}"/>`;}
   const gx=330,bx=640,y=740;
   const body=`${fig(gx,y,1.25,{col:C.goldMan,pose:stl?'startle':'proud',puff:stl?0:.6})}${fig(bx,y,1.25,{col:C.blueMan,pose:ak?'point':tk?'talk':'stand',dir:-1})}`;
   return svg(world({...FULL,t,dark:.2+.35*pk})+body,{s:1.5,cy:600},panel(480,215,175,inner,pk,'p37'));},
 // ٣٨: «لكنا هو الله ربي» نور هادي من فوق على المؤمن / «ولا أشرك بربي أحدا» المال والأتباع والجنة بيبعدوا ويبهتوا، وهو رافع صباع واحد
 '38':(lt,t)=>{const light=K(lt,W('38',2)-.2,1.4),away=K(lt,W('38',5)-.1,2.6,io),one=lt>=W('38',7)-.1;const x=650,y=730;
   const items=[c=>sack(0,0,1),c=>chest(0,0,1),c=>fig(0,10,.6,{col:'#A7B3AD'}),c=>coins(0,0,6),c=>palm(0,30,.5,120,t,1,1,1,3),c=>fig(0,10,.6,{col:'#A7B3AD'})];
   let orb='';items.forEach((f,i)=>{const a=i/items.length*Math.PI*2+t*.5,r=lerp(190,620,away);orb+=`<g transform="translate(${x+Math.cos(a)*r},${y-170+Math.sin(a)*r*.45})" opacity="${.85*(1-away)*K(lt,W('38',0),.8)}">${f()}</g>`;});
   const beam=`<rect x="${x-120}" y="0" width="240" height="${y}" fill="url(#beam)" opacity="${.5*light}"/><circle cx="${x}" cy="0" r="${220*light}" fill="url(#glow)" opacity="${.6*light}"/>`;
   const tip=one?`<circle cx="${x+22*1.4}" cy="${y-150*1.4}" r="${10+3*Math.sin(t*6)}" fill="${C.paper}"/><circle cx="${x+22*1.4}" cy="${y-150*1.4}" r="60" fill="url(#glow)"/>`:'';
   return svg(world({...FULL,t,dark:.45})+beam+orb+fig(x,y,1.4,{col:C.blueMan,pose:one?'oneup':light>.3?'lookup':'humble'})+tip,{s:1.25,cy:560});},
 // ٣٩: فلاش باك بلون قديم: لحظة دخوله جنته، واللي كان المفروض يقوله (نسخة منوّرة منه متواضعة)، وخيوط نور من كل الجنة لفوق (لا قوة إلا بالله) / بعدين الحاضر: «أقل منك مالا وولدا»
 '39':(lt,t)=>{const cut=W('39',12)-.3;
   const fb=()=>{const walk=cl((lt-W('39',0))/(W('39',3)-W('39',0)+.4));const x=lerp(-10,255,io(walk)),y=700;const should=K(lt,W('39',4)-.1,1.2),thr=K(lt,W('39',8)-.1,2.2,io);
     const gate=`<g transform="translate(255,700)"><path d="M-80 0 L-80 -150 Q0 -230 80 -150 L80 0" stroke="${C.trunkD}" stroke-width="14" fill="none"/></g>`;
     let th='';const pts=[[70,300],[150,280],[235,272],[320,276],[620,276],[705,272],[790,280],[875,300],[200,500],[300,500],[650,500],[760,500],[40,420],[925,420]];
     pts.forEach(([px,py],i)=>{const L=py*thr;th+=`<line x1="${px}" y1="${py}" x2="${px}" y2="${py-L}" stroke="${C.paper}" stroke-width="2.5" opacity="${.75*thr}"/><circle cx="${px}" cy="${py-L}" r="3" fill="${C.paper}" opacity="${thr}"/>`;});
     const ghost=should>0?`<g opacity="${should}"><circle cx="${x+5}" cy="${y-80}" r="120" fill="url(#glow)" opacity=".55"/>${fig(x,y,1.3,{col:'#FFF1C4',pose:'lookup'})}</g>`:'';
     return svg(world({...FULL,t})+gate+th+fig(x,y,1.3,{col:C.goldMan,pose:walk<1?'walk':'proud',ph:t*7,puff:.5,op:1-.65*should})+ghost,
       {s:1.3,cx:lerp(200,330,io(walk)),cy:560,sat:.45,sepia:.9},frameDash(1));};
   const now=()=>{const q=lt-cut,ana=lt>=W('39',14)-.1,mal=K(lt,W('39',17)-.1,1.2,back),wal=K(lt,W('39',18)-.1,1.2,back);const gx=330,bx=640,y=740;
     return svg(world({...FULL,t,dark:.2})+`${coins(gx+80,y-4,Math.round(16*mal))}${coins(bx-80,y-4,Math.round(3*mal))}${kids(gx-170,y,wal)}
       ${fig(gx,y,1.25,{col:C.goldMan,pose:'proud',puff:.6})}${fig(bx,y,1.25,{col:C.blueMan,pose:ana?'humble':'talk',dir:-1})}`,{s:1.45,cy:610});};
   if(lt<cut)return fb();const k=io(cl((lt-cut)/.7));return k>=1?now():[{svg:fb(),o:1},{svg:now(),o:k}];},
 // ٤٠ (تحذير لسه ماحصلش، فالكادر بإطار متقطع): «يؤتين خيرا من جنتك» جنة صغيرة منوّرة للمؤمن / «ويرسل عليها حسبانا من السماء» سحاب وصواعق على جنة الدهبي / «صعيدا زلقا» أرض ملسا جرداء بتلمع
 '40':(lt,t)=>{const bg=K(lt,W('40',3)-.2,2,back),pan=K(lt,W('40',7)-.3,1.6,io),cl_=K(lt,W('40',7),1.6),storm=lt>=W('40',9)-.1&&lt<W('40',12)+.3,dest=K(lt,W('40',9),3,io),bar=K(lt,W('40',12)-.1,1.6,io),
   shine=cl((lt-W('40',14)+.1)/1.6);
   const st={...FULL,t,bg,bgx:800,bgy:705,destroy:dest,barren:bar,dark:.1};
   const sh=shine>0&&shine<1?`<rect x="${lerp(40,560,shine)}" y="440" width="60" height="200" fill="#fff" opacity=".35" transform="skewX(-25)"/>`:'';
   const blue=fig(860,745,1.1,{col:C.blueMan,pose:bg>.4?'lookup':'stand',dir:-1,op:1-pan});
   return svg(world(st)+clouds(300,cl_,t)+rain(t,cl_*(storm?1:.4),20,600)+bolts(300,t,storm)+sh,
     {s:lerp(1.45,1.25,pan),cx:lerp(760,290,pan),cy:lerp(600,470,pan),sat:lerp(1,.85,dest),front:blue},frameDash(1));},
 // ٤١ (لسه تحذير): «أو يصبح ماؤها غورا» النهر بينشف ويغور، وفي القطاع المية نازلة لتحت / «فلن تستطيع له طلبا» بيحفر ومش طايلها
 '41':(lt,t)=>{const dr=K(lt,W('41',3)-.2,2.2,io),dig=cl((lt-W('41',4))/(W('41',7)-W('41',4)+.6)),give=lt>=W('41',7)+.4;
   const sx=640,sy=430;let inner=`<rect x="-200" y="-200" width="400" height="400" fill="#123a2d"/>`;
   ['#6e5536','#5c4529','#4a361f','#3a2a17','#2b1f10'].forEach((c,i)=>{inner+=`<rect x="-200" y="${-120+i*64}" width="400" height="64" fill="${c}"/>`;});
   inner+=`<rect x="-200" y="-200" width="400" height="80" fill="#2F7A55"/>`;
   const wy=lerp(-112,170,dr),hy=lerp(-120,-120+150*dig,1);
   inner+=`<rect x="-16" y="-120" width="32" height="${150*dig}" fill="#1b130a"/>`;
   inner+=`<path d="M-70 ${wy} Q0 ${wy-18} 70 ${wy} Q60 ${wy+26} 0 ${wy+30} Q-60 ${wy+26} -70 ${wy}Z" fill="${C.river}"/><path d="M0 ${wy+40} L0 ${wy+80} M-12 ${wy+66} L0 ${wy+80} L12 ${wy+66}" stroke="${C.riverL}" stroke-width="5" fill="none" opacity="${dr>0&&dr<1?.9:0}"/>`;
   inner+=fig(-45,-120,.95,{col:C.goldMan,pose:give?'startle':dig>0?'dig':'stand',dir:1});
   const st={...FULL,t,drain:dr,dark:.1};
   return svg(world(st),{s:1.35,cx:420,cy:560,sat:lerp(1,.7,dr)},frameDash(1)+panel(sx,sy,215,inner,K(lt,W('41',2)-.3,1,back),'p41'));},
 // ٤٢ (وقع فعلًا): «وأحيط بثمره» العاصفة والجنة بتتهد / «يقلب كفيه» ندم وحسرة / «خاوية على عروشها» العرايش واقعة على بعضها / «يا ليتني» راكع ندمان
 '42':(lt,t)=>{const hit=K(lt,W('42',0)-.2,3.2,io),storm=lt<W('42',2)+.8,close=lt>=W('42',3)-.2&&lt<W('42',9)-.2,ruin=lt>=W('42',9)-.2&&lt<W('42',13)-.2,kneel=lt>=W('42',13)-.2;
   const sat=lerp(1,.8,hit);const st={...FULL,t,destroy:hit,dark:.15};
   if(!close&&!ruin&&!kneel)return svg(world(st)+clouds(480,1-cl((lt-W('42',2))/1.2),t)+rain(t,storm?1:0)+bolts(480,t,storm),{s:1.1,cy:470,sat,front:fig(480,730,1.1,{col:C.goldMan,pose:'startle'})});
   if(close){const sp=K(lt,W('42',7)-.1,2.4);let lost='';for(let i=0;i<6;i++){const k=cl(sp*1.4-i*.12);lost+=`<g opacity="${1-k}" transform="translate(${300+i*70+k*(i%2?60:-60)},${730+k*60})">${i%2?sack(0,0,.8):coins(0,0,5,.8)}</g>`;}
     return svg(world({...RUIN,t,dark:.3})+lost,{s:1.6,cy:600,sat:.8,front:fig(480,740,1.5,{col:C.goldMan,pose:'regret',flip:Math.sin(t*5)})});}
   if(ruin){const q=cl((lt-W('42',9))/(W('42',13)-W('42',9)));return svg(world({...RUIN,t})+dust(t,40,.5),{s:1.35,cx:lerp(250,710,io(q)),cy:530,sat:.8});}
   const up=K(lt,W('42',15)-.1,1.6);return svg(world({...RUIN,t,dark:.35})+`<rect x="400" y="0" width="160" height="700" fill="url(#beam)" opacity="${.2*up}"/>`+dust(t,30,.4),{s:1.5,cy:600,sat:.8,front:fig(480,740,1.5,{col:C.goldMan,pose:up>.3?'lookup':'kneel'})});},
 // ٤٣: «ولم تكن له فئة ينصرونه» الأتباع بيدّوله ضهرهم ويمشوا / «وما كان منتصرا» بيحاول يقوم ويقع، والكاميرا تبعد فيبان لوحده في الخراب
 '43':(lt,t)=>{const app=K(lt,W('43',3)-.3,.8),go=cl((lt-W('43',4))/3.4),tryk=lt>=W('43',8)-.1&&lt<W('43',10)+.4,wide=K(lt,W('43',9),2.6,io);
   let fol='';for(let i=0;i<6;i++){const side=i%2?1:-1,bx=480+side*(110+Math.floor(i/2)*70),x=bx+side*go*420;
     fol+=fig(x,705-Math.floor(i/2)*12,.85,{col:'#A7B3AD',op:app*(1-go*.9),pose:go>0?'walk':'stand',dir:side,ph:t*7+i});}
   return svg(world({...RUIN,t,dark:.3})+fol+dust(t,30,.4),{s:lerp(1.5,1.0,wide),cy:lerp(590,410,wide),sat:.8,front:fig(480,730,1.2,{col:C.goldMan,pose:tryk?'startle':'kneel'})});},
 // ٤٤: «هنالك الولاية لله الحق» نور فجر على الخراب (رمز) / «خير ثوابا» جنة المؤمن منوّرة / «وخير عقبا» طريق نور والمؤمن ماشي فيه
 '44':(lt,t)=>{const dawn=K(lt,W('44',0),3.2,io),th=K(lt,W('44',4)-.2,1.6,back),road=K(lt,W('44',7)-.2,1.6,io),walk=cl((lt-W('44',7))/3.4);
   const sky=`<circle cx="480" cy="${330}" r="${200+380*dawn}" fill="url(#sun)" opacity="${.9*dawn}"/>${(()=>{let r='';for(let i=0;i<14;i++){const a=Math.PI+i*Math.PI/13;r+=`<path d="M480 330 L${480+Math.cos(a-.04)*900*dawn} ${330+Math.sin(a-.04)*900*dawn} L${480+Math.cos(a+.04)*900*dawn} ${330+Math.sin(a+.04)*900*dawn}Z" fill="${C.paper}" opacity="${.12*dawn}"/>`;}return r;})()}`;
   const path_=`<path d="M455 335 L505 335 L${480+170*road} 820 L${480-170*road} 820Z" fill="${C.paper}" opacity="${.35*road}"/>`;
   const bx=lerp(560,490,io(walk)),by=lerp(780,520,io(walk)),bs=lerp(1.2,.55,io(walk));
   return svg(world({...RUIN,t})+sky+path_,
     {s:lerp(1.25,1.0,dawn),cy:lerp(480,410,dawn),sat:lerp(.8,1,dawn),front:blueGarden(780,690,th,t)+fig(road>0?bx:780,road>0?by:740,road>0?bs:1.1,{col:C.blueMan,pose:road>0?'walk':'lookup',ph:t*6,op:th})});},
});

const LY=(r,o)=>Array.isArray(r)?r.map(x=>({svg:x.svg,o:x.o*o})):[{svg:r,o}];
function sceneAt(t){
  if(t<INTRO)return LY(SCN.i(t-INTRO,t),out3(cl(t/INTRO)));
  for(let i=0;i<=LAST;i++){const s=seg[i],lt=t-s.start,end=s.start+s.dur;
    if(i<LAST&&t>=end&&t<seg[i+1].start+XF){const k=io(cl((t-end)/(seg[i+1].start+XF-end)));
      return [...LY(SCN[s.a](lt,t),1),...LY(SCN[seg[i+1].a](t-seg[i+1].start,t),k)];}
    if(t>=s.start&&(i===LAST||t<end))return LY(SCN[s.a](lt,t),1);}
  return LY(SCN[ORDER[LAST]](t-seg[LAST].start,t),1);}

// ---- الكفر: node render.js <dir> 30 --cover → export/...-COVER.png (1080×1920) ----
if(process.argv.includes('--cover')){(async()=>{
  const t=3.2;const lush=world({...FULL,t}),ruin=ruinWorld({...FULL,t,destroy:1});
  const split=`<clipPath id="cl"><polygon points="0,0 700,0 300,820 0,820"/></clipPath><clipPath id="cr"><polygon points="700,0 960,0 960,820 300,820"/></clipPath>`;
  const art=`<svg viewBox="0 0 960 820">${DEFS}${split}<g transform="translate(480,410) scale(1.32) translate(-480,-508)"><g clip-path="url(#cl)">${lush}</g><g clip-path="url(#cr)">${ruin}</g></g>
    <path d="M700 0 L300 820" stroke="${C.paper}" stroke-width="16" opacity=".35" filter="url(#soft)"/><path d="M700 0 L300 820" stroke="${C.gold}" stroke-width="4"/>
    <ellipse cx="480" cy="760" rx="150" ry="36" fill="url(#spot)"/><circle cx="480" cy="640" r="190" fill="url(#spot)" opacity=".55"/>${fig(480,760,1.5,{col:C.goldMan,pose:'proud',puff:.8})}</svg>`;
  const html=`<!doctype html><html dir="rtl"><meta charset="utf-8"><link rel="stylesheet" href="../../brand/base.css"><style>
  @font-face{font-family:Ruqaa;src:url(../../brand/ArefRuqaa-700.woff2)}@font-face{font-family:Kufi;src:url(../../brand/ReemKufi-500.woff2)}
  body{margin:0;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(120% 70% at 50% 35%,#164a39 0%,#0B2B22 70%)}
  .top{position:absolute;top:150px;left:0;right:0;text-align:center}
  .k{font-family:Kufi;font-size:52px;color:#D9B45A;letter-spacing:2px}
  .t{font-family:Ruqaa;font-size:150px;line-height:1.25;color:#F3EEDC;margin-top:10px;text-shadow:0 6px 30px rgba(0,0,0,.45)}
  .h{font-family:Kufi;font-size:50px;color:#A8D5BA;margin-top:22px;word-spacing:10px}
  .h b{color:#D9B45A;font-weight:500}
  .art{position:absolute;top:640px;left:50px;width:980px;height:837px;border-radius:48px;overflow:hidden;box-shadow:0 0 0 3px rgba(217,180,90,.55),0 30px 90px rgba(0,0,0,.5)}
  .art svg{width:100%;height:100%;display:block}
  .bot{position:absolute;top:1545px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:22px}
  .s{font-family:Kufi;font-size:46px;color:#F3EEDC;word-spacing:8px}
  .lg{display:flex;align-items:center;gap:18px}.lg img{width:84px}.lg span{font-family:Ruqaa;font-size:68px;color:#F3EEDC}
  </style><body><div class="top"><div class="k">قصةٌ من القرآن</div><div class="t">صاحبُ الجنتين</div><div class="h">نعمة.. <b>وغرور</b>.. ونهاية</div></div>
  <div class="art">${art}</div>
  <div class="bot"><div class="s">سورة الكهف · الآيات ٣٢ – ٤٤</div><div class="lg"><img src="../../brand/icon-on-dark.svg"><span>تدبُّر</span></div></div></body></html>`;
  fs.writeFileSync(path.join(R,'cover.html'),html);
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
  await pg.goto('file://'+path.join(R,'cover.html'));await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(300);
  fs.mkdirSync(path.join(EP,'export'),{recursive:true});
  await pg.screenshot({path:path.join(EP,'export','tadabbur-ep02-sahib-aljannatayn-COVER.png')});await b.close();console.log('COVER OK');})();}
else (async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 await pg.goto('file://'+path.join(R,'page.html'));await pg.evaluate(h=>{document.querySelector('#hdr .a').textContent=h;},HDR);await pg.evaluate(()=>document.fonts.ready);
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
    const m=plain?null:meanAt(s.a,lt);
    st={ayahText:txt,ayahMark:MARK[s.a],active:act,plain,ayahOpacity:cl(lt/0.35)*cl((s.dur+GAP-lt)/0.3+0.0001),
        meanWord:m?m.word:'',meanText:m?m.text:'',meanSrc:m?m.src+PENDING:'',layers:sceneAt(t),outro:false};
    if(!plain){await pg.evaluate(x=>setState(x),st);const rb=await pg.evaluate(()=>readBack());
     if(!verified[s.a]){if(rb.ayah!==ay[s.a])fail=`آية ${s.a}: النص المعروض مختلف عن ayat.json`;verified[s.a]=true;}
     if(m&&!verified[s.a+'|'+m.word]){if(rb.mean!==m.text)fail=`آية ${s.a}: معنى «${m.word}» مختلف عن المصدر`;verified[s.a+'|'+m.word]=true;}
     if(fail)break;}}}
  await pg.evaluate(x=>setState(x),st);
  const still=STILLS||pick;
  await pg.screenshot({path:path.join(out,still?`still-${String(f).padStart(5,'0')}.png`:`f${String(f).padStart(5,'0')}.jpg`),type:still?'png':'jpeg',quality:still?undefined:92});
  if(f%150===0)console.log('frame',f,'/',N);}
 await b.close();
 if(fail){console.error('STOP:',fail);process.exit(2);}
 console.log('VERIFY OK:',Object.keys(verified).join(','),'TOTAL',TOTAL.toFixed(2));
})();
