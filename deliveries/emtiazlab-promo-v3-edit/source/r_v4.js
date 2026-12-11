const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:1280}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/'+(process.env.H||'video.html'));await p.evaluate(()=>window.ready);await p.waitForTimeout(300);
const dec=()=>p.evaluate(()=>Promise.all([...document.images].filter(i=>i.offsetParent||i.closest('#P')).map(i=>i.decode().catch(()=>0))));
const m=process.argv[2];
if(m==='ev'){fs.writeFileSync('ev.json',JSON.stringify(await p.evaluate(()=>window.EV)));}
else if(m==='s'){fs.mkdirSync('st',{recursive:true});for(const u of process.argv[3].split(',').map(Number)){await p.evaluate(u=>seek(u),u);await dec();await p.screenshot({path:`st/${process.env.P||''}${u}.png`});}}
else{fs.mkdirSync(process.env.FD||'fr',{recursive:true});for(let f=+process.argv[3];f<+process.argv[4];f++){await p.evaluate(u=>seek(u),f/30);await dec();await p.screenshot({path:`${process.env.FD||'fr'}/f${String(f).padStart(4,'0')}.png`});}}
await b.close()})();
