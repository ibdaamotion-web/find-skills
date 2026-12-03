const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{const ay={};for(const l of fs.readFileSync('uthmani.txt','utf8').trim().split('\n')){const i=l.indexOf(' ');ay[+l.slice(0,i)]=l.slice(i+1);}
const FPS=30;const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.cwd()+'/scene.html');await p.evaluate(()=>window.ready);await p.evaluate(a=>window.setAyat(a),ay);
const dur=await p.evaluate(()=>window.DURATION+0.0);const N=Math.ceil(dur*FPS);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-i','recitation_final.wav',
 '-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-profile:v','high','-movflags','+faststart','-c:a','aac','-b:a','256k','-ar','48000','-shortest','Yusuf_80-87_Reel.mp4'],{stdio:['pipe','inherit','inherit']});
const t0=Date.now();
for(let f=0;f<N;f++){const d=await p.evaluate(t=>{window.renderAt(t);return document.getElementById('c').toDataURL('image/jpeg',0.95).split(',')[1];},f/FPS);
 if(!ff.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>ff.stdin.once('drain',r));
 if(f%300===0)console.log(`frame ${f}/${N} ${((Date.now()-t0)/1000).toFixed(0)}s`);}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done',((Date.now()-t0)/1000).toFixed(0),'s');})();
