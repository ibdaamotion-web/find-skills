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
