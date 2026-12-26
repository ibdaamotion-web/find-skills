import {cl,lin,mix,E,tw,srand} from './util.js';import {I} from './ph.js';
const N='#152954',RD='#e0302a',DR='#a51e27',B='#2769b7',SF='#e6effc',WH='#fff',GD='#f0c040';
const root=document.getElementById('root'),SC=[];
const el=(p,h='',css='',cls='ab')=>{const d=document.createElement('div');d.className=cls;d.style.cssText=css;d.innerHTML=h;p.appendChild(d);return d};
/* text line split into words */
const tx=(p,s,size,col,css='')=>{const d=el(p,s.split(' ').map(w=>`<span class="w">${w}</span>`).join(' '),`font-size:${size}px;color:${col};${css}`,'tx');d.ws=[...d.querySelectorAll('.w')];return d};
const head=(sc,top,gap=0)=>el(sc,'',`top:${top}px;gap:${gap}px`,'hd');
const rnd=srand(5);
function jag(w,h,a=9,st=26){let p=`M0 ${a}`;const J=()=>(rnd()*a).toFixed(1);for(let x=0;x<=w;x+=st*(.6+rnd()*.7))p+=`L${x.toFixed(0)} ${J()}`;p+=`L${w} ${J()}`;for(let x=w;x>=0;x-=st*(.6+rnd()*.7))p+=`L${x.toFixed(0)} ${(h-rnd()*a).toFixed(1)}`;return p+`L0 ${h-a}Z`}
const torn=(w,h,c,a=10)=>`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="overflow:visible"><path d="${jag(w,h,a)}" fill="#fff" transform="translate(0,5)" opacity=".95"/><path d="${jag(w,h,a)}" fill="${c}"/></svg>`;
const strip=(p,s,size,col,bgc,rot=0)=>{const d=el(p,'',`transform:rotate(${rot}deg);filter:drop-shadow(0 12px 12px rgba(8,16,40,.35))`,'strip');d.innerHTML=torn(900,150,bgc,8);d.t=tx(d,s,size,col);d.rot=rot;return d};
const PAD={"family": [1115, 26], "tube": [572, 28], "micro": [742, 32], "man": [936, 23], "guy": [860, 25]};const cut=(p,n,w,css)=>{const[W,P]=PAD[n]||[1,0],k=100*P/W;return el(p,`<img src="a/${n}.png" style="width:${100+2*k}%;margin:${-k}% 0 0 ${-k}%">`,`direction:ltr;width:${w}px;${css}`,'cut')};
const half=()=>'transparent';const ball=(a,b,c)=>`radial-gradient(circle at 38% 26%,${a},${b} 48%,${c})`;
/* motion helpers */
const J=(t,s=0)=>{return Math.sin(t*1.5+s)*.7};                         // stop-motion jitter
const T=(e,x,y,s,r=0,o=1)=>{e.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(4)}) rotate(${r.toFixed(3)}deg)`;e.style.opacity=o};
const words=(L,t,t0,g=.09,mode='up')=>L.ws.forEach((w,i)=>{const u=lin(t,t0+i*g,t0+i*g+.34),k=E.bk2(u);if(mode=='slam')T(w,0,0,mix(1.45,1,E.o5(lin(t,t0+i*g,t0+i*g+.26))),0,cl(u*5));else T(w,0,(1-k)*90,.7+.3*k,(1-k)*-7,cl(u*4))});
const hide=(e,o)=>{e.style.opacity=o};
const pop=(e,t,t0,x=0,y=0,r=0,d=.42)=>{const u=lin(t,t0,t0+d);T(e,x,y,Math.max(.001,E.bk2(u)),r,u>0?1:0)};
const swipe=(e,t,t0,dir=1)=>{const u=lin(t,t0,t0+.42),k=E.bk(u);T(e,(1-k)*1100*dir,0,1,e.rot||0,u>0?1:0)};
const scene=(a,b,bg,build)=>{const d=el(root,'',`background:${bg}`,'sc');const f=build(d);SC.push({a,b,d,f})};
const PAPER=`radial-gradient(circle at 50% 42%,#ffffff,${SF} 62%,#cfdff5)`;
const logoSVG=(id,sz)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 700 700"><image href="a/core.png" x="0" y="0" width="700" height="700" id="${id}c"/><circle cx="333.3" cy="381" r="302.5" fill="none" stroke="#c8322e" stroke-width="6" stroke-linecap="round" stroke-dasharray="1425.5 1901" transform="matrix(0 -1 -1 0 714.3 714.3)" id="${id}r"/>${[91,71,53,35,16.5,-3].map((a,i)=>`<circle cx="${333.3+302.5*Math.cos(a*Math.PI/180)}" cy="${381-302.5*Math.sin(a*Math.PI/180)}" r="9" fill="#e0302a" class="${id}d"/>`).join('')}</svg>`;

/* ---------- 1. hook text over 3D ---------- */
scene(0,10,'transparent',d=>{d.classList.add('dk');
 const a=head(d,250),l1=tx(a,'دي مش',118,WH),l2=tx(a,'نقطة دم…',190,'#ff5a4e');const sl=el(a,'','left:120px;right:120px;top:262px;height:20px;border-radius:12px;background:#fff;transform-origin:right center');
 const b=head(d,300),m1=tx(b,'دي شمعة!',182,'#ffd98a');
 const c=head(d,300),n1=tx(c,'ودي التانية!',160,'#ffd98a');
 const e=head(d,170),k0=tx(e,'كمّلنا',104,WH,'margin-bottom:-34px'),k1=tx(e,'سنتين!',290,WH,'text-shadow:0 10px 30px rgba(6,16,50,.55),0 2px 4px rgba(6,16,50,.4);line-height:1.22'),k2=strip(e,'على افتتاح معمل امتياز',70,WH,RD,-1.5);k2.style.marginTop='18px';
 return t=>{a.style.display=t<2?'':'none';b.style.display=t>=2&&t<3.8?'':'none';c.style.display=t>=4.45&&t<5.75?'':'none';e.style.display=t>=6?'':'none';
  T(l1,0,0,1+.03*t,0);l2.ws.forEach((w,i)=>T(w,0,0,1+.05*tw(t,0,2,'l')));sl.style.transform=`scaleX(${E.o5(lin(t,1.15,1.45))}) rotate(-3deg)`;
  words(m1,t,2.05,.14,'slam');words(n1,t,4.5,.1,'slam');words(k0,t,6.05);words(k1,t,6.2,.1,'slam');swipe(k2,t,6.75,1);
  k1.style.transform=`scale(${1+.03*Math.exp(-((t*2)%1)*4)*(t>7)})`}});

/* ---------- 2. 730 days collage + timeline ---------- */
scene(10,14,PAPER,d=>{
 el(d,'',`inset:0;background:${half('#2769b7')};opacity:.13;-webkit-mask-image:linear-gradient(200deg,#000,transparent 55%);mask-image:linear-gradient(200deg,#000,transparent 55%)`);
 const c=el(d,'',`left:130px;top:630px;width:820px;height:820px;border-radius:50%;background:${ball('#ff6a60',RD,DR)};box-shadow:0 40px 80px rgba(120,10,20,.28)`),c2=el(d,`<svg width="960" height="960" viewBox="0 0 960 960"><circle cx="480" cy="480" r="462" fill="none" stroke="${N}" stroke-width="10" stroke-dasharray="6 26" stroke-linecap="round"/></svg>`,'left:60px;top:560px;width:960px;height:960px');
 const mi=cut(d,'micro',330,'left:-6px;top:800px'),tu=cut(d,'tube',250,'right:10px;top:880px'),fa=cut(d,'family',800,'left:140px;top:650px');
 const h=head(d,190),n=el(h,'',`display:flex;align-items:baseline;gap:34px;direction:rtl`,''),nn=tx(n,'0',270,N,'line-height:1.12;direction:ltr;font-variant-numeric:tabular-nums'),ny=tx(n,'يوم',150,RD,'line-height:1.2');const s=strip(h,'وإنتو بتطمنوا معانا',72,WH,N,-1.5);s.style.marginTop='-6px';
 const base=el(d,torn(1080,620,N,16).replace('<svg','<svg width="1080" height="620"'),'left:0;top:1340px;width:1080px;height:620px');
 const tl=el(d,'','left:110px;top:1425px;width:860px;height:240px'),ln=el(tl,'',`left:20px;right:20px;top:34px;height:12px;border-radius:9px;background:${RD};transform-origin:right`);el(tl,'','left:20px;right:20px;top:37px;height:6px;border-radius:9px;background:rgba(255,255,255,.22)').style.zIndex=-1;
 const pt=[['الافتتاح',820],['سنة',430],['سنتين',40]].map(([w,x],i)=>{const g=el(tl,`<div style="width:64px;height:64px;margin:0 auto;border-radius:50%;background:${i==2?RD:WH};border:12px solid ${i==2?WH:RD}"></div>`,`left:${x-120}px;top:8px;width:240px;text-align:center`);g.l=tx(g,w,54,WH,'margin-top:8px');return g});
 return t=>{const v=t-10;const u=1;nn.ws[0].textContent=Math.round(730*u);T(nn,0,0,1+.12*Math.exp(-Math.max(0,v-1.75)*7)*(v>9));pop(ny,v,.0);swipe(s,v,.95,-1);
  pop(c,v,.1,0,0,0,.5);T(c2,0,0,.4+.6*E.bk(lin(v,.2,.8)),v*14,cl(v*4));{const k=E.bk(lin(v,.3,.8));T(fa,0,(1-k)*900,1+.025*v,J(t)*.35)}pop(mi,v,.75,0,0,-9+J(t,3)*.8);pop(tu,v,.95,0,0,10+J(t,7)*.8);T(base,0,(1-tw(v,.15,.6,'o5'))*600,1);
  ln.style.transform=`scaleX(${tw(v,.9,2.3,'io')})`;pt.forEach((g,i)=>pop(g,v,.85+i*.62))}});

/* ---------- 3. thank you ---------- */
scene(14,17,`radial-gradient(circle at 50% 60%,${B},${N} 75%)`,d=>{
 el(d,'',`inset:0;background:${half('#ffffff',.3,30)};opacity:.10;-webkit-mask-image:linear-gradient(20deg,#000,transparent 60%);mask-image:linear-gradient(20deg,#000,transparent 60%)`);
 const c=el(d,'',`left:150px;top:900px;width:780px;height:780px;border-radius:50%;background:#fff`),r=el(d,logoSVG('q',980),'left:73px;top:755px');r.querySelector('#qc').remove();
 const hs=[...Array(9)].map((_,i)=>{const s=54+rnd()*70;const e=el(d,`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 90C10 60 4 40 8 26 14 6 40 6 50 26 60 6 86 6 92 26 96 40 90 60 50 90Z" fill="${i%3?RD:WH}"/></svg>`,`left:${i%2?40+rnd()*150:850+rnd()*130}px;top:1500px`);e.k=rnd()*2.2;e.r=rnd()*30-15;return e});
 const w=cut(d,'woman',800,'left:140px;top:870px');
 const h=head(d,200),a=tx(h,'شكرًا',280,WH,'line-height:1.25'),b=strip(h,'على ثقتكم فينا',92,WH,RD,-2);b.style.marginTop='10px';
 return t=>{const v=t-14;words(a,v,.1,.1,'slam');swipe(b,v,.5,1);pop(c,v,.05);T(r,0,0,.5+.5*E.bk(lin(v,.1,.7)),-v*12,cl(v*4));const k=E.bk(lin(v,.12,.6));T(w,0,Math.max(-12,(1-k)*1100),1+.03*v,J(t)*.35);hs.forEach(e=>{const q=((v+e.k)%2.6)/2.6;T(e,Math.sin(q*7+e.k)*26,-q*900+200,1,e.r,Math.sin(q*Math.PI))})}});

/* ---------- 4. gift text ---------- */
scene(17,20,'transparent',d=>{d.classList.add('dk');const h=head(d,210),a=tx(h,'وهدية السنتين…',112,WH),g=head(d,850),b=tx(g,'ليك إنت!',208,'#ffd76a','line-height:1.3;text-shadow:0 6px 0 rgba(120,60,0,.35),0 12px 46px rgba(6,14,48,.85),0 0 90px rgba(6,14,48,.6)');const f=el(d,'','inset:0;background:#fff');
 return t=>{const v=t-17;words(a,v,.15,.16);hide(h,1-lin(v,1.97,2.08));const u=lin(v,2.05,2.5);T(b,0,(1-E.o3(u))*330,Math.max(.001,E.bk(u))*(1+.03*Math.max(0,v-2.5)),0,u>0?1:0);hide(f,E.i2(lin(v,3.4,3.6)))}});

/* ---------- 5. real test tube fills to 30% ---------- */
scene(20,22.5,`radial-gradient(circle at 42% 52%,#ffffff,#dfe8f6 55%,#a9bfdf)`,d=>{
 const h=head(d,225),a=tx(h,'خصم على تحاليلك',112,N);
 const c=el(d,'<canvas width="1080" height="1920"></canvas>','left:0;top:0').firstChild,x=c.getContext('2d');x.imageSmoothingQuality='high';
 const W=298,CX=410,TP=440,BT=TP+1289,s=1.006,LV=q=>BT-6-q*10.2;
 const tk=[10,20,30,40,50,60,70,80].map(q=>`<line x1="600" x2="${q==30?660:q%20?632:646}" y1="${LV(q)}" y2="${LV(q)}" stroke="${q==30?RD:N}" stroke-width="${q==30?14:6}" stroke-linecap="round" opacity="${q==30?1:.35}"/>`).join('');
 el(d,`<svg width="1080" height="1920">${tk}</svg>`,'left:0;top:0');
 const fl=el(d,`<svg width="1080" height="1920"><defs><linearGradient id="fg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c81d1d"/><stop offset=".25" stop-color="${RD}"/><stop offset="1" stop-color="${RD}"/></linearGradient></defs><path id="fl" fill="url(#fg)"/></svg>`,'left:0;top:0').querySelector('#fl');
 const n=el(d,'','left:690px;right:40px;text-align:center;direction:ltr'),nn=tx(n,'0%',156,RD,'line-height:1.1;font-variant-numeric:tabular-nums');n.style.top=LV(30)-92+'px';
 return t=>{const v=t-20,q=30*tw(v,.3,1.7,'io');words(a,v,.05);nn.ws[0].textContent=Math.round(q)+'%';T(n,0,0,1+.2*Math.exp(-Math.max(0,v-1.65)*7)*(v>1.65));
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,1080,1920);const z=1+.025*v;x.translate(CX,1100);x.scale(z,z);x.translate(-CX,-1100);
  const g=x.createRadialGradient(0,0,10,0,0,250);g.addColorStop(0,'rgba(20,36,80,.45)');g.addColorStop(1,'rgba(20,36,80,0)');x.save();x.translate(CX+20,BT);x.scale(1,.13);x.fillStyle=g;x.fillRect(-250,-250,500,500);x.restore();
  x.drawImage(I.empty,CX-W/2,TP,W,1292);
  if(q>.2){const y=LV(q),sl=Math.sin(v*9)*7*Math.exp(-Math.max(0,v-1.5)*3)*lin(v,.3,.6),L=CX-108,Rr=CX+108;x.save();x.beginPath();x.moveTo(L-4,y-sl);x.bezierCurveTo(L+60,y-sl+17,Rr-60,y+sl+17,Rr+4,y+sl);x.lineTo(Rr+4,BT+20);x.lineTo(L-4,BT+20);x.clip();const hh=368;x.drawImage(I.tubeR,46,1483-hh,230,hh,CX-114.9*s,BT-hh*s+1,230*s,hh*s);x.restore();
   x.save();x.fillStyle='#a3151b';x.beginPath();x.ellipse(CX,y,105,14,sl/105,0,7);x.fill();x.strokeStyle='rgba(255,150,140,.75)';x.lineWidth=3;x.beginPath();x.ellipse(CX,y,103,13,sl/105,.15,Math.PI-.15);x.stroke();x.restore()}
  const w=E.i3(lin(v,1.95,2.5)),Y=mix(2050,-80,w);let p=`M0 1920V${Y}`;for(let k=0;k<=1080;k+=30)p+=`L${k} ${(Y+Math.sin(k*.008+v*9)*60).toFixed(1)}`;fl.setAttribute('d',p+'V1920Z')}});

/* ---------- 6. 30% slam ---------- */
scene(22.5,27.5,`radial-gradient(circle at 50% 45%,#f04a42,${RD} 38%,${DR})`,d=>{
 const ray=el(d,'',`left:-700px;top:-300px;width:2480px;height:2480px;background:repeating-conic-gradient(rgba(255,255,255,0) 0deg,rgba(255,255,255,.11) 9deg,rgba(255,255,255,0) 18deg);-webkit-mask-image:radial-gradient(circle,transparent 12%,#000 30%,transparent 70%);mask-image:radial-gradient(circle,transparent 12%,#000 30%,transparent 70%)`);
 el(d,'',`left:0;right:0;bottom:0;height:900px;background:${half('#fff',.3,30)};opacity:.13;-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)`);
 const tb=[[ -40,1150,-22],[830,300,24],[850,1250,-16],[-30,330,18]].map(([x,y,r],i)=>{const e=cut(d,i%2?'micro':'tube',i%2?300:290,`left:${x}px;top:${y}px`);e.r=r;e.style.opacity=0;return e}).slice(0,0);
 const h=head(d,330,0),a=strip(h,'خصم',150,N,WH,-3),b=el(h,'','direction:ltr;margin-top:6px',''),bt=tx(b,'30%',500,WH,'line-height:1.08;letter-spacing:-14px;text-shadow:0 22px 50px rgba(70,0,12,.55),0 4px 8px rgba(70,0,12,.4)'),c=strip(h,'على تحاليلك',116,WH,N,2);c.style.marginTop='26px';
 const g=head(d,1330),g1=tx(g,'بمناسبة مرور سنتين',84,WH,'text-shadow:0 6px 24px rgba(80,0,10,.55)'),g2=tx(g,'على افتتاح المعمل',84,'#ffe3a0','text-shadow:0 6px 24px rgba(80,0,10,.55)');
 h.style.zIndex=g.style.zIndex=2;
 const cf=[...Array(46)].map((_,i)=>{const e=el(d,'',`left:540px;top:760px;width:${14+rnd()*18}px;height:${22+rnd()*22}px`);{const z=56+rnd()*70;e.style.width=e.style.height=z+'px';e.style.background=`url(a/conf.png) ${-Math.floor(rnd()*38)*z}px 0/${38*z}px ${z}px`;if(i%7==0)e.style.filter='blur(5px)'}const a=rnd()*6.283,s=500+rnd()*800;e.p=[Math.cos(a)*s,Math.sin(a)*s*1.25,rnd()*900-450];return e});
 return t=>{const v=t-22.5;ray.style.transform=`rotate(${v*9}deg)`;const k=mix(3.4,1,E.o5(lin(v,.0,.3)));const beat=(v%.5)/.5,bp=v>1?.035*Math.exp(-beat*5):0;const sh=v<.7&&v>.12?Math.sin(v*95)*16*Math.exp(-(v-.12)*7):0;T(bt,sh,-sh*.6,k+bp,0,cl(v*12));pop(a,v,.5,0,0,-3);swipe(c,v,.95,-1);words(g1,v,1.9,.09);words(g2,v,2.25,.09);
  cf.forEach((e,i)=>{const u=E.o3(lin(v,.1,1.5));T(e,e.p[0]*u,e.p[1]*u+260*v*v*.35,1,e.p[2]*u+v*60,v>.1?1-lin(v,1.9,2.9):0)})}});

/* ---------- 7. need tests? ---------- */
const chip=(p,s,css)=>{const e=el(p,`<svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="${RD}"/><path d="M12 23l7 7 13-15" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,`display:flex;align-items:center;gap:16px;background:#fff;border-radius:22px;padding:10px 26px 12px;box-shadow:0 14px 30px rgba(8,16,40,.28);${css}`);e.l=tx(e,s,50,N);return e};
scene(27.5,30.5,`linear-gradient(200deg,#cfe0f7,${SF} 50%,#b9d0f0)`,d=>{
 const c=el(d,'',`left:-160px;top:760px;width:1400px;height:1400px;border-radius:50%;background:${ball('#5fa3ea',B,'#173a78')}`);el(c,'',`inset:0;border-radius:50%;background:${half('#fff',.3,30)};opacity:.16`);
 const m=cut(d,'man',980,'left:50px;top:800px');
 const lines=el(m,`<svg viewBox="0 0 967 1146" width="980" style="display:block">${[0,1,2,3].map(i=>`<g transform="translate(${300+i*2},${662+i*50}) rotate(9)"><path class="ck" d="M300 2l10 11 20-24" fill="none" stroke="${RD}" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/><rect class="br" x="${60+(i%2)*40}" y="-6" width="${215-(i%2)*40}" height="13" rx="6" fill="${N}"/></g>`).join('')}</svg>`,'left:0;top:0');
 const h=head(d,200),a=tx(h,'مطلوب منك',120,N),b=strip(h,'تحاليل؟',190,WH,RD,-2);b.style.marginTop='20px';
 const ch=[chip(d,'صورة دم','right:50px;top:800px'),chip(d,'سكر','left:60px;top:850px'),chip(d,'غدة درقية','left:44px;top:1010px')];
 return t=>{const v=t-27.5;words(a,v,.05);swipe(b,v,.35,1);T(c,0,(1-tw(v,0,.5,'o5'))*900,1);const k=E.bk(lin(v,.08,.55));T(m,0,Math.max(-12,(1-k)*1100),1+.02*v,J(t)*.3);
  lines.querySelectorAll('.br').forEach((e,i)=>{const u=tw(v,.7+i*.18,1+i*.18);e.style.transformOrigin='275px 0';e.style.transform=`scaleX(${u})`});lines.querySelectorAll('.ck').forEach((e,i)=>e.setAttribute('stroke-dashoffset',1-lin(v,.95+i*.18,1.1+i*.18)));ch.forEach((e,i)=>pop(e,v,1+i*.25,0,Math.sin(v*3+i)*8,[4,-5,3][i]))}});

/* ---------- 8. check on your health ---------- */
scene(30.5,33.5,PAPER,d=>{
 el(d,'',`inset:0;background:${half('#2769b7')};opacity:.12;-webkit-mask-image:linear-gradient(160deg,#000,transparent 50%);mask-image:linear-gradient(160deg,#000,transparent 50%)`);
 const ht=el(d,'<img src="a/heart.png" style="width:100%;display:block">','left:110px;top:745px;width:860px;filter:drop-shadow(0 44px 36px rgba(90,8,18,.38))');
 const ec=el(d,`<svg width="1080" height="500" viewBox="0 0 1080 500"><path id="ec" d="M1080 250H820l30-1-40-40-40 41H690L650 60 590 440 545 180 510 250H420l-40-46-40 46H0" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/></svg>`,'left:0;top:850px;filter:drop-shadow(0 0 14px rgba(255,120,110,.95)) drop-shadow(0 3px 5px rgba(90,0,10,.6))');
 const f=cut(d,'tube',470,'left:300px;top:1110px');
 const h=head(d,225),a=tx(h,'أو حابب تطمن',118,N),b=strip(h,'على صحتك؟',160,WH,B,-2);b.style.marginTop='20px';
 return t=>{const v=t-30.5;words(a,v,.05);swipe(b,v,.4,-1);const k=E.bk2(lin(v,.1,.55)),be=(v%.75)/.75;T(ht,0,0,Math.max(.001,k)*(1+.06*Math.exp(-be*6)+.035*Math.exp(-Math.abs(be-.28)*20)),J(t)*.4,k>0?1:0);ec.querySelector('#ec').setAttribute('stroke-dashoffset',1-tw(v,.6,1.7,'l'));const q=E.bk(lin(v,.35,.85));T(f,0,Math.max(-12,(1-q)*900),1,5+J(t,4)*.5)}});

/* ---------- 9. now ---------- */
scene(33.5,34.5,`radial-gradient(circle at 50% 48%,#ff6a60,${RD} 42%,${DR})`,d=>{const h=head(d,820),a=tx(h,'ده وقتك!',196,WH,'line-height:1.2;text-shadow:0 18px 44px rgba(70,0,12,.55)');const r=[0,1,2].map(i=>el(d,'',`left:-60px;top:360px;width:1200px;height:1200px;border-radius:50%;border:${9-i*2}px solid rgba(255,255,255,.55)`));
 return t=>{const v=t-33.5;words(a,v,0,.1,'slam');r.forEach((e,i)=>{const u=lin(v,.12+i*.12,.9+i*.12);T(e,0,0,.2+1.3*E.o3(u),0,u>0?1-u:0)})}});

/* ---------- 10. calendar ---------- */
scene(34.5,37.5,`radial-gradient(circle at 50% 55%,${B},${N} 78%)`,d=>{
 el(d,'',`inset:0;background:${half('#ffffff',.3,30)};opacity:.08`);
 const h=head(d,190),a=tx(h,'العرض ساري',112,WH),b=strip(h,'لآخر الشهر بس!',118,WH,RD,-2);b.style.marginTop='20px';
 const c=el(d,'<img src="a/cal.png" style="width:100%;display:block">','left:90px;top:640px;width:900px;filter:drop-shadow(0 46px 44px rgba(2,8,30,.6));transform-origin:50% 0');
 const cs=[];for(let i=1;i<=31;i++){const q=i-1,row=Math.floor(q/7),col=q%7,last=i==31;const e=el(c,`<svg width="100" height="100" viewBox="0 0 100 100" style="position:absolute;left:5px;top:16px;overflow:visible">${last?'':`<path class="x" d="M22 76L78 24" fill="none" stroke="${RD}" stroke-width="10" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`}</svg>`,`right:${65+col*110}px;top:${236+row*138}px;width:110px;height:132px;text-align:center`);e.n=el(e,String(i),`left:0;right:0;top:0;font-size:58px;line-height:132px;color:${N}`);cs.push(e)}
 const L=cs[30];const big=el(c,`<svg width="168" height="168" viewBox="0 0 230 230"><path id="cir" d="M190 60C150 10 50 16 28 90 8 170 80 214 140 204 210 190 226 110 176 50 160 34 140 28 118 28" fill="none" stroke="${RD}" stroke-width="13" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/></svg>`,`right:${65+2*110-29}px;top:${236+4*138-18}px;width:230px;height:230px`);
 const lab=strip(c,'آخر يوم',74,WH,N,-4);lab.style.cssText+=';position:absolute;left:76px;top:812px';
 return t=>{const v=t-34.5;words(a,v,.05);swipe(b,v,.35,1);const k=E.bk(lin(v,0,.5));T(c,0,(1-k)*1300,1,(1-k)*8+Math.sin(v*2.4)*.8*lin(v,.4,1));cs.forEach((e,i)=>{if(i<30){const u=lin(v,.55+i*.034,.62+i*.034);e.querySelector('.x').setAttribute('stroke-dashoffset',1-u);e.n.style.opacity=1-.6*u}});const q=lin(v,1.65,1.95);big.querySelector('#cir').setAttribute('stroke-dashoffset',1-q);big.style.opacity=q>0?1:0;L.n.style.color=v>1.65?RD:N;L.n.style.transform=`scale(${1+.35*tw(v,1.6,1.9,'bk')})`;pop(lab,v,1.95,0,0,-4)}});

/* ---------- 11. candle going out ---------- */
scene(37.5,41.5,'transparent',d=>{d.classList.add('dk');const h=head(d,200),a=tx(h,'الحق العرض',150,'#ffd98a'),b=tx(h,'قبل ما الشمعة تطفي!',88,WH);const g=head(d,200),e=tx(g,'متأجلش…',150,WH),f=tx(g,'الخصم مش هيستنى',98,'#ff6a5e');
 return t=>{const v=t-37.5;hide(h,1-lin(v,2.25,2.4));h.style.display=v<2.4?'':'none';g.style.display=v>=2.4?'':'none';words(a,v,.15,.13);words(b,v,.75,.13);words(e,v,2.5,.1,'slam');words(f,v,2.9,.11)}});

/* ---------- 12. how to book ---------- */
const IC={ph:'<path d="M30 22c5-5 11-3 14 3l6 11c2 4 1 8-3 11l-5 4c4 9 11 16 20 20l4-5c3-4 7-5 11-3l11 6c6 3 8 9 3 14l-6 6c-6 6-16 6-27 0C39 79 25 65 18 47c-4-9-2-16 3-20z" fill="#fff"/>',
 wa:'<path d="M50 14a36 36 0 0 0-31 54l-5 18 19-5a36 36 0 1 0 17-67z" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><path d="M38 34c3-3 6-2 7 1l3 6c1 2 0 4-2 6 3 6 6 9 12 11 2-3 4-3 6-2l6 3c3 1 3 4 0 7-5 5-13 4-21-1-7-5-12-11-14-18-1-6 0-10 3-13z" fill="#fff"/>',
 hm:'<path d="M50 14L12 48h10v36h56V48h10z" fill="#fff"/><path d="M50 42c8 11 12 16 12 23a12 12 0 0 1-24 0c0-7 4-12 12-23z" fill="#e0302a"/>'};
scene(41.5,45.5,PAPER,d=>{
 const c=el(d,'',`left:-300px;top:900px;width:1300px;height:1300px;border-radius:50%;background:${ball('#ff6a60',RD,DR)}`);el(c,'',`inset:0;border-radius:50%;background:${half('#fff',.3,30)};opacity:.14`);
 const m=cut(d,'guy',800,'left:-90px;top:945px');const sc=el(m,`<svg width="66" height="66" viewBox="0 0 100 100"><g>${IC.ph}</g></svg>`,`left:0;top:0;display:none`);
 const h=head(d,200),a=tx(h,'احجز دلوقتي!',160,RD,'line-height:1.25'),b=tx(h,'سهلة وسريعة',84,N,'margin-top:-4px');
 const rows=[['ph','اتصل بينا',N],['wa','ابعت واتساب','#1f7a45']].map(([i,s,cl2],k)=>{const e=el(d,`<div style="width:104px;height:104px;border-radius:30px;background:${cl2};display:flex;align-items:center;justify-content:center;flex:none"><svg width="72" height="72" viewBox="0 0 100 100">${IC[i]}</svg></div>`,`right:56px;top:${560+k*160}px;display:flex;align-items:center;gap:26px;background:#fff;border-radius:40px;padding:10px 12px 10px 42px;box-shadow:0 16px 34px rgba(8,16,40,.22)`);e.l=tx(e,s,66,N);return e});
 const nb=el(d,'',`left:70px;right:70px;top:1480px;height:160px;border-radius:85px;background:${N};box-shadow:0 20px 44px rgba(8,16,40,.5),0 0 0 10px #fff;display:flex;align-items:center;justify-content:center;direction:ltr`);const nt=tx(nb,'01141130500',110,WH,'letter-spacing:3px;line-height:1.2;padding-bottom:6px');
 return t=>{const v=t-41.5;words(a,v,0,.1,'slam');words(b,v,.3);T(c,0,(1-tw(v,0,.5,'o5'))*900,1);const k=E.bk(lin(v,.1,.6));T(m,(1-k)*-900,0,1+.02*v,J(t)*.35);rows.forEach((e,i)=>{const u=E.bk(lin(v,1.6+i*.88,2.0+i*.88));T(e,(1-u)*900,0,1,0,u>0?1:0)});const q=E.bk2(lin(v,1.15,1.55));const pu=v>1.6?.03*Math.exp(-((v%.5)/.5)*5):0;T(nb,0,0,Math.max(.001,q)+pu,0,q>0?1:0)}});

/* ---------- 13. end card ---------- */
scene(45.5,51.5,PAPER,d=>{
 el(d,'',`inset:0;background:${half('#2769b7')};opacity:.10;-webkit-mask-image:linear-gradient(200deg,#000,transparent 45%);mask-image:linear-gradient(200deg,#000,transparent 45%)`);
 const lg=el(d,logoSVG('z',620),'left:245px;top:100px');const core=lg.querySelector('#zc'),ring=lg.querySelector('#zr'),dots=[...lg.querySelectorAll('.zd')];core.style.transformOrigin='333px 381px';dots.forEach(x=>{x.style.transformBox='fill-box';x.style.transformOrigin='center'});
 const h=head(d,760,0),o=el(h,'',`display:flex;align-items:center;gap:34px;background:${RD};border-radius:46px;padding:14px 50px 20px;box-shadow:0 20px 40px rgba(165,30,39,.4)`,''),o1=tx(o,'خصم',104,WH,'line-height:1.2'),o2=tx(o,'30%',176,WH,'direction:ltr;line-height:1.1');const o3=tx(h,'لآخر الشهر بس',92,N,'margin-top:16px');
 const ba=el(d,torn(1080,800,N,16).replace('<svg','<svg width="1080" height="800"'),'left:0;top:1150px;width:1080px;height:800px');
 const g=head(d,1205,4),n=tx(g,'01141130500',122,WH,'direction:ltr;letter-spacing:3px;line-height:1.2'),ad=tx(g,'زفتى – أول شارع أبو الحسايب',56,WH),ad2=tx(g,'أمام مسجد الفخراني',56,WH,'margin-top:-6px'),we=tx(g,'emtiazlab.com',54,'#ffb8b2','direction:ltr;margin-top:6px');
 return t=>{const v=t-45.5;const k=E.bk(lin(v,.05,.55));core.style.transform=`scale(${Math.max(.001,k)})`;ring.setAttribute('stroke-dasharray',`${1425.5*tw(v,.2,1.2,'io')} 1901`);ring.style.opacity=v>.21?1:0;dots.forEach((x,i)=>x.style.transform=`scale(${Math.max(.001,E.bk2(lin(v,(i==0?.2:1.55-i*.09),(i==0?.2:1.55-i*.09)+.3)))})`);
  pop(o,v,.45);if(v>1)T(o,0,0,1+.16*Math.exp(-Math.max(0,v-2.1)*5)*(v>2.1)+.10*Math.exp(-Math.max(0,v-2.45)*5)*(v>2.45));words(o3,v,.75);o3.style.transform=`scale(${1+.15*Math.exp(-Math.max(0,v-3.5)*4)*(v>3.5)})`;T(ba,0,(1-tw(v,.35,.8,'o5'))*800,1);words(n,v,.95,.1,'slam');words(ad,v,1.35,.06);words(ad2,v,1.6,.06);words(we,v,1.95)}});

/* ---------- live clips ---------- */
const clip=(d,n)=>{const im=el(d,'<img style="width:1080px;height:1920px;display:block">','left:0;top:0;width:1080px;height:1920px;transform-origin:50% 45%');im.i=im.firstChild;im.go=async f=>{const u=`c${n}/${String(Math.round(cl(f,1,96))).padStart(3,'0')}.jpg`;if(im.u!=u){im.u=u;im.i.src=u;await im.i.decode()}};return im};
scene(0,0,N,d=>{const c=clip(d,1);el(d,'','left:0;right:0;bottom:0;height:1200px;background:linear-gradient(0deg,rgba(12,24,60,.85),transparent)');
 const h=head(d,1010),p=el(h,'','transform:rotate(-2deg);filter:drop-shadow(0 18px 24px rgba(4,10,30,.55))','strip');p.innerHTML=torn(900,300,RD,9);p.rot=-2;const b=el(p,'','position:relative;display:flex;align-items:baseline;gap:34px;padding:6px 66px 22px',''),n=tx(b,'730',215,WH,'line-height:1.2;direction:ltr;font-variant-numeric:tabular-nums'),y=tx(b,'يوم',124,WH,'line-height:1.2');n.style.minWidth='405px';n.style.textAlign='center';
 return async v=>{c.style.transform=`scale(${1.02+.03*v})`;swipe(p,v,.05,1);n.ws[0].textContent=Math.round(730*tw(v,.2,1.45,'o3'));n.style.transform=`scale(${1+.14*Math.exp(-Math.max(0,v-1.4)*7)*(v>1.4)})`;await c.go(20+v*30)}});
scene(0,0,WH,d=>{const c=clip(d,3);const b=el(d,torn(1080,700,N,16).replace('<svg','<svg width="1080" height="700"'),'left:0;top:-50px;width:1080px;height:700px');
 const h=head(d,170),a=tx(h,'شكرًا',240,WH,'line-height:1.25'),q=strip(h,'على ثقتكم فينا',86,WH,RD,-2);q.style.marginTop='2px';
 return async v=>{c.style.transform=`scale(${1+.02*v})`;T(b,0,-(1-tw(v,0,.4,'o5'))*700,1);words(a,v,.2,.1,'slam');swipe(q,v,.7,1);await c.go(1+v*30)}});
scene(0,0,N,d=>{const c=clip(d,2);const h=head(d,1070,8),a=strip(h,'أو نجيلك',124,WH,RD,-2),b=strip(h,'لحد البيت',150,N,WH,1.5);
 return async v=>{c.style.transform=`scale(${1.03+.02*v})`;swipe(a,v,.1,1);swipe(b,v,.45,-1);await c.go(14+v*30)}});

/* ---------- edit: real time -> scene time (follows the voice-over) ---------- */
const TLN=[
 {s:0,gl:1,m:[[0,0],[2,2],[3.55,3.79],[3.95,4.5],[5.1,5.3],[6.55,6.0],[6.68,6.2],[8.6,8.7]]},
 {s:13,m:[[8.6,0],[10.7,2.1]]},{s:1,m:[[10.7,10],[13,13.6]]},{s:14,m:[[13,0],[15.3,2.3]]},
 {s:3,gl:1,m:[[15.3,17],[17.2,19],[18.5,20.6]]},{s:4,m:[[18.5,20],[20.5,22.5]]},{s:5,m:[[20.5,22.5],[21.9,24.35],[24.9,27.5]]},
 {s:6,m:[[24.9,27.5],[26.6,30.5]]},{s:7,m:[[26.6,30.5],[28.7,33.5]]},{s:8,m:[[28.7,33.5],[29.8,34.5]]},{s:9,m:[[29.8,34.5],[32.3,37.5]]},
 {s:10,gl:1,m:[[32.3,37.5],[34.7,39.9],[37.1,41.5]]},{s:11,m:[[37.1,41.5],[40.6,45]]},{s:15,m:[[40.6,0],[43,2.4]]},{s:12,m:[[43,45.5],[49,51.5]]}];
export function locate(T){const g=TLN.find(g=>T<g.m[g.m.length-1][0])||TLN[TLN.length-1];let i=1;while(i<g.m.length-1&&T>g.m[i][0])i++;const[a,p]=g.m[i-1],[b,q]=g.m[i];return{g,t:Math.min(p+(q-p)*(T-a)/(b-a),g.m[g.m.length-1][1]-1e-4)}}
const WIPE=[[8.6,1],[13,-1],[24.9,-1],[32.3,1],[43,-1]],PUNCH=[10.7,15.3,26.6,37.1,40.6],wp=document.getElementById('wipe'),fl=el(wp,'','left:0;top:0;width:1080px;height:1920px;background:#fff'),bx=el(wp,'<svg width="0" height="0"><filter id="mb" x="-20%" width="140%" y="0" height="100%"><feGaussianBlur stdDeviation="0 0"/></filter></svg>').querySelector('feGaussianBlur'),glc=document.getElementById('gl');
const bug=el(document.getElementById('top'),logoSVG('bug',150).replace('viewBox="0 0 700 700"','viewBox="13.3 61 640 640"').replaceAll('stroke-width="6"','stroke-width="13"').replaceAll('r="9"','r="13"'),'left:882px;top:52px;width:150px;height:150px;border-radius:50%;background:#fff;box-shadow:0 10px 28px rgba(8,16,40,.32),0 0 0 6px #fff');
export async function dom(T0){const{g,t}=locate(T0),S=SC[g.s];for(const s of SC)s.d.style.display=s===S?'block':'none';await S.f(t);
 let pz=0,fo=0;for(const c of PUNCH){const v=T0-c;if(v>=0&&v<.3){pz=1-E.o3(v/.3);fo=.75*(1-lin(v,0,.16))}else if(v<0&&v>-.1)pz=.5*(1+v/.1)}
 S.d.style.transform=`scale(${1+.16*pz})`;fl.style.opacity=fo;
 let wx=0,wb=0;for(const[c,dir]of WIPE){const v=T0-c;if(v>=-.2&&v<0){const u=E.i3(1+v/.2);wx=-dir*u;wb=u}else if(v>=0&&v<.3){const u=1-E.o3(v/.3);wx=dir*u;wb=u}}
 bx.setAttribute('stdDeviation',`${(wb*95).toFixed(1)} 0`);for(const e of[root,glc]){e.style.transform=wb>.004?`translateX(${(wx*300).toFixed(1)}px) scale(${1+.6*wb})`:'';e.style.filter=wb>.02?'url(#mb)':''}
 const o=T0>7&&T0<42.8;T(bug,0,0,o?E.bk(lin(T0,7,7.4)):.001,0,o?1:0)}
/* QA: text vs text overlap + margins, on settled words */
window.qa=()=>{const L=[];for(const s of SC)if(s.d.style.display=='block')s.d.querySelectorAll('.tx').forEach(e=>{const ws=[...e.querySelectorAll('.w')];let o=1;for(let p=ws[0];p&&p!==s.d;p=p.parentElement)o*=+getComputedStyle(p).opacity;if(o<.9||!e.offsetParent)return;const g=document.createRange();g.selectNodeContents(e);const r=ws.map(w=>w.getBoundingClientRect()),fs=parseFloat(e.style.fontSize);const b={l:Math.min(...r.map(x=>x.left)),R:Math.max(...r.map(x=>x.right)),t:Math.min(...r.map(x=>x.top)),b:Math.max(...r.map(x=>x.bottom)),s:e.textContent};const m=(b.t+b.b)/2;b.t=m-fs*.42;b.b=m+fs*.5;L.push(b)});
 const out=[];L.forEach((a,i)=>{if(a.l<36||a.R>1044)out.push(['edge',a.s,a.l|0,a.R|0]);L.slice(i+1).forEach(c=>{const x=Math.min(a.R,c.R)-Math.max(a.l,c.l),y=Math.min(a.b,c.b)-Math.max(a.t,c.t);if(x>2&&y>4)out.push(['hit',a.s,c.s,x|0,y|0])})});return out};
