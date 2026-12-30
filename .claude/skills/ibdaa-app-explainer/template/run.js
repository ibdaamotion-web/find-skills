// node run.js still 1.2 3.4        -> stills/*.jpg      node run.js cues            -> cues.json (for sfx.py)
// node run.js check 0 20           -> text/object collisions; node run.js over 0 20 -> tile overlaps
// node run.js video <i> <n> [from to] -> frames/*.jpg (process i of n)   node run.js caps 0 78 -> caps/*.png transparent
let pw;try{pw=require('playwright')}catch(e){pw=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}
const http=require('http'),fs=require('fs'),path=require('path'),FPS=30,[,,mode,...a]=process.argv,mk=d=>fs.mkdirSync(d,{recursive:true}),pad=(n,k=5)=>String(n).padStart(k,'0');
(async()=>{const types={'.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1');
const br=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>/error/i.test(m.type())&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/`);await p.waitForFunction('window.ready||window.failed',{timeout:90000});if(await p.evaluate('window.failed'))throw Error('scene failed to load');
if(mode=='cues'){fs.writeFileSync('cues.json',JSON.stringify(await p.evaluate('window.cues'),null,1));console.log('cues.json')}
else if(mode=='check'||mode=='over'){const r=await p.evaluate(([m,x,y])=>window[m](x,y),[mode,+a[0],+a[1]]);console.log(Object.keys(r).length?JSON.stringify(r).replace(/\],/g,'],\n'):'clean')}
else if(mode=='still'){mk('stills');for(const x of a){await p.evaluate(t=>window.frame(t),+x);await p.screenshot({path:`stills/${(+x).toFixed(2).padStart(6,'0')}.jpg`,quality:92,type:'jpeg'})}}
else if(mode=='caps'){mk('caps');await p.evaluate(()=>window.capsOnly());for(let f=+a[0];f<+a[1];f++){await p.evaluate(t=>window.capsAt(t),f/FPS);await p.screenshot({path:`caps/${pad(f)}.png`,omitBackground:true})}}
else if(mode=='video'){mk('frames');const dur=await p.evaluate('window.cues.dur'),[i,n,s=0,e=Math.round(dur*FPS)]=a.map(Number);for(let f=s+i;f<e;f+=n){const o=`frames/${pad(f)}.jpg`;if(fs.existsSync(o))continue;await p.evaluate(t=>window.frame(t),f/FPS);await p.screenshot({path:o+'.t',quality:95,type:'jpeg'});fs.renameSync(o+'.t',o)}}
else throw Error('unknown mode '+mode)}finally{await br.close();srv.close()}})().catch(e=>{console.error(e.message);process.exit(1)});
