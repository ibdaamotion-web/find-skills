const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/cover.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const r=await p.evaluate(()=>[...document.querySelectorAll('[data-t]')].map(e=>{const q=e.getBoundingClientRect();return [e.textContent||'IMG',q.left,q.top,q.right,q.bottom]}));
let bad=[];r.forEach((a,i)=>{if(a[1]<80||a[3]>1000||a[2]<250||a[4]>1670)bad.push('safe:'+a[0]);r.slice(i+1).forEach(c=>{if(!(a[3]+12<=c[1]||c[3]+12<=a[1]||a[4]+12<=c[2]||c[4]+12<=a[2]))bad.push('hit:'+a[0]+'/'+c[0])})});
console.log(JSON.stringify(r.map(a=>a.map(x=>typeof x=='number'?Math.round(x):x))),'\nISSUES',bad);
await p.screenshot({path:__dirname+'/Pharaoh_Delivery_cover.png'});await b.close()})();
