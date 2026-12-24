const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(let n=1;n<=6;n++){await p.goto('file://'+__dirname+'/scenes.html?n='+n);await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:__dirname+`/stills/scene-${n}.png`});
console.log(n,await p.evaluate(()=>{const o=[];const it=[];const w=document.createTreeWalker(document.getElementById('s'),4);let t;
while(t=w.nextNode()){if(!t.data.trim())continue;const r=document.createRange();r.selectNodeContents(t);for(const q of r.getClientRects())it.push([t.data,q.left,q.top+q.height*.18,q.right,q.bottom-q.height*.18])}
it.forEach((a,i)=>{if(a[1]<50||a[3]>1030||a[2]<200||a[4]>1700)o.push('edge '+a);it.slice(i+1).forEach(b=>{if(a[1]<b[3]-1&&b[1]<a[3]-1&&a[2]<b[4]-1&&b[2]<a[4]-1)o.push('hit '+a[0]+'|'+b[0])})});
return (o.join('; ')||'text ok')+' h='+document.getElementById('s').scrollHeight}))}await b.close()})()
