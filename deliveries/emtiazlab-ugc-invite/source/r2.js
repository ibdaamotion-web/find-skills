const {chromium}=require('playwright');const fs=require('fs');
const [,,mode,a,b,dir]=process.argv;
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8766/video2.html');await p.waitForFunction(()=>window.ready===true,null,{timeout:120000});
const cv=await p.$('canvas');
if(mode==='ev'){fs.writeFileSync('ev2.json',JSON.stringify(await p.evaluate(()=>window.EV)));console.log('ev ok')}
else if(mode==='s'){for(const t of a.split(',').map(Number)){await p.evaluate(t=>seek(t),t);await cv.screenshot({path:`st/s_${t.toFixed(2)}.jpg`,type:'jpeg',quality:85})}}
else if(mode==='qa'){const D=await p.evaluate(()=>window.D);const out=[];for(let t=0;t<D;t+=1/15){const r=await p.evaluate(t=>qa(t),t);if(r.hits.length)out.push([+t.toFixed(2),r.hits])}console.log(JSON.stringify(out).slice(0,3000))}
else if(mode==='f'){for(let i=+a;i<+b;i++){await p.evaluate(t=>seek(t),i/30);await cv.screenshot({path:`${dir}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:92})}}
await br.close()})();
