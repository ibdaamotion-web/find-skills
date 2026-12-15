const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files','--disable-web-security']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/overlay.html');await p.evaluate(()=>document.fonts.ready);await p.waitForFunction(()=>window._ready);await p.waitForTimeout(500);
const issues=[];for(let t=0;t<136.4;t+=0.1){issues.push(...await p.evaluate(async t=>{await render(t);return check(t)},t))}
fs.writeFileSync('issues.txt',issues.join('\n'));console.log('issues',issues.length);
const T=process.argv.slice(2).map(Number);for(const t of T){await p.evaluate(async t=>await render(t),t);await p.screenshot({path:`../qc/ov_${t}.png`,omitBackground:true})}
await b.close()})();
