const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const ay=JSON.parse(fs.readFileSync(path.join(__dirname,'ayat.json'),'utf8'));
// stick figure: head circle + body lines, faceless
const fig=(x,y,s,ph)=>{const a=Math.sin(ph)*14;return `<g transform="translate(${x},${y}) scale(${s})" stroke="#A8D5BA" stroke-width="7" stroke-linecap="round" fill="none">
<circle cx="0" cy="-118" r="17" fill="#A8D5BA" stroke="none"/><line x1="0" y1="-98" x2="0" y2="-45"/>
<line x1="0" y1="-85" x2="${-16-a/2}" y2="-58"/><line x1="0" y1="-85" x2="${16+a/2}" y2="-60"/>
<line x1="0" y1="-45" x2="${-a}" y2="0"/><line x1="0" y1="-45" x2="${a}" y2="0"/></g>`};
const scene2=`<svg viewBox="0 0 960 860"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B2B22"/><stop offset="1" stop-color="#0F4D3A"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#F3EEDC" stop-opacity=".95"/><stop offset=".35" stop-color="#D9B45A" stop-opacity=".45"/><stop offset="1" stop-color="#D9B45A" stop-opacity="0"/></radialGradient>
<filter id="blur"><feGaussianBlur stdDeviation="22"/></filter></defs>
<rect width="960" height="860" fill="url(#sky)"/>
<circle cx="480" cy="300" r="330" fill="url(#glow)"/>
<g opacity=".7">${[[120,240],[830,190],[200,470],[780,430],[90,380]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="${130-i*8}" ry="44" fill="#9aa9a2" opacity=".35" filter="url(#blur)"/>`).join('')}</g>
<path d="M0 560 Q480 330 960 560 L960 860 L0 860Z" fill="#1F7A5A"/>
<path d="M0 650 Q480 520 960 650 L960 860 L0 860Z" fill="#0F4D3A"/>
<g transform="translate(480,330)"><path d="M-110 20 L0 40 L110 20 L110 -70 L0 -50 L-110 -70Z" fill="#F3EEDC"/>
<path d="M0 -50 L0 40" stroke="#D9B45A" stroke-width="5"/><path d="M-110 20 L0 40 L110 20" stroke="#D9B45A" stroke-width="6" fill="none"/></g>
${[[260,780,.95,0],[380,760,.85,1.4],[640,770,.9,2.6],[740,790,1,0.7]].map(f=>fig(...f)).join('')}
</svg>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
await p.goto('file://'+path.join(__dirname,'template.html'));
const mn=JSON.parse(fs.readFileSync(path.join(__dirname,'meanings.json'),'utf8'))['2'];
await p.evaluate(s=>setState(s),{ayahText:ay['2'],ayahMark:'۝٢',active:mn.wordIndex,meanWord:mn.word,meanText:mn.text,sceneSVG:scene2});
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:path.join(__dirname,'preview-template.png')});await b.close();})();
