function S7(t){ // end card 36.9 - 42
  if(t<Tm.ghair)return;const k=t-Tm.ghair;const cx=W/2;
  // flag color explosion bars
  const ek=eio(p(t,Tm.ghair,Tm.ghair+.6));[[G,-1],[R,1]].forEach(([col,sd],i)=>{x.save();x.translate(cx,960);x.rotate(-.35);x.fillStyle=col;x.globalAlpha=.9;x.fillRect(sd<0?-W*1.2*ek:0,-120+i*0,W*1.2*ek*(sd<0?1:1)*(sd<0?1:1),0);x.restore();});
  // diagonal flag stripes background
  x.save();x.translate(cx,960);x.rotate(-.3);const sw=eio(p(t,Tm.ghair,Tm.ghair+.5));
  [[G,-330],[WH,-110],[R,110]].forEach(([col,o],i)=>{x.fillStyle=col;x.globalAlpha=.16;x.fillRect(-1400,o,2800*sw,220);});x.restore();
  // central emblem: rotating sadu star
  const st=eob(p(t,Tm.ghair+.1,Tm.ghair+.6));x.save();x.translate(cx,1180);x.rotate(t*.6);x.scale(st,st);
  for(let i=0;i<8;i++){x.rotate(Math.PI/4);tri(0,-150,46,i%2?R:G,1,1);dia(0,-230,20,i%2?WH:GD);}disc(0,0,90,BK);ring(0,0,90,8,GD,1);x.restore();
  x.save();x.translate(cx,1180);x.font='900 120px Cairo';x.fillStyle=WH;x.textAlign='center';x.textBaseline='middle';x.globalAlpha=cl(st);x.fillText('؟',0,8);x.restore();
  [0,.2,.4].forEach(o=>{const kk=p(t,Tm.ghair+o,Tm.ghair+o+.8);if(kk>0&&kk<1)ring(cx,1180,90+kk*900,16*(1-kk),[WH,G,R][o*5|0],1-kk);});
  txt([{t:'ترقّبوا المفاجأة',s:120,glow:1},{t:'قريباً جداً',s:92,c:G,wt:800},{t:'تابعونا… البداية قربت!',s:60,wt:600,c:GD}],300,t,Tm.end+.05,{gap:18});
  saduBand(1500,90,t,eo(p(t,Tm.end+.6,Tm.end+1.2)),70);
  saduBand(0,60,t,eo(p(t,Tm.end+.3,Tm.end+.9)),-50,.9);saduBand(H-60,60,t,eo(p(t,Tm.end+.3,Tm.end+.9)),50,.9);}


