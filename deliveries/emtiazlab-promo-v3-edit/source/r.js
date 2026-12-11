const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:1280}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/seg.html');await p.evaluate(()=>window.ready);await p.waitForTimeout(300);
const m=process.argv[2];
if(m==='s'){for(const u of process.argv[3].split(',').map(Number)){await p.evaluate(u=>seek(u),u);await p.screenshot({path:`st_${u}.png`});}}
else{fs.mkdirSync('fr',{recursive:true});for(let f=+process.argv[3];f<+process.argv[4];f++){await p.evaluate(u=>seek(u),f/30);await p.screenshot({path:`fr/f${String(f).padStart(4,'0')}.png`});}}
await b.close()})();
