const G='#e6c068';
function holesMask(b){const h=[...document.querySelectorAll('.name,.sub,h1,.tags')].map(e=>{const r=e.getBoundingClientRect(),p=26;return `<rect x="${r.left-b.left-p}" y="${r.top-b.top-p}" width="${r.width+2*p}" height="${r.height+2*p}" rx="28" fill="#000"/>`}).join('');
return `<filter id="bl"><feGaussianBlur stdDeviation="12"/></filter><mask id="hm"><rect width="100%" height="100%" fill="#fff"/><g filter="url(#bl)">${h}</g></mask>`}
function layer(inner,defs=''){const bg=document.querySelector('.bg'),b=bg.getBoundingClientRect();
bg.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;inset:0" width="${b.width}" height="${b.height}"><defs>${holesMask(b)}${defs}</defs><g mask="url(#hm)">${inner}</g></svg>`)}
const BG={
1(){let d='M0 478 H1640 V624 H0Z';for(let x=0;x<1640;x+=80)d+=`M${x+14} 624 V532 A40 40 0 0 1 ${x+40} 492 A40 40 0 0 1 ${x+66} 532 V624Z`;
 let dome='';for(let x=40;x<1640;x+=160)dome+=`<path d="M${x-26} 478 A26 24 0 0 1 ${x+26} 478Z"/><path d="M${x} 454 V444"/>`;
 const min=(x,top)=>`<path d="M${x-7} 478 V${top+60} H${x+7} V478Z M${x-11} ${top+60} H${x+11} V${top+66} H${x-11}Z M${x-5} ${top+60} V${top+20} H${x+5} V${top+60}Z M${x-9} ${top+20} H${x+9} V${top+26} H${x-9}Z M${x-5} ${top+20} L${x} ${top} L${x+5} ${top+20}Z"/>`;
 layer(`<g fill="#fff" fill-opacity=".04" stroke="${G}" stroke-opacity=".13" stroke-width="1.2"><path fill-rule="evenodd" d="${d}"/>${dome}${min(110,290)}${min(1560,270)}${min(1470,330)}</g>`)},
2(){const t=(x,y)=>`<path d="M${x-24} ${y} L${x} ${y-24} L${x+24} ${y}Z M${x} ${y-24} V${y-32} M${x-6} ${y} L${x} ${y-10} L${x+6} ${y}"/>`;
 layer(`<rect width="100%" height="100%" fill="url(#tn)"/>`,`<pattern id="tn" width="80" height="70" patternUnits="userSpaceOnUse"><g fill="#fff" fill-opacity=".025" stroke="${G}" stroke-opacity=".1" stroke-width="1.1">${t(20,32)}${t(60,67)}${t(60,-3)}</g></pattern>`)},
3(){const cx=1650,cy=312;let s=[300,288,210,200,120,60,40].map(r=>`<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join('');
 for(let i=0;i<20;i++){const a=i*Math.PI/10,P=(r,o=0)=>`${(cx+r*Math.cos(a+o)).toFixed(1)} ${(cy+r*Math.sin(a+o)).toFixed(1)}`;s+=`<path d="M${P(212)} Q${P(250,-.12)} ${P(286)} Q${P(250,.12)} ${P(212)}Z"/><circle cx="${(cx+160*Math.cos(a)).toFixed(1)}" cy="${(cy+160*Math.sin(a)).toFixed(1)}" r="14"/><circle cx="${(cx+168*Math.cos(a)).toFixed(1)}" cy="${(cy+168*Math.sin(a)).toFixed(1)}" r="11" fill="#163f2e" stroke="none"/>`}
 for(let i=0;i<8;i++){const a=i*Math.PI/4;s+=`<path d="M${cx} ${cy} L${(cx+120*Math.cos(a+.2)).toFixed(1)} ${(cy+120*Math.sin(a+.2)).toFixed(1)} M${cx} ${cy} L${(cx+120*Math.cos(a-.2)).toFixed(1)} ${(cy+120*Math.sin(a-.2)).toFixed(1)}"/>`}
 const c2=(x,y,k)=>s.replaceAll(`cx="${cx}"`,`cx="${x}"`);
 layer(`<g fill="none" stroke="${G}" stroke-opacity=".12" stroke-width="1.3">${s}</g><g transform="translate(-1650 312) " fill="none" stroke="${G}" stroke-opacity=".08" stroke-width="1.3">${s}</g>`)},
4(){const cx=500,cy=445;let s='';for(let i=0;i<7;i++){const rx=330+i*130,o=(.16-i*.018).toFixed(3);s+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx*.24}" stroke-opacity="${o}"/>`;const a=-0.5+i*0.9;s+=`<circle cx="${(cx+rx*Math.cos(a)).toFixed(1)}" cy="${(cy+rx*.24*Math.sin(a)).toFixed(1)}" r="3" fill="${G}" fill-opacity="${o*2}" stroke="none"/>`}
 layer(`<g fill="none" stroke="${G}" stroke-width="1.3">${s}</g>`)},
5(){const L=(x,len,sc=1)=>{const y=len;return `<g transform="translate(${x} 0) scale(${sc})"><path d="M0 0 V${y}"/><path d="M-10 ${y+12} L0 ${y} L10 ${y+12}Z"/><path d="M-12 ${y+12} H12 L16 ${y+40} L8 ${y+58} H-8 L-16 ${y+40}Z"/><path d="M-6 ${y+20} V${y+50} M6 ${y+20} V${y+50} M0 ${y+20} V${y+52}"/><path d="M-8 ${y+58} L0 ${y+70} L8 ${y+58}"/></g>`};
 const col=(x)=>`<path d="M${x-12} 624 V140 H${x+12} V624 M${x-20} 140 H${x+20} V128 H${x-20}Z M${x-16} 128 Q${x} 104 ${x+16} 128"/>`;
 layer(`<g fill="#fff" fill-opacity=".03" stroke="${G}" stroke-opacity=".16" stroke-width="1.3">${L(120,40)}${L(800,24,.8)}${L(1000,56)}${L(1200,30,.85)}${L(1420,60)}${L(1560,20,.8)}${col(40)}${col(1600)}</g>`)},
6(){const palm=(x,h,sc=1)=>{let s=`<path d="M${x} 600 Q${x+8} ${600-h/2} ${x+4} ${600-h}"/>`;for(const [dx,dy] of [[-40,8],[-34,-14],[38,6],[34,-16],[-6,-26],[10,-24]])s+=`<path d="M${x+4} ${600-h} Q${x+4+dx*.5} ${600-h+dy-14} ${x+4+dx} ${600-h+dy}"/>`;return s};
 const mt=`<path d="M1180 600 C1300 560 1360 470 1470 462 C1560 470 1600 540 1640 560 V600Z"/><path d="M1466 462 V416 H1476 V462Z M1462 416 H1480"/>`;
 layer(`<g fill="#fff" fill-opacity=".035" stroke="${G}" stroke-opacity=".14" stroke-width="1.3"><path d="M0 600 H1640"/>${mt}${palm(70,140)}${palm(150,100)}${palm(1600,120)}</g>`)},
0(){}};
function setTags(n){const t=document.querySelector('.tags');const it=['برامج الحج','برامج العمرة','عمرة رمضان'];
const ic=[`<svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="${G}" stroke-width="2" stroke-linejoin="round"><path d="M8 13 L22 7 L36 13 L22 19Z M8 13 V31 L22 37 V19 M36 13 V31 L22 37"/><path d="M8 18 L22 24 L36 18"/></svg>`,
`<svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="${G}" stroke-width="2" stroke-linejoin="round"><path d="M10 38 V24 Q10 12 22 9 Q34 12 34 24 V38Z"/><path d="M22 9 V4"/><path d="M18 38 V30 Q22 25 26 30 V38"/><path d="M4 38 H40"/></svg>`,
`<svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="${G}" stroke-width="2" stroke-linejoin="round"><path d="M22 3 V8 M16 12 L22 8 L28 12Z M15 12 H29 L32 28 L26 36 H18 L12 28Z M22 36 V41"/><path d="M38 6 A7 7 0 1 0 38 16 A5.5 5.5 0 1 1 38 6Z"/></svg>`];
const S=t.style;
if(n==1){S.gap='44px';t.innerHTML=it.map((x,i)=>`<div style="border:0;padding:0;border-radius:0;display:flex;flex-direction:column;align-items:center;gap:8px">${ic[i]}<span>${x}</span></div>`).join('')}
if(n==2){t.innerHTML=`<div style="border:0;padding:0;font-size:24px">${it.join(' <b style="color:#e6c068;margin:0 10px">•</b> ')}</div>`}
if(n==3){S.gap='0';S.borderTop=S.borderBottom='1.5px solid rgba(230,192,104,.75)';S.padding='10px 0';t.innerHTML=it.map((x,i)=>`<div style="border:0;border-radius:0;padding:2px 26px;${i?'border-right:1.5px solid rgba(230,192,104,.6)':''}">${x}</div>`).join('')}
if(n==4){t.innerHTML=`<div style="border:0;padding:0;display:flex;align-items:center;gap:14px;font-size:30px"><svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="${G}" stroke-width="2.2"><circle cx="20" cy="20" r="17"/><path d="M13 12 Q12 22 20 27 Q24 30 28 27 L25 23 L22 24 Q17 21 16 16 L18 14Z" fill="${G}" stroke="none"/></svg><span dir="ltr">01X XXXX XXXX</span><small style="font-size:16px;opacity:.6">(رقم تجريبي)</small></div>`}}
const q=new URLSearchParams(location.search);document.getElementById('k').innerHTML=kaaba('a',500);document.getElementById('wm').innerHTML=wm(80);
setTags(+q.get('t')||0);document.fonts.ready.then(()=>{BG[+q.get('b')||0]();document.body.dataset.ok=1});
