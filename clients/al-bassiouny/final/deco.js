function rosette(cx,cy,R,op){const P=(r,a)=>(cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1);let s='';
const circ=r=>`<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}"/>`;
const sq=(r,rot)=>{let d='M'+P(r,rot);for(let i=1;i<4;i++)d+='L'+P(r,rot+i*Math.PI/2);return `<path d="${d}Z"/>`};
const khatam=(r)=>sq(r,0)+sq(r,Math.PI/4);
const star8=(ro,ri,rot=Math.PI/8)=>{let d='';for(let i=0;i<16;i++){d+=(i?'L':'M')+P(i%2?ri:ro,rot+i*Math.PI/8)}return `<path d="${d}Z"/>`};
s+=circ(R)+circ(R*.955);
for(let i=0;i<48;i++){const a1=2*Math.PI*i/48,a2=2*Math.PI*(i+1)/48;s+=`<path d="M${P(R,a1)} Q${P(R*1.045,(a1+a2)/2)} ${P(R,a2)}"/>`}
for(let i=0;i<16;i++){const a=2*Math.PI*i/16;s+=`<path d="M${P(R*.6,a)} Q${P(R*.79,a-0.13)} ${P(R*.94,a)} Q${P(R*.79,a+0.13)} ${P(R*.6,a)}Z"/>`}
s+=circ(R*.6)+star8(R*.58,R*.44)+khatam(R*.41)+circ(R*.29)+star8(R*.27,R*.2,0);
return `<g fill="none" stroke="#e6c068" stroke-opacity="${op}" stroke-width="${Math.max(1.1,R/240).toFixed(2)}">${s}</g>`}
function decoAt(sel,R,op,extra=[]){const bg=document.querySelector('.bg'),k=document.querySelector(sel).getBoundingClientRect(),b=bg.getBoundingClientRect();
const cx=k.left-b.left+k.width/2,cy=k.top-b.top+k.height*0.47;
bg.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;inset:0" width="${b.width}" height="${b.height}">${rosette(cx,cy,R,op)}${extra.map(e=>rosette(...e)).join('')}</svg>`)}
function wm(h){return WM.replace('<svg ',`<svg height="${h}" width="${(h*2.7625).toFixed(0)}" `)}
function archAt(sel,w,h,op){const bg=document.querySelector('.bg'),k=document.querySelector(sel).getBoundingClientRect(),b=bg.getBoundingClientRect();
const cx=k.left-b.left+k.width/2,top=(b.height-h)/2,bot=top+h,x1=cx-w/2,x2=cx+w/2,sp=top+w*0.62,ap=top;
const arch=(i)=>{const X1=x1+i,X2=x2-i,T=ap+i*1.3,S=sp+i*0.3,r=(X2-X1)*0.86;return `<path d="M${X1} ${bot} V${S} A${r} ${r} 0 0 1 ${cx} ${T} A${r} ${r} 0 0 1 ${X2} ${S} V${bot}"/>`};
bg.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;inset:0" width="${b.width}" height="${b.height}"><g fill="none" stroke="#e6c068"><g stroke-opacity="${op}" stroke-width="2.5">${arch(0)}</g><g stroke-opacity="${op*.5}" stroke-width="1.2">${arch(16)}</g></g></svg>`)}

const BA_VB="66 -465 656 687",BA_D="M391 104 325 41Q321 37 315.5 38.0Q310 39 307 43Q288 68 268.5 92.0Q249 116 229 141Q223 149 230 156L297 219Q301 223 306.0 222.5Q311 222 314 218Q324 206 328.5 199.5Q333 193 338.0 187.0Q343 181 353 169Q363 157 373.0 145.0Q383 133 393 120Q398 111 391 104ZM178 -397Q165 -397 155 -384Q136 -353 119.5 -320.5Q103 -288 86 -252Q66 -204 66 -165Q66 -131 76 -107Q96 -51 146.0 -26.0Q196 -1 272 -1Q285 -1 299.0 -2.5Q313 -4 327 -5Q398 -14 458.5 -37.5Q519 -61 571 -92Q662 -148 693 -214Q705 -240 713.5 -267.5Q722 -295 722 -329Q722 -358 713 -385L690 -456Q688 -464 681.0 -464.5Q674 -465 669 -458L595 -349Q592 -344 594 -339Q596 -332 599.0 -324.5Q602 -317 604 -309Q609 -292 615.5 -272.0Q622 -252 623 -232L569 -206Q517 -181 446.5 -162.0Q376 -143 302 -143Q264 -143 230.5 -152.5Q197 -162 177.0 -184.5Q157 -207 157 -244Q157 -287 195 -360Q200 -372 200 -376Q200 -384 194.5 -390.5Q189 -397 178 -397Z";
function monogram(W,H,op){const t=120;let g='';
const cube=(x,y,s)=>`<path d="M${x} ${y-s} L${x+s} ${y-s/2} L${x+s} ${y+s/2} L${x} ${y+s} L${x-s} ${y+s/2} L${x-s} ${y-s/2}Z M${x-s} ${y-s/2} L${x} ${y} L${x+s} ${y-s/2} M${x} ${y} V${y+s}" fill="none" stroke-width="2"/>`;
const [vx,vy,vw,vh]=BA_VB.split(' ').map(Number),sc=46/vh;
for(let r=-1;r*t/2<H+t;r++)for(let c=-1;c*t<W+t;c++){const x=c*t+(r%2?t/2:0),y=r*t/2;
 if((r+c)%2==0)g+=`<path d="${BA_D}" transform="translate(${x-vw*sc/2} ${y-vh*sc/2}) scale(${sc}) translate(${-vx} ${-vy})"/>`;
 else g+=cube(x,y,13)}
return `<g fill="#06150f" stroke="#06150f" opacity="${op}">${g}</g>`}
function orbits(cx,cy,rx0,n,op){let g='';for(let i=0;i<n;i++){const rx=rx0*(1+i*0.32),ry=rx*0.24,o=op*(1-i/n)+0.03,a=-0.9+i*0.95;
 g+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="#e6c068" stroke-opacity="${o.toFixed(2)}" stroke-width="1.4"/>`;
 g+=`<circle cx="${(cx+rx*Math.cos(a)).toFixed(1)}" cy="${(cy+ry*Math.sin(a)).toFixed(1)}" r="3.2" fill="#e6c068" fill-opacity="${Math.min(1,o*2).toFixed(2)}"/>`}return g}
function brandBg(sel,n,op){const bg=document.querySelector('.bg'),b=bg.getBoundingClientRect(),k=document.querySelector(sel).getBoundingClientRect();
const cx=k.left-b.left+k.width/2,cy=k.top-b.top+k.height*0.8;
bg.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;inset:0" width="${b.width}" height="${b.height}"><defs><radialGradient id="fd" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy-k.height*0.3}" r="${Math.max(b.width,b.height)*0.6}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="mk"><rect width="100%" height="100%" fill="url(#fd)"/></mask></defs><g mask="url(#mk)">${monogram(b.width,b.height,.3)}</g>${orbits(cx,cy,k.width*0.62,n,op)}</svg>`)}
function ogee(op){const w=96,h=140,cx=w/2,cy=h/2;
const cell=(s)=>{const T=(x,y)=>`${(cx+(x-cx)*s).toFixed(1)} ${(cy+(y-cy)*s).toFixed(1)}`;
return `M${T(48,0)} C${T(48,30)} ${T(0,38)} ${T(0,70)} C${T(0,102)} ${T(48,110)} ${T(48,140)} C${T(48,110)} ${T(96,102)} ${T(96,70)} C${T(96,38)} ${T(48,30)} ${T(48,0)}Z`};
const petal=(a,r)=>`<ellipse cx="${cx}" cy="${cy-r}" rx="${(r*0.42).toFixed(1)}" ry="${r.toFixed(1)}" transform="rotate(${a} ${cx} ${cy})"/>`;
let fl='';for(let a=0;a<360;a+=45)fl+=petal(a,a%90?6:9);
const bud=(x,y)=>`<circle cx="${x}" cy="${y}" r="2.4"/><path d="M${x} ${y-9} Q${x+4} ${y} ${x} ${y+9} Q${x-4} ${y} ${x} ${y-9}Z"/>`;
return `<pattern id="og" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><g fill="none" stroke="#e6c068">
<path d="${cell(1)}" stroke-opacity="${op}" stroke-width="1.3"/><path d="${cell(.84)}" stroke-opacity="${op*.55}" stroke-width=".8"/>
<g stroke-opacity="${op}" stroke-width=".9">${fl}<circle cx="${cx}" cy="${cy}" r="2.2"/></g>
<g stroke-opacity="${op*.8}" stroke-width=".9">${bud(0,0)}${bud(96,0)}${bud(0,140)}${bud(96,140)}</g></g></pattern>`}
function brandBg2(sel,n,op){const bg=document.querySelector('.bg'),b=bg.getBoundingClientRect(),k=document.querySelector(sel).getBoundingClientRect();
const cx=k.left-b.left+k.width/2,cy=k.top-b.top+k.height*0.8;
bg.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;inset:0" width="${b.width}" height="${b.height}"><defs>${ogee(.32)}<radialGradient id="fd" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy-k.height*0.3}" r="${Math.max(b.width,b.height)*0.62}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="mk"><rect width="100%" height="100%" fill="url(#fd)"/></mask></defs><rect width="100%" height="100%" fill="url(#og)" mask="url(#mk)"/>${orbits(cx,cy,k.width*0.62,n,op)}</svg>`)}
function strap(){const s=150,h=s/2;const sq=(cx,cy,r,rot)=>{let d='';for(let i=0;i<4;i++){const a=rot+i*Math.PI/2;d+=(i?'L':'M')+(cx+r*Math.cos(a)).toFixed(2)+' '+(cy+r*Math.sin(a)).toFixed(2)}return d+'Z'};
let d='';for(const [x,y] of [[0,0],[s,0],[0,s],[s,s]]){d+=sq(x,y,h*0.94,0)+sq(x,y,h*0.94,Math.PI/4)}d+=`M${h-9} ${h}A9 9 0 1 0 ${h+9} ${h}A9 9 0 1 0 ${h-9} ${h}Z`;
return `<pattern id="st" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><path d="${d}" fill="none" stroke="#ffffff" stroke-opacity=".028" stroke-width="5" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#e6c068" stroke-opacity=".06" stroke-width="1"/></pattern>`}
function brandBg3(){const bg=document.querySelector('.bg'),b=bg.getBoundingClientRect();
bg.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;inset:0" width="${b.width}" height="${b.height}"><defs>${strap()}</defs><rect width="100%" height="100%" fill="url(#st)"/></svg>`)}
function kiswa(){const W=300,H=110;
const zig=(y)=>{let d=`M0 ${y}`;for(let x=0;x<=W;x+=25)d+=` L${x} ${y+((x/25)%2?-7:7)}`;return d};
const txt=(x,y)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Ruqaa" font-size="30" fill="#e6c068" fill-opacity=".075">لبيك اللهم لبيك</text>`;
const med=(x,y)=>`<g fill="none" stroke="#e6c068" stroke-opacity=".08" stroke-width="1"><path d="M${x} ${y-9} L${x+9} ${y} L${x} ${y+9} L${x-9} ${y}Z"/><circle cx="${x}" cy="${y}" r="3"/></g>`;
return `<pattern id="kz" width="${W}" height="${H*2}" patternUnits="userSpaceOnUse">
<path d="${zig(0)} ${zig(H).replace('M','M')} ${zig(H*2)}" fill="none" stroke="#e6c068" stroke-opacity=".07" stroke-width="1.2"/>
<path d="${zig(6)} ${zig(H+6)}" fill="none" stroke="#ffffff" stroke-opacity=".03" stroke-width="1"/>
${txt(W*0.5,H*0.62)}${med(0,H*0.5)}${med(W,H*0.5)}
${txt(0,H*1.62)}${txt(W,H*1.62)}${med(W*0.5,H*1.5)}</pattern>`}
function brandBg4(){const bg=document.querySelector('.bg'),b=bg.getBoundingClientRect();
bg.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;inset:0" width="${b.width}" height="${b.height}"><defs>${kiswa()}</defs><rect width="100%" height="100%" fill="url(#kz)"/></svg>`)}
function brandBg4(){const bg=document.querySelector('.bg'),b=bg.getBoundingClientRect();
const holes=[...document.querySelectorAll('.name,.sub,h1,.tags')].map(e=>{const r=e.getBoundingClientRect(),p=28;return `<rect x="${r.left-b.left-p}" y="${r.top-b.top-p}" width="${r.width+2*p}" height="${r.height+2*p}" rx="30" fill="#000"/>`}).join('');
bg.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;inset:0" width="${b.width}" height="${b.height}"><defs>${kiswa()}<filter id="bl"><feGaussianBlur stdDeviation="14"/></filter><mask id="hm"><rect width="100%" height="100%" fill="#fff"/><g filter="url(#bl)">${holes}</g></mask></defs><rect width="100%" height="100%" fill="url(#kz)" mask="url(#hm)"/></svg>`)}
function archesBg(){const G='#e6c068',bg=document.querySelector('.bg'),b=bg.getBoundingClientRect(),W=b.width,H=b.height,T=H-146;
const holes=[...document.querySelectorAll('.name,.sub,h1,.tags')].map(e=>{const r=e.getBoundingClientRect(),p=26;return `<rect x="${r.left-b.left-p}" y="${r.top-b.top-p}" width="${r.width+2*p}" height="${r.height+2*p}" rx="28" fill="#000"/>`}).join('');
let d=`M0 ${T} H${W} V${H} H0Z`;for(let x=0;x<W;x+=80)d+=`M${x+14} ${H} V${T+54} A40 40 0 0 1 ${x+40} ${T+14} A40 40 0 0 1 ${x+66} ${T+54} V${H}Z`;
let dome='';for(let x=40;x<W;x+=160)dome+=`<path d="M${x-26} ${T} A26 24 0 0 1 ${x+26} ${T}Z"/><path d="M${x} ${T-24} V${T-34}"/>`;
const min=(x,top)=>`<path d="M${x-7} ${T} V${top+60} H${x+7} V${T}Z M${x-11} ${top+60} H${x+11} V${top+66} H${x-11}Z M${x-5} ${top+60} V${top+20} H${x+5} V${top+60}Z M${x-9} ${top+20} H${x+9} V${top+26} H${x-9}Z M${x-5} ${top+20} L${x} ${top} L${x+5} ${top+20}Z"/>`;
bg.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;inset:0" width="${W}" height="${H}"><defs><filter id="bl"><feGaussianBlur stdDeviation="12"/></filter><mask id="hm"><rect width="100%" height="100%" fill="#fff"/><g filter="url(#bl)">${holes}</g></mask></defs><g mask="url(#hm)" fill="#fff" fill-opacity=".04" stroke="${G}" stroke-opacity=".13" stroke-width="1.2"><path fill-rule="evenodd" d="${d}"/>${dome}${min(110,T-188)}${min(W-80,T-208)}${min(W-170,T-148)}</g></svg>`)}
function medal(cx,cy,R,op){const P=(r,a)=>`${(cx+r*Math.cos(a)).toFixed(1)} ${(cy+r*Math.sin(a)).toFixed(1)}`,C=(r,e='')=>`<circle cx="${cx}" cy="${cy}" r="${(r*R).toFixed(1)}" ${e}/>`;let s=C(1)+C(.965)+C(.76)+C(.73)+C(.29)+C(.12);
for(let i=0;i<60;i++){const a=i*Math.PI/30;s+=`<circle cx="${(cx+.935*R*Math.cos(a)).toFixed(1)}" cy="${(cy+.935*R*Math.sin(a)).toFixed(1)}" r="${(R*.009).toFixed(1)}" fill="#e6c068" fill-opacity="1" stroke="none"/>`}
for(let i=0;i<24;i++){const a1=i*Math.PI/12,a2=(i+1)*Math.PI/12,m=(a1+a2)/2;s+=`<path d="M${P(.76*R,a1)} Q${P(.83*R,a1+.03)} ${P(.9*R,m)} Q${P(.83*R,a2-.03)} ${P(.76*R,a2)}"/><circle cx="${(cx+.81*R*Math.cos(m)).toFixed(1)}" cy="${(cy+.81*R*Math.sin(m)).toFixed(1)}" r="${(R*.018).toFixed(1)}"/>`}
const lens=(r1,r2,a,w)=>`<path d="M${P(r1*R,a)} Q${P((r1+r2)/2*R,a-w)} ${P(r2*R,a)} Q${P((r1+r2)/2*R,a+w)} ${P(r1*R,a)}Z"/>`;
for(let i=0;i<12;i++){const a=i*Math.PI/6;s+=lens(.3,.71,a,.2)+lens(.4,.6,a+Math.PI/12,.12)}
for(let i=0;i<8;i++)s+=lens(.13,.27,i*Math.PI/4,.28);
return `<g fill="none" stroke="#e6c068" stroke-opacity="${op}" stroke-width="${Math.max(1.1,R/260).toFixed(2)}">${s}</g>`.replace('fill-opacity="1"',`fill-opacity="${op}"`).replaceAll('fill-opacity="1"',`fill-opacity="${op}"`)}
function doorBg(list){const bg=document.querySelector('.bg'),b=bg.getBoundingClientRect();
const holes=[...document.querySelectorAll('.name,.sub,h1,.tags')].map(e=>{const r=e.getBoundingClientRect(),p=26;return `<rect x="${r.left-b.left-p}" y="${r.top-b.top-p}" width="${r.width+2*p}" height="${r.height+2*p}" rx="28" fill="#000"/>`}).join('');
bg.insertAdjacentHTML('afterbegin',`<svg style="position:absolute;inset:0" width="${b.width}" height="${b.height}"><defs><filter id="bl"><feGaussianBlur stdDeviation="12"/></filter><mask id="hm"><rect width="100%" height="100%" fill="#fff"/><g filter="url(#bl)">${holes}</g></mask></defs><g mask="url(#hm)">${list.map(x=>medal(...x)).join('')}</g></svg>`)}
