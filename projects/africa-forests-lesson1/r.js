const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const [,,mode,...a]=process.argv;const fs=require('fs');const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('console',m=>m.type()=='error'&&!/ERR_|404/.test(m.text())&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PE',e.message));
await p.goto('http://127.0.0.1:8123/index.html');await p.waitForFunction('window.ready',null,{timeout:90000});
if(mode=='sx'){fs.writeFileSync('sx.json',JSON.stringify(await p.evaluate(()=>window.SX)))}
else if(mode=='s'){for(const t of a){const T=Date.now();await p.evaluate(t=>window.seek(t),+t);await p.screenshot({path:`st/${(+t).toFixed(2).padStart(5,'0')}.jpg`,type:'jpeg',quality:85});if(t==a[1])console.log('ms/frame',Date.now()-T)}}
else{const [f0,f1,out]=[+a[0],+a[1],a[2]];const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-threads','1',out],{stdio:['pipe','inherit','inherit']});
for(let f=f0;f<f1;f++){await p.evaluate(t=>window.seek(t),f/30);const x=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(x))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();
