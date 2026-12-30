// DEMO project: copy this folder, then replace assets, times and copy. Times = seconds of the final voice-over.
const tiles=[0,1,2,3,4,5,6,7];
export default {
 dur:16,
 theme:{main:0x07728f,accent:0xffc24a,cool:0x5fe6ff,back:0x0a6a85}, // client colours
 logo:'assets/logo.svg',   // square viewBox: first path = tile, last path = the part that spins
 images:{...Object.fromEntries(tiles.map(i=>['t'+i,`assets/t_${i}.png`])),place:'assets/c_place.png',near:'assets/k_near.png',badge:'assets/badge.png'},
 screens:{home:'assets/s_home.png',cats:'assets/s_cats.png',search:'assets/s_search.png'},
 scenario(A){const{M,ss,lin,screen,tap,type,TAU}=A;
  const E={boom:1.0,go:4.2,logo:5.0,cats:7.0,search:9.6,end:12.0,badge:13.6}; // key events, one place only
  const big=tiles.map(i=>A.wtile('t'+i,.98)),small=tiles.map(i=>A.wtile('t'+i,.66)),place=A.card('place',2.4),near=A.card('near',2.05,.28),badge=A.badgeSlab('badge');
  const T=TAU;
  return{
   light:E.go+.1,          // dark "problem" world turns into the bright "solution" world
   flashes:[[E.boom,1],[E.go+.28,.5],[E.end,.75]],
   phoneOut:E.end+.1,
   noOverlap:small,
   // what the phone shows: [from, draw(t)]
   screens:[[0,t=>screen('home',ss(t,1.6,4)*400,104)],[E.logo+.45,t=>screen('home')],[E.cats,t=>screen('cats',ss(t,E.cats+.6,E.search)*300,104)],
    [E.search,t=>{screen('search');type(lin(t,E.search+.3,E.search+1),'اسم المكان',40,122,330,28);tap(t-E.search-1.1,206,230)}]],
   // phone path: [t, x,y,z, rotX,rotY,rotZ]; whole turns between scenes hide the screen change
   phone:[[0,3.2,5,-26,1.2,-9.5,1.6],[E.boom-.1,0,-.2,1.1,.05,0,0],[E.boom+.18,0,-.7,1.7,-.2,.5,-.12],[E.boom+1,.1,-.45,-.2,.1,-.4,.05],[3.2,0,-.75,-.9,0,.35,.08],[3.9,0,-.75,-.9,.05,.9,.04],[E.go+.25,0,-.5,.5,-.12,T,0],
    [E.logo,0,-.7,-.4,-.1,T+.12,0],[E.cats-.4,0,-.9,-1.2,-.3,T-.15,0],[E.cats+.45,0,-.62,-.7,.02,T*2+.22,0],[E.search-.3,0,-.62,-.9,.05,T*2-.35,.04],[E.search+.45,.05,-1,.5,-.25,T*3+.28,.05],[E.end-.7,0,-.8,.2,-.1,T*3-.2,0],[E.end-.4,0,-.2,-2.2,.3,T*4.2,.2],[E.end+.1,0,.35,-9,.6,T*6,.6]],
   captions:[[.1,1.02,'<b class="xxl">استنّى!</b>','slam',820],[1.4,2.4,'محتاج <i>مكان؟</i>'],[2.45,4.1,'وبتلف وتسأل<br>في <i>كل حتّة؟</i>'],[4.25,4.95,'<b class="xl au">خلاص!</b>'],[5.1,6.9,'معاك <i>«اسم التطبيق»</i>'],
    [7.05,8.1,'<b class="xl"><i data-count="8">8</i> أقسام</b>'],[8.15,9.5,'من <i>المطاعم</i> للـ<i>صيانة</i>'],[9.7,10.6,'اكتب <i>اسم المكان</i>'],[10.65,11.5,'يظهرلك <i>على طول!</i>'],
    [E.end+.5,16,'<b class="name">التطبيق</b>','rise',1060],[E.end+.8,E.badge,'<span class="tag">جملة التطبيق هنا</span>','rise',1290],[E.badge,16,'<b class="cta">حمّل التطبيق دلوقتي</b>','rise',1300]],
   frame(t){
    M.explosion(t,E.boom,big);
    if(t>2.7)M.orbit(t,E.go,[0,1,2,3,4].map(i=>[small[i],2.75+i*.2]));
    M.logoOut(t,E.logo,E.cats);
    M.carousel(t,E.cats,E.search,small,[[0,8.15,8.75],[4,8.85,9.4]]);
    M.popOut(place,t,10.7,E.end-.6);
    M.flyIn(near,t,11.0,E.end-.65,{d:-1,y:-1.5});
    M.finale(t,E.end,small,badge,E.badge);
   },
   // sound cue sheet: [name, time, gain, pan] (names: see sfx.py)
   cues:[['whooshBig',E.boom,.4],['boom',E.boom,.7],...big.map((_,i)=>['pop',E.boom+.08+i*.05,.1]),...[0,1,2,3,4].map(i=>['pop',2.75+i*.2,.33]),['suck',E.go+.28,.45],['hit',E.go+.28,.5],['shimmer',E.go+.3,.15],['logo',E.logo,.8],
    ['whoosh',E.cats+.2,.34],...small.map((_,i)=>['pop',E.cats+.1+i*.055,.17]),['whoosh',8.15,.26,-.6],['whoosh',8.85,.26,.6],['whoosh',E.search+.15,.34],['typing',E.search+.3,.26],['pop',10.75,.3],['ding',10.8,.2],['whoosh',11.05,.26,-.7],['riser',E.end,.3],['boom',E.end,.6],['logo',E.end,.7],['hit',E.badge+.3,.38],['tap',E.badge+1.35,.5]]}
 }};
