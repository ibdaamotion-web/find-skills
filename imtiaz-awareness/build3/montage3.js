// node montage3.js v11 stills 1.5,3,9  -> frames/v11-<t>.png + text collision report (elements with class "tx")
// node montage3.js v11 video           -> out/v11-silent.mp4
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {spawn}=require('child_process');
const ROOT=path.resolve(__dirname,'..');const FONTDIR='file://'+__dirname+'/fonts';
const [vid,mode,arg]=process.argv.slice(2);
const CHECK=`(()=>{const op=e=>{let o=1;for(;e&&e.nodeType===1;e=e.parentElement){if(e.dataset&&e.dataset.nochk==='1')return 0;const cs=getComputedStyle(e);o*=+cs.opacity;if(cs.visibility==='hidden'||cs.display==='none')return 0;}return o};
const els=[...document.querySelectorAll('.tx')].filter(e=>op(e)>0.6);
const R=els.map(e=>({n:e.className.split(' ').slice(-1)[0]+':'+e.textContent.trim().slice(0,16),r:e.getBoundingClientRect()})).filter(a=>a.r.width>2);const bad=[];
for(const a of R){if(a.r.left<24||a.r.right>1056||a.r.top<24||a.r.bottom>1896)bad.push('OUT '+a.n+' '+[a.r.left,a.r.top,a.r.right,a.r.bottom].map(Math.round));}
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i].r,b=R[j].r;
 if(els[i].contains(els[j])||els[j].contains(els[i]))continue;
 const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
 if(ox>6&&oy>6)bad.push('HIT '+R[i].n+' | '+R[j].n);}
return bad;})()`;
(async()=>{
 const spec=JSON.parse(fs.readFileSync(`${ROOT}/html/${vid}.json`,'utf8'));
 const theme=fs.readFileSync(`${__dirname}/themes/${spec.theme}.js`,'utf8');
 const html=fs.readFileSync(__dirname+'/engine3.html','utf8').replaceAll('FONTDIR',FONTDIR).replace('<!--THEME-->',`<script>${theme}</script>`);
 fs.writeFileSync(`${ROOT}/html/run3_${vid}.html`,html);
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
 pg.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await pg.goto(`file://${ROOT}/html/run3_${vid}.html`);
 await pg.evaluate(async()=>{await Promise.all([...document.fonts].map(f=>f.load().catch(()=>{})));await document.fonts.ready;});
 await pg.evaluate(s=>build(s),spec);
 await pg.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});
 if(mode==='stills'){
  fs.mkdirSync(`${ROOT}/frames`,{recursive:true});const rep={};
  for(const s of arg.split(',')){const t=+s;await pg.evaluate(t=>render(t),t);await pg.waitForTimeout(30);
   const bad=await pg.evaluate(CHECK);if(bad.length)rep[s]=bad;
   await pg.screenshot({path:`${ROOT}/frames/${vid}-${s}.png`,type:'png'});}
  console.log(Object.keys(rep).length?JSON.stringify(rep,null,1):'NO TEXT COLLISIONS');
 } else if(mode==='check'){ // collision sweep every 0.25s, no frames
  const rep={};for(let t=0;t<spec.dur;t+=0.25){await pg.evaluate(t=>render(t),t);const bad=await pg.evaluate(CHECK);if(bad.length)rep[t.toFixed(2)]=bad;}
  console.log(Object.keys(rep).length?JSON.stringify(rep,null,1):'NO TEXT COLLISIONS');
 } else {
  fs.mkdirSync(`${ROOT}/out`,{recursive:true});const fps=30,N=Math.round(spec.dur*fps),OUT=`${ROOT}/out/${vid}-silent.mp4`;
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+fps,'-c:v','mjpeg','-i','-',
   '-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',OUT],{stdio:['pipe','inherit','inherit']});
  const rep={};
  for(let f=0;f<N;f++){const t=f/fps;await pg.evaluate(t=>render(t),t);
   if(f%10===0){const bad=await pg.evaluate(CHECK);if(bad.length)rep[t.toFixed(2)]=bad;}
   const buf=await pg.screenshot({type:'jpeg',quality:93});
   if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
   if(f%300===0)console.log(vid,'frame',f,'/',N);}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));
  console.log(Object.keys(rep).length?'COLLISIONS '+JSON.stringify(rep):'NO TEXT COLLISIONS');
 }
 await b.close();})();
