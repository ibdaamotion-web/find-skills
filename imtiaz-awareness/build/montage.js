// node montage.js v1 stills 1.5,3,9   -> frames/v1-<t>.png + text collision report
// node montage.js v1 video            -> out/v1-silent.mp4
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {spawn}=require('child_process');
const ROOT=path.resolve(__dirname,'..');
const FONTDIR='file:///tmp/claude-0/-home-user-find-skills/8c293b01-c149-5814-b13c-7fc7e8778b32/scratchpad/fonts/node_modules/@fontsource/cairo/files';
const [vid,mode,arg]=process.argv.slice(2);
const CHECK=`(()=>{const sel='.stk,.capline,.srcbox,.hook,.li,.chip,.num,.sub,.share,.card b,.series,.timer .t,.ttl';
const op=e=>{let o=1;for(;e&&e.nodeType===1;e=e.parentElement)o*=+getComputedStyle(e).opacity;return o};
const els=[...document.querySelectorAll(sel)].filter(e=>op(e)>0.6&&getComputedStyle(e).visibility!=='hidden');
const R=els.map(e=>({n:(e.className||e.tagName)+':'+e.textContent.slice(0,18),r:e.getBoundingClientRect()}));const bad=[];
for(const a of R){if(a.r.left<20||a.r.right>1060||a.r.top<20||a.r.bottom>1900)bad.push('OUT '+a.n);}
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i].r,b=R[j].r;
 if(els[i].contains(els[j])||els[j].contains(els[i]))continue;
 const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
 if(ox>10&&oy>14)bad.push('HIT '+R[i].n+' | '+R[j].n);}
return bad;})()`;
(async()=>{
 const spec=JSON.parse(fs.readFileSync(`${ROOT}/html/${vid}.json`,'utf8'));
 const html=fs.readFileSync(__dirname+'/engine.html','utf8').replaceAll('FONTDIR',FONTDIR);
 fs.writeFileSync(`${ROOT}/html/engine_run.html`,html);
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
 await pg.goto(`file://${ROOT}/html/engine_run.html`);
 await pg.evaluate(s=>build(s),spec);
 await pg.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});
 const off=spec.off;
 if(mode==='stills'){
  fs.mkdirSync(`${ROOT}/frames`,{recursive:true});const rep={};
  for(const s of arg.split(',')){const t=+s;await pg.evaluate(t=>render(t),t);
   const bad=await pg.evaluate(CHECK);if(bad.length)rep[s]=bad;
   await pg.screenshot({path:`${ROOT}/frames/${vid}-${s}.png`});}
  console.log(Object.keys(rep).length?JSON.stringify(rep,null,1):'NO TEXT COLLISIONS');
 } else {
  fs.mkdirSync(`${ROOT}/out`,{recursive:true});const fps=30,N=Math.round(spec.dur*fps),F0=Math.round((+arg||0)*fps),OUT=arg?`${ROOT}/out/${vid}-tail.mp4`:`${ROOT}/out/${vid}-silent.mp4`;
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+fps,'-c:v','mjpeg','-i','-',
   '-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p',OUT],{stdio:['pipe','inherit','inherit']});
  const rep={};
  for(let f=F0;f<N;f++){const t=f/fps;await pg.evaluate(t=>render(t),t);
   if(f%15===0){const bad=await pg.evaluate(CHECK);if(bad.length)rep[t.toFixed(2)]=bad;}
   const buf=await pg.screenshot({type:'jpeg',quality:92});
   if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
   if(f%300===0)console.log('frame',f,'/',N);}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));
  console.log(Object.keys(rep).length?JSON.stringify(rep,null,1):'NO TEXT COLLISIONS');
 }
 await b.close();})();
