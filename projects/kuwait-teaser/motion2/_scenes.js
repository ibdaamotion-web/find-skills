// ===================== V4: cinematic full-bleed + 3D flying icons =====================
// ---------- photo full-bleed with Ken Burns + grade; returns mapper image->canvas
function PX(name,t,t0,t1,o={}){const im=srcFor(name,t,t0,t1);if(!im||!im.width)return null;
  const k=p(t,t0,t1),z=lerp(o.z0??1.12,o.z1??1.0,o.ease?o.ease(k):k);const fx=o.fx??.5,fy=o.fy??.5; // focus point (0..1 of image)
  const r=Math.max(W/im.width,H/im.height)*z,dw=im.width*r,dh=im.height*r;
  let ox=W/2-fx*dw+(fx-.5)*dw*(1-1/z)*0, oy=H/2-fy*dh;ox=cl(ox,W-dw,0);oy=cl(oy,H-dh,0);
  ox+=(o.px??0)*k;oy+=(o.py??0)*k;
  x.drawImage(im,ox,oy,dw,dh);
  // grade: navy shadows + warm highlights
  if(o.grade!==false){x.save();x.globalCompositeOperation='multiply';x.fillStyle=o.mul||'rgba(150,170,230,1)';x.globalAlpha=.35;x.fillRect(0,0,W,H);x.restore();
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(4,8,18,.55)');g.addColorStop(.35,'rgba(4,8,18,0)');g.addColorStop(.7,'rgba(4,8,18,0)');g.addColorStop(1,'rgba(4,8,18,.75)');x.fillStyle=g;x.fillRect(0,0,W,H);}
  if(o.dim){x.fillStyle=`rgba(4,8,18,${o.dim})`;x.fillRect(0,0,W,H);}
  return (u,v)=>[ox+u*r,oy+v*r];}
// ---------- entry transitions (draw scene f clipped by a growing shape)
function enter(type,t,t0,dur,f){const k=p(t,t0,t0+dur);if(k<=0)return;if(k>=1){f();return;}const e=eio(k);x.save();x.beginPath();
  if(type=='slit'){const h=H*e;x.rect(0,H/2-h/2,W,h);}
  else if(type=='wipe'){const X=-600+e*(W+1200);x.moveTo(X-500,0);x.lineTo(X+300,0);x.lineTo(X-300,H);x.lineTo(X-1100,H);x.lineTo(-2000,H);x.lineTo(-2000,0);x.closePath();}
  else if(type=='iris'){x.arc(o_ix,o_iy,e*2300,0,7);}
  else if(type=='zoom'){x.rect(0,0,W,H);}
  else if(type=='left'){x.rect(W*(1-e),0,W,H);}
  else x.rect(0,0,W,H);
  x.clip();if(type=='zoom'){x.globalAlpha=e;x.translate(W/2,H/2);x.scale(1.4-.4*e,1.4-.4*e);x.translate(-W/2,-H/2);}
  f();x.restore();
  // gold edge for slit / wipe
  x.save();x.shadowColor=GD;x.shadowBlur=30;x.fillStyle=GD;
  if(type=='slit'){const h=H*e;x.fillRect(0,H/2-h/2-3,W,6);x.fillRect(0,H/2+h/2-3,W,6);}
  if(type=='wipe'){const X=-600+e*(W+1200);x.beginPath();x.moveTo(X+300,0);x.lineTo(X+312,0);x.lineTo(X-288,H);x.lineTo(X-300,H);x.fill();}
  x.restore();}
let o_ix=540,o_iy=960;
// ---------- 3D app icons
const ICK=['ig','tt','yt','fb','x','wa','sc','li'];
function icon3D(kind,cx,cy,s,rot=0,a=1,check=0){if(s<=2||a<=0)return;x.save();x.globalAlpha=a;x.translate(cx,cy);x.rotate(rot);
  const r=s*.24,h=s/2,d=s*.09;
  // extrusion
  x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.roundRect(-h+d*.6,-h+d*1.6,s,s,r);x.fill();
  const face={ig:null,tt:'#111',yt:'#FF0033',fb:'#1877F2',x:'#0d0d0d',wa:'#25D366',sc:'#FFFC00',li:'#0A66C2'}[kind];
  const dark={ig:'#7a1e8f',tt:'#000',yt:'#a3001f',fb:'#0b4fa8',x:'#000',wa:'#128C4A',sc:'#bdb800',li:'#064a8c'}[kind];
  x.fillStyle=dark;x.beginPath();x.roundRect(-h,-h+d,s,s,r);x.fill();
  let fill=face;if(kind=='ig'){const g=x.createLinearGradient(-h,h,h,-h);g.addColorStop(0,'#FEDA75');g.addColorStop(.3,'#FA7E1E');g.addColorStop(.6,'#D62976');g.addColorStop(1,'#4F5BD5');fill=g;}
  x.fillStyle=fill;x.beginPath();x.roundRect(-h,-h,s,s,r);x.fill();
  // gloss
  const gl=x.createLinearGradient(0,-h,0,h*.2);gl.addColorStop(0,'rgba(255,255,255,.45)');gl.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gl;x.beginPath();x.roundRect(-h+s*.05,-h+s*.04,s*.9,s*.5,r*.8);x.fill();
  // glyph
  x.strokeStyle='#fff';x.fillStyle='#fff';x.lineCap='round';x.lineJoin='round';const u=s/100;
  if(kind=='ig'){x.lineWidth=7*u;x.beginPath();x.roundRect(-28*u,-28*u,56*u,56*u,16*u);x.stroke();x.beginPath();x.arc(0,0,13*u,0,7);x.stroke();disc(18*u,-18*u,4*u,'#fff',a);}
  else if(kind=='tt'){const note=(dx,dy,col)=>{x.strokeStyle=col;x.lineWidth=9*u;x.beginPath();x.moveTo(6*u+dx,-30*u+dy);x.lineTo(6*u+dx,14*u+dy);x.stroke();x.beginPath();x.arc(-6*u+dx,14*u+dy,12*u,0,7);x.stroke();x.beginPath();x.moveTo(6*u+dx,-30*u+dy);x.quadraticCurveTo(10*u+dx,-14*u+dy,26*u+dx,-12*u+dy);x.stroke();};
    note(-3*u,-2*u,'#25F4EE');note(3*u,2*u,'#FE2C55');note(0,0,'#fff');}
  else if(kind=='yt'){x.beginPath();x.roundRect(-32*u,-22*u,64*u,44*u,12*u);x.fill();x.fillStyle='#FF0033';x.beginPath();x.moveTo(-8*u,-12*u);x.lineTo(14*u,0);x.lineTo(-8*u,12*u);x.fill();}
  else if(kind=='fb'){x.font=`900 ${78*u}px DejaVu Sans`;x.textAlign='center';x.textBaseline='middle';x.fillText('f',6*u,8*u);}
  else if(kind=='x'){x.lineWidth=9*u;x.beginPath();x.moveTo(-22*u,-24*u);x.lineTo(22*u,24*u);x.moveTo(22*u,-24*u);x.lineTo(-22*u,24*u);x.stroke();}
  else if(kind=='wa'){x.lineWidth=7*u;x.beginPath();x.arc(0,-2*u,26*u,.6,Math.PI*2+.2);x.stroke();x.beginPath();x.moveTo(-20*u,16*u);x.lineTo(-26*u,30*u);x.lineTo(-10*u,24*u);x.fill();x.beginPath();x.arc(-2*u,-2*u,10*u,.3,2.4);x.lineWidth=8*u;x.stroke();}
  else if(kind=='sc'){x.fillStyle='#fff';x.strokeStyle='#111';x.lineWidth=4*u;x.beginPath();x.moveTo(-24*u,20*u);x.quadraticCurveTo(-22*u,-30*u,0,-30*u);x.quadraticCurveTo(22*u,-30*u,24*u,20*u);x.lineTo(14*u,16*u);x.lineTo(6*u,24*u);x.lineTo(0,18*u);x.lineTo(-6*u,24*u);x.lineTo(-14*u,16*u);x.closePath();x.fill();x.stroke();}
  else if(kind=='li'){x.font=`800 ${58*u}px DejaVu Sans`;x.textAlign='center';x.textBaseline='middle';x.fillText('in',0,4*u);}
  // blue check badge
  if(check>0){const cs=s*.34*eob(cl(check));x.save();x.translate(h*.78,h*.78);disc(0,0,cs/2+3*u,'#fff',a);disc(0,0,cs/2,'#1D9BF0',a);x.lineWidth=cs*.14;x.strokeStyle='#fff';x.beginPath();x.moveTo(-cs*.22,0);x.lineTo(-cs*.05,cs*.17);x.lineTo(cs*.24,-cs*.17);x.stroke();x.restore();}
  x.restore();}
// flight: from (sx,sy) to (ex,ey) with arc + growth toward camera + motion trail
function fly(kind,t,t0,dur,sx,sy,ex,ey,s0,s1,spin=1,trail=true){const k=p(t,t0,t0+dur);if(k<=0||k>=1)return;
  const pos=kk=>{const e=eo(kk);const mx=(sx+ex)/2+(ey-sy)*.25*spin,my=(sy+ey)/2-(ex-sx)*.25*spin;return[(1-e)*(1-e)*sx+2*(1-e)*e*mx+e*e*ex,(1-e)*(1-e)*sy+2*(1-e)*e*my+e*e*ey,lerp(s0,s1,ei(kk)),spin*(1-e)*2.5];};
  const fa=k<.08?k/.08:k>.85?(1-k)/.15:1;
  if(trail)for(let j=3;j>=1;j--){const q=pos(Math.max(0,k-j*.03));icon3D(kind,q[0],q[1],q[2],q[3],fa*.15*(4-j)/3);}
  const q=pos(k);icon3D(kind,q[0],q[1],q[2],q[3],fa);}
// screen UI drawn inside a photo's blank screen (affine from TL,TR,BL in image px)
function screen(map,TL,TR,BL,draw){if(!map)return;const a=map(...TL),b=map(...TR),c2=map(...BL);x.save();x.transform((b[0]-a[0])/1000,(b[1]-a[1])/1000,(c2[0]-a[0])/1000,(c2[1]-a[1])/1000,a[0],a[1]);
  x.beginPath();x.roundRect(0,0,1000,1000,40);x.clip();draw();x.restore();}
function gradeTop(h=700,a=.75){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(3,6,14,${a})`);g.addColorStop(1,'rgba(3,6,14,0)');x.fillStyle=g;x.fillRect(0,0,W,h);}
function gradeBot(h=800,a=.85){const g=x.createLinearGradient(0,H-h,0,H);g.addColorStop(0,'rgba(3,6,14,0)');g.addColorStop(1,`rgba(3,6,14,${a})`);x.fillStyle=g;x.fillRect(0,H-h,W,h);}
function streaks(t,a=1){x.save();x.globalCompositeOperation='screen';for(let i=0;i<6;i++){const y=((i*331+t*420*(i%2?1:-1.3))%2400+2400)%2400-240;x.globalAlpha=a*.18;const g=x.createLinearGradient(0,y,W,y-260);g.addColorStop(0,'rgba(46,196,255,0)');g.addColorStop(.5,i%3?'rgba(46,196,255,1)':'rgba(232,176,75,1)');g.addColorStop(1,'rgba(46,196,255,0)');x.fillStyle=g;x.fillRect(0,y,W,5);}x.restore();}

// ===================== SCENES =====================
function V1(t){ // HOOK 0 - 4.62
  if(t>=Tm.tkhyl+.1)return;
  // opening light lines
  if(t<1.3){const k=eo(p(t,.05,.7));[[GD,-40],[WH,0],[R,40]].forEach(([c0,o],i)=>{x.fillStyle=c0;x.shadowColor=c0;x.shadowBlur=30;const w=W*eo(p(t,.05+i*.08,.7+i*.08));x.fillRect(W/2-w/2,960+o-4,w,8*(1-p(t,.9,1.3)));});x.shadowBlur=0;}
  // shop owner: slit reveal
  if(t<Tm.rkz+.02){const zp=p(t,Tm.rkz-.35,Tm.rkz);
    enter('slit',t,.8,.6,()=>{const m=PX('p01',t,.8,Tm.rkz,{z0:1.18,z1:1.04+ei(zp)*.6,fx:.48,fy:.3});});
    gradeBot(700,.6);
    // icons burst from behind him and orbit (حضورك)
    const ic=['ig','tt','yt','fb','x','sc'];ic.forEach((kd,i)=>{const t0=1.5+i*.1,an0=i/6*Math.PI*2+t*.9;const R0=380,ex=540+Math.cos(an0)*R0,ey=760+Math.sin(an0)*R0*.75;
      if(t<t0+.5)fly(kd,t,t0,.5,540,800,540+Math.cos(i/6*Math.PI*2+(t0+.5)*.9)*R0,760+Math.sin(i/6*Math.PI*2+(t0+.5)*.9)*R0*.75,20,130,i%2?1:-1);
      else{const bl=zp>0?ei(zp):0;icon3D(kd,lerp(ex,540+(ex-540)*3,bl),lerp(ey,760+(ey-760)*3,bl),130*(1+bl*1.5)*(1+.06*Math.sin(t*4+i)),Math.sin(t*2+i)*.15,1-bl);}});
    [0,.25,.5].forEach(o=>{const kk=p(t,Tm.hdor+o,Tm.hdor+o+1);if(kk>0&&kk<1)ring(540,760,150+kk*600,8*(1-kk),G,(1-kk)*.8);});
    // focus reticle closing on face
    if(t>=Tm.rkz-.45){const fk=eio(p(t,Tm.rkz-.45,Tm.rkz));const r=lerp(600,200,fk);x.save();x.translate(540,520);x.rotate(t*.8);for(let i=0;i<4;i++){x.rotate(Math.PI/2);poly([[r,-60],[r,0],[r-60,0]].map(([a,b])=>[a*Math.SQRT1_2+b,a*Math.SQRT1_2-b]),1,{c:i%2?R:GD,w:10,glow:20});}x.restore();}}
  else{streaks(t);const kk=p(t,Tm.rkz,Tm.rkz+.6);ring(540,960,80+kk*900,14*(1-kk),GD,1-kk);
    txt([{t:'مو كل ظهور…',s:112},{t:'يصنع فرق!',s:134,c:GD,glow:1,d:Tm.maana-Tm.rkz}],780,t,Tm.rkz);}
}
const P02={TL:[464,272],TR:[784,280],BL:[392,1032]};
function V2(t){ // phone in hand: feed + flying icons + profile  4.62 - 8.56
  if(t<Tm.tkhyl-.05||t>=Tm.sinaa+.05)return;
  enter('wipe',t,Tm.tkhyl,.55,()=>{const m=PX('p02',t,Tm.tkhyl,Tm.sinaa,{z0:1.02,z1:1.22,fx:.6,fy:.42,ease:eio});
    screen(m,P02.TL,P02.TR,P02.BL,()=>{x.fillStyle='#0b1226';x.fillRect(0,0,1000,1000);
      if(t<Tm.idara){const sc=(t-Tm.tkhyl)*.55;for(let i=0;i<8;i++){const y=60+i*300-((sc*300)%300);x.save();x.scale(1,.42);
          // post card in screen space (non-uniform: screen is tall)
          x.restore();x.fillStyle='rgba(255,255,255,.08)';x.fillRect(60,(y%2400)/2.4,880,105);x.fillStyle=[G,R,GD,'#9b5cff'][i%4];x.beginPath();x.arc(120,(y%2400)/2.4+30,22,0,7);x.fill();x.fillStyle='rgba(255,255,255,.55)';x.fillRect(170,(y%2400)/2.4+16,360,14);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(80,(y%2400)/2.4+60,840,34);}}
      else{const ik=p(t,Tm.idara,Tm.idara+.4);x.fillStyle='#0b1226';x.fillRect(0,0,1000,1000);x.save();x.scale(1,.41);
        disc(500,420,170*eob(ik),G);x.restore();x.save();x.scale(1,.41);ring(500,420,200,14,GD,eo(ik));x.restore();
        const n=Math.floor(eo(p(t,Tm.idara+.2,Tm.sinaa))*48700);x.save();x.scale(1,.41);x.font='900 150px Cairo';x.fillStyle='#fff';x.textAlign='center';x.direction='ltr';x.fillText(n.toLocaleString('en'),500,880);x.font='700 80px Cairo';x.fillStyle=GD;x.direction='rtl';x.fillText('متابع',500,1010);x.restore();}});
    return m;});
  // icons fly OUT of the screen toward camera
  const sc=[600,620];['ig','tt','yt','fb','x','wa'].forEach((kd,i)=>{const t0=5.5+i*.22;fly(kd,t,t0,1.0,sc[0],sc[1],[160,920,120,960,300,820][i],[300,380,1300,1250,1600,1650][i],40,260,i%2?1:-1);});
  for(let i=0;i<10;i++){const hk=p(t,Tm.idara+.2+i*.08,Tm.idara+1.0+i*.08);if(hk>0&&hk<1)heart(600+Math.sin(i*2.3)*150,700-hk*520,22+i%3*9,i%2?R:'#ff5c8a',1-hk);}
  if(t>=Tm.idara)chip('إدارة حسابات',1560,t,Tm.idara+.1,GD);
}
function V3(t){ // content: split screen footage + creator 8.56 - 10.32
  if(t<Tm.sinaa-.02||t>=Tm.hamlat+.02)return;
  const k1=eio(p(t,Tm.sinaa,Tm.sinaa+.45)),k2=eio(p(t,Tm.sinaa+.15,Tm.sinaa+.6));
  x.save();x.beginPath();x.rect(0,0,W,955);x.clip();x.translate(-W*(1-k1),0);PX('v:cam',t,Tm.sinaa,Tm.hamlat,{z0:1.1,z1:1.0,fy:.5});x.restore();
  x.save();x.beginPath();x.rect(0,965,W,955);x.clip();x.translate(W*(1-k2),0);const m=PX('p03',t,Tm.sinaa,Tm.hamlat,{z0:1.0,z1:1.12,fx:.5,fy:.55});x.restore();
  x.fillStyle=GD;x.shadowColor=GD;x.shadowBlur=30;x.fillRect(W/2-W/2*k2,952,W*k2,16);x.shadowBlur=0;
  // icons pop around the seam
  ['yt','tt','ig'].forEach((kd,i)=>{const kk=p(t,Tm.sinaa+.5+i*.12,Tm.sinaa+.8+i*.12);if(kk>0)icon3D(kd,[180,540,900][i],960+Math.sin(t*3+i)*12,110*eob(kk),Math.sin(t*2+i)*.2,1);});
  chip('صناعة محتوى',1640,t,Tm.sinaa+.3,R);
}
function V4(t){ // campaigns: city footage + megaphone + target 10.32 - 13.12
  if(t<Tm.hamlat-.02||t>=Tm.tawth+.02)return;
  enter('zoom',t,Tm.hamlat,.35,()=>{PX('v:city',t,Tm.hamlat,Tm.tawth,{z0:1.15,z1:1.0,dim:.25});});
  streaks(t,.8);const cx=540,cy=900;
  if(t<Tm.wasl+.1){const mk=p(t,Tm.hamlat,Tm.hamlat+.45);iconMega(cx-80,cy,380,eio(mk),WH);
    for(let i=0;i<6;i++){const kk=p((t-Tm.hamlat)%0.9+Tm.hamlat,Tm.hamlat+i*.15,Tm.hamlat+i*.15+.9);if(kk>0&&kk<1){x.save();x.globalAlpha=1-kk;x.strokeStyle=i%2?R:GD;x.lineWidth=14*(1-kk)+2;x.shadowColor=GD;x.shadowBlur=20;x.beginPath();x.arc(cx,cy,80+kk*480,-.6,.6);x.stroke();x.restore();}}
    // icons ride the waves
    ['fb','ig','tt','sc'].forEach((kd,i)=>fly(kd,t,Tm.hamlat+.35+i*.18,.9,cx+40,cy,cx+500,cy-500+i*330,50,170,i%2?1:-1));}
  else{const tk=p(t,Tm.wasl,Tm.wasl+.4);iconTarget(cx,cy,460,eio(tk));
    // team photo in bullseye
    x.save();x.beginPath();x.arc(cx,cy,150*eob(p(t,Tm.wasl+.1,Tm.wasl+.5)),0,7);x.clip();cover(IM.p04,cx,cy,320,320,1.2);x.restore();ring(cx,cy,150*eob(p(t,Tm.wasl+.1,Tm.wasl+.5)),8,GD,1);
    for(let i=0;i<20;i++){const an=i/20*Math.PI*2+i,kk=eio(p(t,Tm.wasl+.1+i*.02,Tm.sah));const r=lerp(620,175+(i%3)*22,kk);disc(cx+Math.cos(an)*r,cy+Math.sin(an)*r,13,i%2?WH:G,.95);}
    const ak=eio(p(t,Tm.sah-.45,Tm.sah));const ax=lerp(cx+700,cx+150,ak),ay=lerp(cy-700,cy-150,ak);poly([[ax+140,ay-140],[ax,ay]],1,{c:GD,w:14,glow:24});tri(ax+10,ay-10,24,GD);
    if(t>=Tm.sah){const kk=p(t,Tm.sah,Tm.sah+.5);ring(cx,cy,150+kk*600,16*(1-kk),GD,1-kk);}}
  chip('حملات إعلانية',1560,t,Tm.hamlat+.15,R);
}
function V5(t){ // verification 13.12 - 15.02 : footage -> blue verified screen with icons + checks
  if(t<Tm.tawth-.02||t>=Tm.tasm+.02)return;const sw=13.85;
  if(t<sw+.3)PX('v:badge',t,Tm.tawth,sw+.3,{z0:1.0,z1:1.5,fx:.35,fy:.33,ease:ei,grade:false});
  enter('iris',t,sw,.35,()=>{const g=x.createRadialGradient(540,800,50,540,900,1300);g.addColorStop(0,'#1d6ff2');g.addColorStop(1,'#06205e');x.fillStyle=g;x.fillRect(0,0,W,H);streaks(t,1);
    // big check
    const bk=eob(p(t,sw+.1,sw+.5));x.save();x.translate(540,560);x.scale(bk,bk);x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=40;x.shadowOffsetY=20;disc(0,0,170,'#2b8cff');x.shadowColor='transparent';
    const gl=x.createLinearGradient(0,-170,0,0);gl.addColorStop(0,'rgba(255,255,255,.5)');gl.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gl;x.beginPath();x.arc(0,0,160,Math.PI,0);x.fill();
    x.strokeStyle='#fff';x.lineWidth=34;x.lineCap='round';x.lineJoin='round';const ck=p(t,sw+.3,sw+.6);poly([[-70,0],[-18,52],[78,-50]],ck,{c:'#fff',w:34});x.restore();
    [0,.2].forEach(o=>{const kk=p(t,sw+.35+o,sw+1.1+o);if(kk>0&&kk<1)ring(540,560,180+kk*500,14*(1-kk),'#fff',1-kk);});
    // 2x3 icons each gets check
    ['ig','tt','yt','x','fb','sc'].forEach((kd,i)=>{const q=i%2,r=Math.floor(i/2),a0=sw+.4+i*.12,kk=p(t,a0,a0+.35);if(kk<=0)return;
      icon3D(kd,lerp(540,[350,730][q],eo(kk)),lerp(560,920+r*230,eo(kk)),170*eob(kk),Math.sin(t*2+i)*.06,1,p(t,a0+.35,a0+.6));});});
  o_ix=540;o_iy=560;
  chip('توثيق الحسابات',1640,t,Tm.tawth+.3,'#1D9BF0');
}
function V6(t){ // design: pen footage + gold curve + split p05  15.02 - 17.44
  if(t<Tm.tasm-.02||t>=Tm.mawq+.02)return;
  PX('v:pen',t,Tm.tasm,Tm.mawq,{z0:1.08,z1:1.0,dim:.15});
  const dk=p(t,Tm.tasm+.15,Tm.tamy);const cx=540,cy=780;const pts=[];for(let i=0;i<=90;i++){const u=i/90*Math.PI*2;pts.push([cx+300*Math.sin(u)*Math.cos(u*2)*1.1,cy+250*Math.sin(u*2)*.9]);}
  poly(pts,eio(dk),{c:GD,w:14,glow:34});
  // right split panel with design desk photo
  const sk=eio(p(t,Tm.tamy-.1,Tm.tamy+.35));if(sk>0){x.save();x.beginPath();x.rect(W-W/2*sk,0,W/2,H);x.clip();x.translate(W/2*(1-sk)*.4,0);
      const im=IM.p05;const r=Math.max((W/2)/im.width,H/im.height)*1.05;x.drawImage(im,W*.75-im.width*r/2,H/2-im.height*r/2,im.width*r,im.height*r);x.restore();
    x.fillStyle=GD;x.shadowColor=GD;x.shadowBlur=30;x.fillRect(W-W/2*sk-8,0,16,H);x.shadowBlur=0;}
  [G,WH,R,BK,GD].forEach((col,i)=>{const kk=p(t,Tm.tamy-.35+i*.07,Tm.tamy+.05+i*.07);if(kk<=0)return;x.save();x.translate(180,520+i*150);x.scale(eob(kk),eob(kk));x.rotate(-.1);x.fillStyle=col;x.strokeStyle=WH;x.lineWidth=4;x.beginPath();x.roundRect(-55,-60,110,120,14);x.fill();x.stroke();x.restore();});
  chip('تصميم إبداعي',1640,t,Tm.tasm+.3,GD);
}
const P06L={TL:[128,620],TR:[592,628],BL:[96,964]},P06P={TL:[584,808],TR:[748,820],BL:[540,1208]};
function V7(t){ // stores: laptop + phone screens build, then delivery  17.44 - 19.8
  if(t<Tm.mawq-.02||t>=Tm.tftah+.02)return;const dv=19.05;
  enter('left',t,Tm.mawq,.4,()=>{const m=PX('p06',t,Tm.mawq,dv+.3,{z0:1.0,z1:1.15,fx:.4,fy:.55});
    screen(m,P06L.TL,P06L.TR,P06L.BL,()=>{x.fillStyle='#f4f6fb';x.fillRect(0,0,1000,1000);x.fillStyle='#0b1226';x.fillRect(0,0,1000,110);
      const blocks=[[40,150,920,200,'#1D6FF2'],[40,380,440,560,GD],[520,380,440,260,R],[520,680,440,260,'#0b1226']];
      blocks.forEach(([bx,by,bw,bh,col],i)=>{const kk=p(t,Tm.mawq+.3+i*.15,Tm.mawq+.6+i*.15);if(kk<=0)return;x.fillStyle=col;x.fillRect(bx,by+(1-eo(kk))*60,bw*eo(kk),bh);});});
    screen(m,P06P.TL,P06P.TR,P06P.BL,()=>{x.fillStyle='#0b1226';x.fillRect(0,0,1000,1000);const ck=p(t,Tm.mawq+.9,Tm.mawq+1.2);if(ck>0){x.save();x.translate(500,500);x.scale(1,.4);disc(0,0,300*eob(ck),G);x.restore();x.save();x.translate(500,500);x.scale(2.4,1);iconCart(0,0,140,1,'#fff');x.restore();}});
    return m;});
  // cart icon flies toward delivery reveal
  ['ig','wa'].forEach((kd,i)=>fly(kd,t,Tm.mawq+.6+i*.25,.9,600,900,[200,880][i],[400,1450][i],40,170,i?1:-1));
  o_ix=650;o_iy=1000;
  enter('iris',t,dv,.4,()=>{PX('p07',t,dv,Tm.tftah,{z0:1.15,z1:1.0,fx:.4,fy:.55});});
  chip('مواقع ومتاجر إلكترونية',1640,t,Tm.mawq+.2,R);
}
function V8(t){ // doors: push into the light 19.8 - 21.72
  if(t<Tm.tftah-.02||t>=Tm.kulha+.02)return;
  const k=p(t,Tm.tftah,Tm.kulha);enter('zoom',t,Tm.tftah,.3,()=>{PX('p08',t,Tm.tftah,Tm.kulha,{z0:1.0,z1:1.0+ei(k)*1.4,fx:.58,fy:.62,grade:true});});
  // light rays from door gap
  const gx=590,gy=1180;x.save();x.globalCompositeOperation='screen';for(let i=0;i<14;i++){const an=-Math.PI/2+(i-6.5)*.12+Math.sin(t+i)*.02;x.globalAlpha=(.08+.25*ei(p(t,Tm.abwab-.2,Tm.kulha)))*(i%2?1:.6);
    const g=x.createLinearGradient(gx,gy,gx+Math.cos(an)*1400,gy+Math.sin(an)*1400);g.addColorStop(0,'rgba(255,220,150,1)');g.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=g;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx+Math.cos(an-.04)*1400,gy+Math.sin(an-.04)*1400);x.lineTo(gx+Math.cos(an+.04)*1400,gy+Math.sin(an+.04)*1400);x.fill();}x.restore();
  const wf=p(t,Tm.kulha-.35,Tm.kulha);if(wf>0){x.fillStyle=`rgba(255,240,210,${ei(wf)})`;x.fillRect(0,0,W,H);}
}
function V9(t){ // all services: vortex of icons over flashing photo montage -> roof  21.72 - 25.92
  if(t<Tm.kulha-.02||t>=Tm.hein+.02)return;x.fillStyle=BG;x.fillRect(0,0,W,H);
  const mont=['p01','p03','p04','p05','p06','p07','p08','p02'];const i0=Math.floor((t-Tm.kulha)/.32);
  if(t<Tm.taht){const n=mont[i0%8];x.save();x.globalAlpha=.55;PX(n,t,Tm.kulha+i0*.32,Tm.kulha+(i0+1)*.32,{z0:1.25,z1:1.1,dim:.35});x.restore();}
  background(t,'rgba(40,110,255,.18)');x.globalAlpha=1;
  const flash=p(t,Tm.kulha,Tm.kulha+.3);if(flash<1){x.fillStyle=`rgba(255,240,210,${1-flash})`;x.fillRect(0,0,W,H);}
  const conv=eio(p(t,Tm.taht-.3,Tm.saqf)),cx=540,cy=960;const all=['ig','tt','yt','fb','x','wa','sc','li'];
  for(let j=0;j<24;j++){const kd=all[j%8],ap=p(t,Tm.kulha+j*.04,Tm.kulha+j*.04+.4);if(ap<=0)continue;const an=t*(1.2+j%3*.3)+j*2.4,R0=(250+j*18)*(1-conv);
    const gx=cx-300+(j%4)*200,gy=cy+40+Math.floor((j%8)/4)*210;const show=j<8;const px=lerp(cx+Math.cos(an)*R0,show?gx:cx,conv),py=lerp(cy+Math.sin(an)*R0*1.1,show?gy:cy,conv);
    const s=(70+(j%5)*22)*eob(ap)*(show?lerp(1,1.5,conv):1-conv);icon3D(kd,px,py,s,Math.sin(t*2+j)*.4*(1-conv),show?1:1-conv,show&&t>Tm.saqf?p(t,Tm.saqf+j*.05,Tm.saqf+.3+j*.05):0);}
  if(t>=Tm.ihtr){const k=p(t,Tm.ihtr,Tm.ihtr+.5);x.save();x.translate(cx,cy);x.rotate(t);x.setLineDash([40,20]);ring(0,0,520,6,GD,eo(k)*.8*(1-conv));x.restore();x.setLineDash([]);}
  const rk=p(t,Tm.taht,Tm.saqf);if(rk>0){const ry=lerp(-200,cy-300,eob(cl(rk)));x.save();x.shadowColor=GD;x.shadowBlur=40;x.fillStyle=GD;x.beginPath();x.moveTo(cx-460,ry+190);x.lineTo(cx,ry-70);x.lineTo(cx+460,ry+190);x.lineTo(cx+390,ry+190);x.lineTo(cx,ry);x.lineTo(cx-390,ry+190);x.fill();x.restore();
    if(t>=Tm.saqf){saduBand(ry+205,30,t,eo(p(t,Tm.saqf,Tm.saqf+.4)),80);const kk=p(t,Tm.saqf,Tm.saqf+.6);ring(cx,cy,100+kk*900,16*(1-kk),WH,1-kk);
      txt([{t:'كل خدماتك الرقمية…',s:78,wt:800},{t:'بمكان واحد',s:128,c:GD,glow:1,d:.3}],1440,t,Tm.saqf+.1);}}
}
function V10(t){ // Kuwait 25.92 - 29.78
  if(t<Tm.hein-.02||t>=Tm.bas+.02)return;
  enter('slit',t,Tm.hein,.6,()=>{PX('p09',t,Tm.hein,Tm.tajr+.2,{z0:1.35,z1:1.05,fx:.55,fy:.45,ease:eo,grade:false});});
  if(t>=Tm.tajr-.1){const wk=eio(p(t,Tm.tajr-.1,Tm.tajr+.25));x.save();x.translate(W*(1-wk),0);PX('p10',t,Tm.tajr-.1,Tm.bas,{z0:1.2,z1:1.05,fx:.5,fy:.4,grade:false});x.restore();
    if(wk<1){x.save();x.globalAlpha=1-wk;x.fillStyle='rgba(255,255,255,.4)';x.fillRect(W*(1-wk)-40,0,40,H);x.restore();}}
  gradeTop(650,.8);gradeBot(600,.7);
  const sw=p(t,Tm.kuwait-.1,Tm.kuwait+.9);if(sw>0&&sw<1){x.save();x.globalCompositeOperation='screen';const X=-400+sw*1900;const g=x.createLinearGradient(X-200,0,X+200,0);g.addColorStop(0,'rgba(255,220,150,0)');g.addColorStop(.5,'rgba(255,220,150,.5)');g.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=g;x.fillRect(0,0,W,H);x.restore();}
  if(t>=Tm.kuwait-.1){const fk=eio(p(t,Tm.kuwait-.1,Tm.kuwait+.5));[['#007A3D',0],[WH,1],[R,2]].forEach(([col,i])=>{x.fillStyle=col;x.globalAlpha=.95;const y=1640+i*36;x.beginPath();
      for(let X=0;X<=W*fk;X+=20)x.lineTo(X,y+Math.sin(X*.012+t*4)*14);for(let X=W*fk;X>=0;X-=20)x.lineTo(X,y+30+Math.sin(X*.012+t*4)*14);x.fill();});
    x.fillStyle=BK;x.beginPath();x.moveTo(0,1630);x.lineTo(130*fk,1670);x.lineTo(130*fk,1720);x.lineTo(0,1770);x.fill();x.globalAlpha=1;
    txt([{t:'قريباً في الكويت',s:124,glow:1},{t:'تجربة يديدة',s:80,c:GD,wt:800,d:Tm.tajr-Tm.kuwait}],230,t,Tm.kuwait+.05);}
}
function V11(t){ // where / when 29.78 - 33.7
  if(t<Tm.bas-.02||t>=Tm.khal+.02)return;const cx=540;
  PX(t<Tm.wein?'p11':'p12',t,t<Tm.wein?Tm.bas:Tm.wein,t<Tm.wein?Tm.wein+.2:Tm.khal,{z0:1.15,z1:1.0,dim:.45});
  if(t>=Tm.wein&&t<Tm.wein+.25){x.fillStyle=`rgba(255,255,255,${.6*(1-p(t,Tm.wein,Tm.wein+.25))})`;x.fillRect(0,0,W,H);}
  gradeBot(900,.8);
  const pk=p(t,Tm.wein-.15,Tm.wein+.25);if(pk>0){const py=lerp(-200,620,eob(pk));iconPin(cx-230,py,300,1);x.font='900 120px Cairo';x.fillStyle=WH;x.textAlign='center';x.fillText('؟',cx-230,py-20);const kk=p(t,Tm.wein+.1,Tm.wein+.6);ring(cx-230,765,40+kk*200,10*(1-kk),R,1-kk);}
  const ck=p(t,Tm.mata-.15,Tm.mata+.3);if(ck>0){x.save();x.translate(cx+230,620);x.scale(eob(ck),eob(ck));iconClock(0,0,300,1,t*6);x.font='900 110px Cairo';x.fillStyle=WH;x.textAlign='center';x.fillText('؟',0,40);x.restore();}
  if(t>=Tm.wein)txt([{t:'المكان؟ قريباً…',s:88,wt:800},{t:'الموعد؟ قريباً…',s:88,wt:800,c:GD,d:Tm.mata-Tm.wein}],1180,t,Tm.wein);
  else txt([{t:'وين؟ ومتى؟',s:130,c:GD,glow:1}],1180,t,Tm.bas+.4);
}
function V12(t){ // build-up montage 33.7 - 36.44
  if(t<Tm.khal-.02||t>=Tm.ghair)return;const cl8=['badge','pen','city','cam','store','pbadge','phone3d','hand2','badge','city','pen','store'];
  const seg=.2,i0=Math.floor((t-Tm.khal)/seg);if(t<35.9){PX('v:'+cl8[i0%12],t,Tm.khal+i0*seg,Tm.khal+(i0+1)*seg,{z0:1.2,z1:1.05,dim:.25});}else{x.fillStyle=BG;x.fillRect(0,0,W,H);}
  const k=p(t,Tm.khal,Tm.ghair),cx=540,cy=900;
  for(let i=0;i<16;i++){const an=i*.9+t*(1.5+k*5),r=lerp(800,40,eio(cl(k*1.05-i*.01)));icon3D(ICK[i%8],cx+Math.cos(an)*r,cy+Math.sin(an)*r*1.2,lerp(120,30,k),an,.95);}
  const core=30+k*200;const rg=x.createRadialGradient(cx,cy,0,cx,cy,core*3);rg.addColorStop(0,'rgba(255,255,255,.95)');rg.addColorStop(.3,'rgba(232,176,75,.6)');rg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=rg;x.fillRect(0,0,W,H);
  gradeBot(700,.8);
  if(t<Tm.bid)txt([{t:'خلّكم قريبين…',s:112}],1380,t,Tm.khal+.25);else txt([{t:'البداية هالمرة…',s:104,wt:800,c:GD}],1380,t,Tm.bid);
}
function V13(t){ if(t<Tm.ghair)return;x.fillStyle=BG;x.fillRect(0,0,W,H);background(t,'rgba(232,176,75,.14)');S7(t);
  ICK.forEach((kd,i)=>{const kk=p(t,Tm.ghair+.3+i*.06,Tm.ghair+.8+i*.06);if(kk<=0)return;const an=t*.5+i/8*Math.PI*2;icon3D(kd,540+Math.cos(an)*330,1180+Math.sin(an)*330,90*eob(kk),Math.sin(t+i)*.2,.95);});}
