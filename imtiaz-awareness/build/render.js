const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const dir=path.resolve(__dirname,'../html'),out=path.resolve(__dirname,'../frames');fs.mkdirSync(out,{recursive:true});
const check=fs.readFileSync(dir+'/check.js','utf8');const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
const probs={};for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.html')&&(!process.argv[2]||f.includes(process.argv[2])))){
await pg.goto('file://'+dir+'/'+f);await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(150);
const bad=await pg.evaluate(eval(check));if(bad.length)probs[f]=bad;await pg.screenshot({path:out+'/'+f.replace('.html','.png')});}
await b.close();console.log(Object.keys(probs).length?JSON.stringify(probs,null,1):'NO TEXT COLLISIONS');})();
