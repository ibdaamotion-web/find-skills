const {chromium}=require('playwright');const fs=require('fs');
const [,,mode,a,b,dir]=process.argv;
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:720,height:1280},deviceScaleFactor:+(process.env.DSF||1)});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('C',m.type(),m.text().slice(0,300))});
await p.goto('http://localhost:8765/video.html');await p.waitForFunction(()=>window.ready===true,null,{timeout:300000});
if(mode==='ev'){fs.writeFileSync('ev6.json',JSON.stringify(await p.evaluate(()=>window.EV)));console.log('ev ok')}
else if(mode==='s'){for(const t of a.split(',').map(Number)){const t0=Date.now();await p.evaluate(t=>seek(t),t);await p.screenshot({path:`st/s_${t.toFixed(2)}.png`});console.log(t,Date.now()-t0,'ms')}}
else if(mode==='qa'){const out=[];for(const t of a.split(',').map(Number)){const r=await p.evaluate(t=>qa(t),t);if(r.hits.length)out.push([t,r.hits]);}console.log(JSON.stringify(out,null,0))}
else if(mode==='qab'){const r=await p.evaluate(t=>qa(t),+a);console.log(JSON.stringify(r))}
else if(mode==='f'){for(let i=+a;i<+b;i++){await p.evaluate(t=>seek(t),i/30);await p.screenshot({path:`${dir}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:93})}}
await br.close()})();
