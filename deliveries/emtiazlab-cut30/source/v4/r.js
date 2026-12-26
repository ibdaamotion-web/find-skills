const {chromium}=require('playwright');const fs=require('fs');const [,,m,a,b,st]=process.argv;
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()=='error')console.log('C',m.text().slice(0,400))});
await p.goto('http://localhost:8773/index.html');await p.waitForFunction(()=>window.ready,null,{timeout:60000});
if(m=='s')for(const t of a.split(',').map(Number)){const z=Date.now();await p.evaluate(t=>seek(t),t);await p.screenshot({path:`st/${t.toFixed(2).padStart(5,'0')}.jpg`,type:'jpeg',quality:88});process.stdout.write(t+':'+(Date.now()-z)+' ')}
if(m=='qa')for(let t=+a;t<+b;t+=+st){const r=await p.evaluate(t=>seek(t).then(()=>qa()),t);if(r.length)console.log(t.toFixed(2),JSON.stringify(r))}
if(m=='f')for(let i=+a;i<+b;i+=+st){const f=`fr/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f))continue;await p.evaluate(t=>seek(t),i/24);await p.screenshot({path:f,type:'jpeg',quality:94})}
await br.close()})();
