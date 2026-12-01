// مشاهد الحلقة 1 (SVG 960×900). كل مشهد دالة في t من 0 لـ1 (تقدّم المشهد) عشان الريندر بعدين.
// قواعد الرسم (ACCURACY-RULES §4): شخصيات عصوية من غير ملامح، المصحف كتاب منوّر من غير كتابة،
// الغيب والآخرة بالرمز (نور، أفق، ستارة)، ومفيش أي نص عربي ممكن يتقري كآية.
const C={forest:'#0B2B22',emd:'#0F4D3A',em:'#1F7A5A',leaf:'#4FA77F',mint:'#A8D5BA',paper:'#F3EEDC',gold:'#D9B45A',night:'#0A1F2A'};
const W=960,H=900;
const lerp=(a,b,t)=>a+(b-a)*t, clamp=t=>Math.max(0,Math.min(1,t)), ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;

// شخصية عصوية (pose: walk | stand | arms | ruku | sujood-free) — من غير وش
function fig(x,y,s=1,o={}){const ph=o.ph||0,pose=o.pose||'walk',col=o.col||C.mint,sw=o.sw||7;
  const a=pose==='walk'?Math.sin(ph)*16:0;
  let arms,body,legs,head=[0,-118];
  if(pose==='ruku'){ // ركوع: الضهر مفرود أفقي
    head=[72,-50];body=`<line x1="0" y1="-50" x2="52" y2="-50"/>`;
    arms=`<line x1="44" y1="-50" x2="14" y2="-24"/>`;legs=`<line x1="0" y1="-50" x2="-4" y2="0"/><line x1="0" y1="-50" x2="8" y2="0"/>`;
  }else{
    body=`<line x1="0" y1="-98" x2="0" y2="-45"/>`;
    arms=pose==='arms'?`<line x1="0" y1="-85" x2="-40" y2="-130"/><line x1="0" y1="-85" x2="40" y2="-130"/>`
        :pose==='give'?`<line x1="0" y1="-85" x2="-16" y2="-58"/><line x1="0" y1="-85" x2="46" y2="-78"/>`
        :`<line x1="0" y1="-85" x2="${-16-a/2}" y2="-58"/><line x1="0" y1="-85" x2="${16+a/2}" y2="-60"/>`;
    legs=`<line x1="0" y1="-45" x2="${-a-(pose==='walk'?0:10)}" y2="0"/><line x1="0" y1="-45" x2="${a+(pose==='walk'?0:10)}" y2="0"/>`;
  }
  return `<g transform="translate(${x},${y}) scale(${s})" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" fill="none" opacity="${o.op??1}">
<circle cx="${head[0]}" cy="${head[1]}" r="17" fill="${col}" stroke="none"/>${body}${arms}${legs}</g>`}

// كتاب منوّر من غير أي كتابة
const book=(x,y,s=1,op=1)=>`<g transform="translate(${x},${y}) scale(${s})" opacity="${op}">
<path d="M-110 20 L0 40 L110 20 L110 -70 L0 -50 L-110 -70Z" fill="${C.paper}"/>
<path d="M0 -50 L0 40" stroke="${C.gold}" stroke-width="5"/><path d="M-110 20 L0 40 L110 20" stroke="${C.gold}" stroke-width="6" fill="none"/></g>`;
const scroll=(x,y,s=1,op=1)=>`<g transform="translate(${x},${y}) scale(${s})" opacity="${op}">
<rect x="-50" y="-70" width="100" height="140" rx="6" fill="${C.paper}"/><rect x="-62" y="-80" width="124" height="18" rx="9" fill="${C.gold}"/><rect x="-62" y="62" width="124" height="18" rx="9" fill="${C.gold}"/></g>`;

const defs=`<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.forest}"/><stop offset="1" stop-color="${C.emd}"/></linearGradient>
<linearGradient id="nightsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.night}"/><stop offset="1" stop-color="${C.forest}"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${C.paper}" stop-opacity=".95"/><stop offset=".35" stop-color="${C.gold}" stop-opacity=".45"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
<radialGradient id="softglow"><stop offset="0" stop-color="${C.gold}" stop-opacity=".55"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
<linearGradient id="horizon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.gold}" stop-opacity="0"/><stop offset=".7" stop-color="${C.gold}" stop-opacity=".55"/><stop offset="1" stop-color="${C.paper}" stop-opacity=".9"/></linearGradient>
<filter id="blur"><feGaussianBlur stdDeviation="22"/></filter><filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
const svg=(body,bg='url(#sky)')=>`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${defs}<rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;

// ١) الٓمٓ: حروف مفردة بتطفو زي نجوم، وبعدين بتتحول لسطور نور مجردة (صفحة كتاب من غير أي كلام يتقري)
function s1(t=1){const letters='ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
  const k=ease(clamp((t-.35)/.5)),k2=ease(clamp((t-.6)/.4));let b='';
  letters.forEach((L,i)=>{const sx=60+((i*137)%840),sy=70+((i*251)%560);
    const tx=480+((i%5)-2)*40,ty=420+((i%3)-1)*30;
    const x=lerp(sx,tx,k),y=lerp(sy,ty,k),op=clamp(1-k*1.6);
    b+=`<text x="${x}" y="${y}" font-family="Kufi" font-size="${lerp(40,30,k)}" fill="${C.paper}" opacity="${op*.85}" text-anchor="middle">${L}</text>`;
    b+=`<circle cx="${x}" cy="${y-12}" r="${lerp(3,0,k)}" fill="${C.gold}"/>`;});
  // سطور نور مجردة (مش حروف)
  for(let r=0;r<5;r++){const w=lerp(0,440,clamp(k2*1.3-r*.15)),x0=480-w/2,y0=310+r*56;
    b+=`<rect x="${x0}" y="${y0}" width="${w}" height="12" rx="6" fill="${C.gold}" opacity="${.8*k2}" filter="url(#blur6)"/><rect x="${x0}" y="${y0+3}" width="${w}" height="6" rx="3" fill="${C.paper}" opacity="${k2}"/>`;}
  b=`<circle cx="480" cy="410" r="${lerp(120,330,k)}" fill="url(#softglow)" opacity="${.4+.5*k}"/>`+b;
  return svg(b,'url(#nightsky)')}

// ٢) ذلك الكتاب: كتاب منوّر فوق تل، ضباب الشك بيتبدد، والمتقين ماشيين ناحية النور
function s2(t=1){let b=`<circle cx="480" cy="300" r="330" fill="url(#glow)"/>`;
  b+=`<g>${[[120,240],[830,190],[200,470],[780,430],[90,380]].map(([x,y],i)=>`<ellipse cx="${x+(x<480?-1:1)*t*90}" cy="${y}" rx="${130-i*8}" ry="44" fill="#9aa9a2" opacity="${.35*(1-t*.7)}" filter="url(#blur)"/>`).join('')}</g>`;
  b+=`<path d="M0 560 Q480 330 960 560 L960 900 L0 900Z" fill="${C.em}"/><path d="M0 660 Q480 530 960 660 L960 900 L0 900Z" fill="${C.emd}"/>`;
  b+=book(480,330,1);
  b+=[[240,830,.95,0],[370,805,.85,1.4],[600,810,.9,2.6],[720,835,1,.7]].map(([x,y,s,p])=>fig(x+(480-x)*t*.12,y,s,{ph:p+t*8})).join('');
  return svg(b)}

// ٣أ) الإيمان بالغيب: أفق ورا ستارة نور، والشخصية ماشية بثقة
function s3a(t=1){let b=`<rect x="0" y="0" width="960" height="600" fill="url(#horizon)" opacity=".35"/>`;
  for(let i=0;i<9;i++)b+=`<rect x="${60+i*100}" y="80" width="70" height="520" rx="35" fill="${C.paper}" opacity="${.05+.03*(i%3)}" filter="url(#blur6)"/>`; // ستارة
  b+=`<rect x="0" y="560" width="960" height="40" fill="${C.gold}" opacity=".25" filter="url(#blur)"/>`;
  b+=`<path d="M0 600 L960 600 L960 900 L0 900Z" fill="${C.emd}"/><path d="M380 900 L460 600 L500 600 L580 900Z" fill="${C.em}" opacity=".7"/>`;
  b+=fig(lerp(470,485,t),lerp(860,800,t),lerp(1.15,.95,t),{ph:t*10});
  return svg(b)}
// ٣ب) الصلاة في مواقيتها: صف مستقيم، والشمس بتتحرك فوقهم
function s3b(t=1){const sx=lerp(140,820,t),sy=230-Math.sin(t*Math.PI)*120;
  let b=`<circle cx="${sx}" cy="${sy}" r="150" fill="url(#softglow)"/><circle cx="${sx}" cy="${sy}" r="46" fill="${C.paper}" opacity=".9"/>`;
  b+=`<path d="M${sx-60} ${sy} A 340 200 0 0 1 ${sx+60} ${sy}" fill="none"/>`;
  b+=`<path d="M0 680 L960 680 L960 900 L0 900Z" fill="${C.em}"/><path d="M0 680 L960 680" stroke="${C.gold}" stroke-width="3" opacity=".6"/>`;
  const pose=(t*4%2)<1?'stand':'ruku';
  for(let i=0;i<6;i++)b+=fig(170+i*124,680,.95,{pose});
  return svg(b)}
// ٣ج) الإنفاق: إيد بتمد نور لإيد تانية
function s3c(t=1){const k=ease(clamp(t));let b=`<circle cx="480" cy="470" r="260" fill="url(#softglow)" opacity=".6"/>`;
  b+=`<path d="M0 700 L960 700 L960 900 L0 900Z" fill="${C.emd}"/>`;
  b+=fig(330,700,1.6,{pose:'give'})+fig(650,700,1.6,{pose:'stand'});
  const ox=lerp(410,560,k);b+=`<circle cx="${ox}" cy="${700-1.6*78}" r="34" fill="url(#glow)"/><circle cx="${ox}" cy="${700-1.6*78}" r="12" fill="${C.paper}"/>`;
  return svg(b)}

// ٤) ما أنزل إليك وما أنزل من قبلك + الآخرة: كتب وصحف منوّرة من بعيد لقريب، وطريق لأفق منوّر
function s4(t=1){let b=`<rect x="0" y="0" width="960" height="520" fill="url(#horizon)" opacity=".6"/><ellipse cx="480" cy="520" rx="420" ry="60" fill="${C.paper}" opacity=".5" filter="url(#blur)"/>`;
  b+=`<path d="M0 520 L960 520 L960 900 L0 900Z" fill="${C.emd}"/><path d="M300 900 L470 520 L490 520 L660 900Z" fill="${C.em}"/>`;
  const items=[[140,200,.45,'s'],[300,150,.5,'s'],[820,190,.45,'s'],[660,140,.55,'s'],[480,250,.75,'b']];
  items.forEach(([x,y,s,k],i)=>{const op=clamp(t*1.6-i*.15);b+=`<circle cx="${x}" cy="${y}" r="${90*s+30}" fill="url(#softglow)" opacity="${op}"/>`+(k==='s'?scroll(x,y,s,op):book(x,y,s,op));});
  b+=fig(480,880,1.25,{pose:'stand'});
  return svg(b)}

// ٥) أولئك على هدى… المفلحون: الشخصيات على طريق ونور فوقها، لحد أرض خضرا منوّرة ودراعاتهم مفرودة
function s5(t=1){const arrive=t>.6;let b=`<circle cx="480" cy="${lerp(380,260,t)}" r="300" fill="url(#glow)" opacity=".7"/>`;
  b+=`<path d="M0 560 Q480 470 960 560 L960 900 L0 900Z" fill="${C.leaf}"/><path d="M0 650 Q480 590 960 650 L960 900 L0 900Z" fill="${C.em}"/>`;
  b+=`<path d="M380 900 Q470 700 480 560 Q490 700 580 900Z" fill="${C.paper}" opacity=".18"/>`;
  b+=[[330,760,1],[430,800,1.05],[540,790,1],[640,770,.95]].map(([x,y,s],i)=>fig(x,y,s,arrive?{pose:'arms'}:{ph:t*10+i})).join('');
  for(let i=0;i<14;i++)b+=`<circle cx="${80+i*62}" cy="${600+((i*53)%120)}" r="4" fill="${C.paper}" opacity=".5"/>`;
  return svg(b)}

module.exports={C,fig,book,scenes:{'1':s1,'2':s2,'3a':s3a,'3b':s3b,'3c':s3c,'4':s4,'5':s5}};
