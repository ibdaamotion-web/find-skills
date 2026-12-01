// معاينة لكل مشهد بالقالب الكامل: الآية من ayat.json، والمعنى من meanings.json، والكلمة المنوّرة من word-timings.json.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const R=__dirname,rd=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));
const ay=rd('ayat.json'),mn=rd('meanings.json'),tm=JSON.parse(fs.readFileSync(path.join(R,'../timing/word-timings.json'),'utf8'));
const {scenes}=require('./scenes.js');
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
// [المشهد, الآية, t للمشهد, وقت في التلاوة بالثواني لتحديد الكلمة المنوّرة]
const SHOTS=[['1','1',.2,3],['1-end','1',1,5],['2','2',.5,8],['3a','3',.6,4],['3b','3',.3,6.5],['3c','3',.7,11],['4','4',1,13],['5','5',.85,11]];
const activeAt=(k,sec)=>{const w=tm[k].words;let i=0;w.forEach((x,j)=>{if(x.start<=sec)i=j});return i};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
fs.mkdirSync(path.join(R,'previews'),{recursive:true});
await p.goto('file://'+path.join(R,'template.html'));
for(const [sc,k,t,sec] of SHOTS){const m=mn[k];
  await p.evaluate(s=>setState(s),{ayahText:ay[k],ayahMark:'۝'+ar(k),active:activeAt(k,sec),meanWord:m.word,meanText:m.text,sceneSVG:scenes[sc.replace('-end','')](t)});
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);
  await p.screenshot({path:path.join(R,'previews',`scene-${sc}.png`)});console.log('scene',sc);}
await b.close();})();
