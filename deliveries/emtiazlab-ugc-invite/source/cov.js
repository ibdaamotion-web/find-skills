const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8766/video2.html');await p.waitForFunction(()=>window.ready===true);
console.log(JSON.stringify(await p.evaluate(()=>coverRender())));
await (await p.$('canvas')).screenshot({path:'/home/user/find-skills/deliveries/emtiazlab-ugc-invite/cover_ugc_1080x1920.png'});await br.close()})();
