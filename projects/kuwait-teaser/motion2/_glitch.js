const OC=document.createElement('canvas');OC.width=W;OC.height=H;const ox=OC.getContext('2d');
const GL=[4.62,9.0,10.2,13.12,15.02,17.75,19.8,21.72,25.92,29.78,33.7,36.44];
function glitch(t){let k=0;GL.forEach(g=>{if(t>=g-.06&&t<g+.14)k=Math.max(k,1-Math.abs(t-g)/.14);});if(k<=0)return;
  ox.clearRect(0,0,W,H);ox.drawImage(c,0,0);let sd=Math.floor(t*30)*13+7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<14;i++){const y=r()*H,h=20+r()*120,dx=(r()-.5)*160*k;x.drawImage(OC,0,y,W,h,dx,y,W,h);}
  x.save();x.globalCompositeOperation='screen';x.globalAlpha=.35*k;x.drawImage(OC,18*k,0);x.fillStyle='rgba(255,0,60,.0)';x.restore();
  x.save();x.globalCompositeOperation='multiply';x.fillStyle=`rgba(120,200,255,${.25*k})`;x.fillRect(0,0,W,H);x.restore();}

