const L=require('../emz/lib');
const home=async p=>{await p.setViewportSize({width:390,height:844});await p.goto('https://app.emtiazlab.com',{waitUntil:'networkidle'});await p.waitForTimeout(600);const c=p.getByText('متابعة في المتصفح');if(await c.count())await c.click();await p.waitForTimeout(900);};
const shot=async(p,n,full)=>{await p.waitForTimeout(900);await p.screenshot({path:`shots/${n}.png`});
 if(full){const h=await p.evaluate(()=>Math.max(...[...document.querySelectorAll('*')].map(e=>e.scrollHeight)));if(h>900){await p.setViewportSize({width:390,height:Math.min(h,9000)});await p.waitForTimeout(700);await p.screenshot({path:`shots/${n}_full.png`});await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);}}
 console.log('##',n,(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' / ').slice(0,500));};
const tile=(p,t)=>p.getByRole('button',{name:new RegExp(t)}).first().click();
(async()=>{const {b,p}=await L.open();
await shot(p,'home');
await tile(p,'نبذة عن المعمل');await shot(p,'about',true);
await home(p);await tile(p,'العروض والخصومات');await shot(p,'offers_hub');
await tile(p,'العروض المتاحة');await shot(p,'offers',true);
const n=await p.getByRole('button',{name:'تفاصيل العرض'}).count();console.log('offers count',n);
for(let i=0;i<n;i++){const t=await p.getByRole('button',{name:'تفاصيل العرض'}).nth(i).evaluate(e=>e.closest('div').parentElement.innerText.replace(/\n+/g,' | ').slice(0,80));console.log(i,t)}
await home(p);await tile(p,'العروض والخصومات');await tile(p,'كل جديد');await shot(p,'events',true);
await home(p);await tile(p,'أسعار التحاليل');await shot(p,'prices',true);
const inp=p.getByPlaceholder('اكتب اسم التحليل...');
await inp.click();await inp.pressSequentially('صورة الدم',{delay:50});await shot(p,'price_cbc');
await p.getByText('معلومات عن التحليل').first().click();await shot(p,'info_cbc',true);
await home(p);await tile(p,'أسعار التحاليل');
for(const q of ['هرمون','CEA']){const i2=p.getByPlaceholder('اكتب اسم التحليل...');await i2.fill('');await i2.pressSequentially(q,{delay:50});await shot(p,'price_'+q);}
await home(p);await tile(p,'الحجز والتواصل');await shot(p,'form',true);
p.on('filechooser',()=>console.log('filechooser ignored'));
await p.getByRole('button',{name:'صوّر أو ارفع صورة'}).click();await shot(p,'rx_sheet');
await home(p);await tile(p,'الحجز والتواصل');await p.waitForTimeout(500);
await p.getByPlaceholder('الاسم ثلاثي').pressSequentially('محمد أحمد',{delay:20});
await p.getByPlaceholder('رقم الموبايل').pressSequentially('01000000000',{delay:20});
await shot(p,'form_filled',true);
await b.close()})();
