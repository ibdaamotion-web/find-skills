const {chromium}=require('playwright');const {spawn}=require('child_process');
const FPS=30,TOTAL=Math.round(136.4667*FPS),W=4;
async function work(id){const s=Math.floor(TOTAL*id/W),e=Math.floor(TOTAL*(id+1)/W);
 const b=await chromium.launch({args:['--allow-file-access-from-files','--disable-web-security']});const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+__dirname+'/overlay.html');await p.evaluate(()=>document.fonts.ready);await p.waitForFunction(()=>window._ready);await p.waitForTimeout(500);
 const ff=spawn('ffmpeg',['-v','error','-y','-ss',(s/FPS).toFixed(4),'-i','base_fx.mp4','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-filter_complex','[0][1]overlay=0:0:shortest=1','-frames:v',String(e-s),'-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p',`chunk${id}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let f=s;f<e;f++){await p.evaluate(async t=>await render(t),f/FPS);const buf=await p.screenshot({omitBackground:true,type:'png'});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done',id)}
Promise.all([...Array(W).keys()].map(work)).then(()=>console.log('all'));
