/* photographic scenes: hook, cake, gift, candles. 2D compositing of real photo cut-outs */
import {cl,lin,mix,E,tw,srand} from './util.js';
const C=document.getElementById('gl');C.width=1080;C.height=1920;const X=C.getContext('2d');X.imageSmoothingQuality='high';
export const I={};const load=n=>new Promise(r=>{const i=new Image();i.onload=()=>{I[n]=i;r()};i.src=`a/${n}.png`});
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';return[c,x]};
let TB,CF=[],CFB=[],smk;
export async function init(){await Promise.all(['tubeR','tubeN','tubeR_hi','tubeN_hi','drop','cake','gift','flame','conf','empty'].map(load));
 TB=['tubeR','tubeN'].map(n=>{const[c,x]=cv(640,3000);x.drawImage(I[n],0,574,320,926,0,1148,640,1852);x.clearRect(0,0,640,1150);x.drawImage(I[n+'_hi'],0,0,640,1150,0,0,640,1150);return c});
 const n=I.conf.width/220;for(let i=0;i<n;i++){const[c,x]=cv(110,110);x.drawImage(I.conf,i*220,0,220,220,0,0,110,110);CF.push(c);const[d,y]=cv(150,150);y.filter='blur(5px)';y.drawImage(c,20,20);CFB.push(d)}
 const[s,x]=cv(128,128),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(215,222,238,.5)');g.addColorStop(.5,'rgba(215,222,238,.18)');g.addColorStop(1,'rgba(215,222,238,0)');x.fillStyle=g;x.fillRect(0,0,128,128);smk=s}
const rad=(x,y,r0,r,st)=>{const g=X.createRadialGradient(x,y,r0,x,y,r);st.forEach(([o,c])=>g.addColorStop(o,c));return g};
const R=srand(11),BK=[...Array(34)].map(()=>[R()*1080,R()*1920,18+R()*70,R(),R()*6.28]);
function bokeh(t,a,cols){X.save();X.globalCompositeOperation='screen';for(const[x,y,r,k,p]of BK){const xx=x+Math.sin(t*.35+p)*22,yy=y-((t*9*(.4+k)));X.globalAlpha=a*(.25+.75*k)*(.75+.25*Math.sin(t*1.3+p));const c=cols[Math.floor(k*cols.length)];X.fillStyle=rad(xx,yy,0,r,[[0,c+'66'],[.8,c+'88'],[.93,c+'aa'],[1,c+'00']]);X.fillRect(xx-r,yy-r,2*r,2*r)}X.restore()}
function vig(a){X.fillStyle=rad(540,960,620,1250,[[0,'rgba(4,8,28,0)'],[1,`rgba(4,8,28,${a})`]]);X.fillRect(0,0,1080,1920)}
function dark(t,gx,gy,g){X.fillStyle=rad(540,1100,0,1350,[[0,'#1d2f66'],[.5,'#101c46'],[1,'#070c24']]);X.fillRect(0,0,1080,1920);if(g>0){X.save();X.globalCompositeOperation='screen';X.fillStyle=rad(gx,gy,0,1050,[[0,`rgba(255,150,60,${.62*g})`],[.35,`rgba(200,90,40,${.34*g})`],[1,'rgba(60,20,30,0)']]);X.fillRect(0,0,1080,1920);X.restore()}bokeh(t,.30+.25*g,['#ffb45a','#ff8a4a','#6f9be8'])}
function lit(t,hz){X.fillStyle=rad(540,900,0,1350,[[0,'#4f97e2'],[.42,'#2769b7'],[1,'#122a5c']]);X.fillRect(0,0,1080,1920);
 X.save();X.globalCompositeOperation='screen';for(const[x,s,p]of[[120,.30,0],[960,-.30,2]]){X.save();X.translate(x,-120);X.rotate(-s+Math.sin(t*.7+p)*.05);const g=X.createLinearGradient(0,0,0,1700);g.addColorStop(0,'rgba(190,220,255,.42)');g.addColorStop(1,'rgba(190,220,255,0)');X.fillStyle=g;X.filter='blur(26px)';X.beginPath();X.moveTo(-40,0);X.lineTo(40,0);X.lineTo(330,1750);X.lineTo(-330,1750);X.fill();X.restore()}X.restore();bokeh(t,.55,['#bcd9ff','#ffffff','#ffd27a','#ff8d84']);
 const g=X.createLinearGradient(0,hz,0,1920);g.addColorStop(0,'rgba(13,30,72,0)');g.addColorStop(.12,'rgba(13,30,72,.55)');g.addColorStop(1,'rgba(9,20,52,.85)');X.fillStyle=g;X.fillRect(0,hz,1080,1920-hz)}
const shadow=(x,y,rx,ry,a)=>{X.save();X.translate(x,y);X.scale(1,ry/rx);X.fillStyle=rad(0,0,rx*.25,rx,[[0,`rgba(3,8,26,${a})`],[1,'rgba(3,8,26,0)']]);X.fillRect(-rx,-rx,2*rx,2*rx);X.restore()};
/* one flame, warped row by row so it licks like a real one */
const[FC,FX]=cv(700,640);
function flame(x,y,h,k,t,sd,wind=0){if(k<=.01||h<6)return;const H=Math.round(cl(h,60,560)),st=2,s=H/604;FX.clearRect(0,0,700,640);
 for(let r=0;r<H*720/604;r+=st){const sy=r/s,u=cl((653-sy)/604),d=(Math.sin(t*8.3+sd-u*4.2)*.032*u+Math.sin(t*15.7+sd*2-u*7)*.013*u+wind*.75*u*u)*H,w=320*s*(1+.05*Math.sin(t*11+sd+u*5));FX.drawImage(I.flame,0,sy,320,st/s,350-147*s*(w/(320*s))+d,r,w,st)}
 const q=h/H*(1+.035*Math.sin(t*13+sd));X.save();X.globalCompositeOperation='screen';const f=.85+.1*Math.sin(t*19+sd)+.05*Math.sin(t*37);X.fillStyle=rad(x,y-h*.5,0,h*1.7,[[0,`rgba(255,176,80,${.55*f*k})`],[.3,`rgba(255,130,50,${.24*f*k})`],[1,'rgba(255,90,30,0)']]);X.fillRect(x-h*2,y-h*2.5,h*4,h*4);X.restore();
 X.save();X.globalAlpha=cl(k*1.6);X.translate(x,y);X.scale(q,q*mix(.5,1,cl(k)));X.drawImage(FC,-350,-653*s);X.restore()}
/* tube photo: x = centre, y = wick tip, s = scale of the 320px-wide cut-out */
const[OC,OX]=cv(1080,1920);
function tube(i,x,y,s,o={}){OX.clearRect(0,0,1080,1920);OX.globalCompositeOperation='source-over';OX.save();if(o.clip)o.clip(OX);OX.drawImage(TB[i],x-160*s,y-16*s,320*s,1500*s);OX.restore();OX.globalCompositeOperation='source-atop';
 if(o.dk){const g=OX.createLinearGradient(0,y,0,y+1100*s);g.addColorStop(0,`rgba(7,12,40,${o.dk*.25})`);g.addColorStop(.35,`rgba(7,12,40,${o.dk*.75})`);g.addColorStop(1,`rgba(5,9,30,${o.dk})`);OX.fillStyle=g;OX.fillRect(0,0,1080,1920)}
 if(o.lt){OX.globalCompositeOperation='source-atop';const g=OX.createRadialGradient(x,y-30*s,0,x,y-30*s,430*s);g.addColorStop(0,`rgba(255,190,100,${.40*o.lt})`);g.addColorStop(.4,`rgba(255,140,60,${.13*o.lt})`);g.addColorStop(1,'rgba(255,120,40,0)');OX.fillStyle=g;OX.fillRect(0,0,1080,1920)}
 X.drawImage(OC,0,0)}
const CR=srand(77),CP=[...Array(120)].map((_,i)=>({a:-Math.PI/2+(CR()-.5)*1.9,v:900+CR()*2100,d:CR(),s:CR()*6.28,w:3+CR()*7,r:(CR()-.5)*5,x:CR(),i:Math.floor(CR()*38)}));
function confetti(T,x0,y0,near,amt=1){if(T<=0)return;CP.forEach((p,j)=>{const nr=p.d>.86;if(nr!=near||j>120*amt)return;const k=2.1,e=(1-Math.exp(-k*T))/k,dx=Math.cos(p.a)*p.v*e,dy=Math.sin(p.a)*p.v*1.25*e+(150+170*p.d)*T*(1-Math.exp(-T*1.2))+90*T*T*.5;const x=x0+dx+Math.sin(T*2.4+p.s)*34,y=y0+dy;const im=(nr?CFB:CF)[p.i%CF.length],z=(nr?1.9:.32+.55*p.d);X.save();X.translate(x,y);X.rotate(p.s+p.r*T);X.scale(z,z*(.18+.82*Math.abs(Math.cos(p.s+p.w*T))));X.globalAlpha=nr?.9:.55+.45*p.d;X.drawImage(im,-im.width/2,-im.height/2);X.restore()})}
const flash=a=>{if(a>0){X.fillStyle=`rgba(255,246,228,${cl(a)})`;X.fillRect(0,0,1080,1920)}};
const D=430;
function hook(t){const hit=[2,4.5],on=hit.map(h=>t<h?0:E.el(lin(t,h,h+.7))*(1+.7*Math.exp(-(t-h)*7))),any=t>=2;
 const p=tw(t,3.55,4.35,'io'),q=E.i3(lin(t,5.25,6)),z=mix(mix(1.85,2.0,lin(t,2,3.7)),mix(1.22,1.3,lin(t,4.3,5.3)),p)*(1+1.6*q),cx=mix(0,D/2,p),sh=.0+14*Math.exp(-Math.max(0,t-2)*9)*any+12*Math.exp(-Math.max(0,t-4.5)*9)*(t>=4.5);
 const wy=t<2?mix(2350,1300,E.io(lin(t,.75,2))):mix(1300,1190,p)+q*120,sx=w=>540+(w-cx)*z+Math.sin(t*91)*sh,sy=wy+Math.cos(t*83)*sh;
 dark(t,sx(p*D/2),sy-250,any?cl((t-2)*5)*(.85+.15*on[1]):0);
 [0,1].forEach(i=>{const x=sx(i*D);if(x>-400&&x<1480)tube(i,x,sy,z,{dk:t<2?.88:mix(.74,.55,cl(on[1])),lt:Math.max(cl(on[i])*.9,(i?on[0]:on[1])*.18)})});
 [0,1].forEach(i=>flame(sx(i*D),sy+34*z,(235)*z*cl(on[i],0,1.5),cl(on[i]),t+i*3.1,i*2.2));
 const dp=(x,y,h,st,k)=>{const im=I.drop,w=h*im.width/im.height;X.save();X.globalAlpha=k;X.translate(x,y);X.rotate(Math.sin(t*1.7)*.02);X.scale(1/Math.sqrt(st),st);X.shadowColor='rgba(224,48,42,.45)';X.shadowBlur=90;X.drawImage(im,-w/2,-h/2,w,h);X.restore()};
 if(t<2.1){const u=lin(t,2,2.1),h=560*(1+.05*lin(t,0,2))*(1-.75*u);dp(540,mix(1130,1040,E.io(lin(t,1,2)))+(t<2?Math.sin(t*2.2)*10:0)+u*230,h,1+.05*Math.sin(t*3)+.10*E.i3(lin(t,1.5,2)),1-u)}
 if(t>3.8&&t<4.58){const u=lin(t,4.5,4.58),h=300*(1-.7*u);dp(sx(D),mix(-250,sy-130,E.i2(lin(t,3.85,4.5)))+u*110,h,1.12,1-u)}
 hit.forEach((h,i)=>{const v=t-h;if(v>0&&v<.55){X.save();X.globalCompositeOperation='screen';const r=900*E.o3(v/.55);X.fillStyle=rad(sx(i*D),sy-60,0,r+10,[[0,`rgba(255,214,150,${.9*(1-v/.55)})`],[1,'rgba(255,140,60,0)']]);X.fillRect(0,0,1080,1920);const S=srand(3+i);for(let j=0;j<26;j++){const a=-Math.PI*S(),s=(260+560*S())*E.o3(v/.55);X.globalAlpha=1-v/.55;X.fillStyle='#ffd48a';X.beginPath();X.arc(sx(i*D)+Math.cos(a)*s,sy-60+Math.sin(a)*s+700*v*v,2+4*S(),0,7);X.fill()}X.restore()}});
 vig(.65);flash(E.i3(lin(t,5.55,6)))}
function cake(t){const v=t-6;lit(t,1560);const sh=20*Math.exp(-v*8),z=mix(1.10,1,E.o5(lin(v,0,.7)))*(1+.022*v);X.save();X.translate(540+Math.sin(t*90)*sh,1500+Math.cos(t*77)*sh);X.scale(z,z);X.translate(-540,-1500);
 confetti(v+.05,540,1500,false);
 const w=830,h=w*1234/1500,x=540-w/2,y=1892-h,ty=y+h*.056;shadow(540,1872,560,70,.85);X.drawImage(I.cake,x,y,w,h);
 const s=.255,tip=ty+6-s*1330;[-1,1].forEach((d,i)=>{const cx=540+d*108,by=ty+(4);shadow(cx+8,by,62,15,.55);tube(i,cx,tip,s,{clip:c=>{c.beginPath();c.rect(0,0,1080,by);c.ellipse(cx,by,30,8,0,0,7);c.fillStyle='#000';c.clip()},lt:.35});X.save();X.strokeStyle='rgba(110,8,14,.75)';X.lineWidth=5;X.beginPath();X.ellipse(cx,by,31,9,0,-.1,Math.PI+.1);X.stroke();X.strokeStyle='rgba(255,170,165,.7)';X.lineWidth=2;X.beginPath();X.ellipse(cx,by+4,33,10,0,.5,Math.PI-.9);X.stroke();X.restore()});
 [-1,1].forEach((d,i)=>flame(540+d*108,tip+10,98,1,t+i*3.1,i*2.2));X.restore();
 confetti(v+.05,540,1650,true);vig(.4);flash(1-lin(v,0,.35))}
const LIDP=[[-20,-20],[1120,-20],[1120,497],[1010,522],[905,572],[871,573],[850,549],[458,623],[5,479],[-20,470]];
function gift(t){const v=t-17,op=tw(v,2.3,2.95,'o3'),inn=lin(v,0,.38),z=mix(1,1.05,v/2.3)*(1+1.3*E.i3(lin(v,2.35,3)));lit(t,1480);X.save();X.translate(540,1250);X.scale(z,z);X.translate(-540,-1250);
 const w=800,s=w/1100,h=1159*s,by=1700,ld=v-.38,sq=ld>0?1-.075*Math.exp(-ld*7)*Math.cos(ld*24):1.03,fall=(1-E.i2(inn))*-1500,sk=v>1.35&&v<2.4?Math.sin(v*44)*.016*lin(v,1.35,2.3):0;
 shadow(550,by-55,520*mix(.5,1,inn),88,.85*inn);
 if(ld>0&&ld<.6){X.save();X.globalAlpha=.30*(1-ld/.6);[-1,1].forEach(d=>{for(let j=0;j<5;j++){const r=90+200*ld+j*12;X.drawImage(smk,540+d*(340+E.o3(ld/.6)*260+j*26)-r,by-70-r*.7,2*r,1.2*r)}});X.restore()}
 X.save();X.translate(540,by+fall);X.rotate(sk);X.scale(1/Math.sqrt(sq),sq);if(fall<-20&&v<.4)X.filter='blur(6px)';
 const part=lid=>{X.save();X.scale(s,s);X.translate(-550,-1159);if(lid){X.translate(op*150,-op*620);X.translate(550,400);X.rotate(op*.35);X.translate(-550,-400)}X.beginPath();if(!lid)X.rect(-50,-50,1300,1300);LIDP.forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.closePath();X.clip('evenodd');X.drawImage(I.gift,0,0);X.restore()};
 if(op>0){part(0);X.save();X.globalCompositeOperation='screen';const gy=(530-1159)*s;X.fillStyle=rad(0,gy,0,900,[[0,`rgba(255,250,232,${op})`],[.22,`rgba(255,222,140,${.85*op})`],[1,'rgba(255,170,60,0)']]);X.fillRect(-900,gy-900,1800,1800);X.restore();part(1)}else{X.save();X.scale(s,s);X.drawImage(I.gift,-550,-1159);X.restore()}
 X.restore();confetti(v-2.3,540,1300,false,.8);X.restore();confetti(v-2.3,540,1300,true);vig(.4)}
function out(t){const v=t-37.5,w=v>1.6?.55*Math.sin(lin(v,1.6,2.35)*Math.PI*.5)+.10*Math.sin(v*31)*(v<2.6):0,k=[v<2.4?1:Math.max(0,1-(v-2.4)*7),1-.38*lin(v,2.4,4)+.07*Math.sin(v*23)*lin(v,2.2,3)],z=mix(1.32,1.42,E.io(v/4)),y=1070,xs=[282,798],sx=x=>540+(x-540)*z/1.32;
 dark(t,mix(540,sx(798),1-k[0]),y-200,.45*k[0]+.42*k[1]);xs.forEach((x,i)=>tube(i,sx(x),y,z,{dk:.62+.2*(1-k[i]),lt:.9*k[i]}));xs.forEach((x,i)=>flame(sx(x),y+34*z,232*z*mix(.55,1,k[i]),k[i],t+i*3.1,i*2.2,w*(i?.55:1)));
 X.save();for(let j=0;j<60;j++){const a=v-2.42-j*.021,u=a/1.55;if(a<=0||u>=1)continue;const r=(12+92*u*u+26*u);X.globalAlpha=.42*Math.sin(Math.PI*Math.pow(u,.6));X.drawImage(smk,sx(xs[0])+Math.sin(a*2.6+j*.12)*78*u+45*u-r,y-20-u*640-r,2*r,2*r)}X.restore();vig(.6)}
export function gl(t){X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.filter='none';if(t<6)hook(t);else if(t<10)cake(t);else if(t<20)gift(t);else out(t)}
