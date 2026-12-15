const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/cover.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
console.log((await p.evaluate(()=>check())).join('\n'));await p.screenshot({path:'Pharaoh_Cover_1080x1920.png'});await b.close()})();
