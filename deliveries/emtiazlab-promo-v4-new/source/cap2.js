const L=require('../emz/lib');
(async()=>{const {b,p}=await L.open();
await p.getByRole('button',{name:/العروض والخصومات/}).click();await p.waitForTimeout(500);await p.getByRole('button',{name:/العروض المتاحة/}).click();await p.waitForTimeout(900);
await p.getByRole('button',{name:'تفاصيل العرض'}).nth(4).click();await p.waitForTimeout(1000);await p.screenshot({path:'shots/of_shamel.png'});
console.log((await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' / ').slice(0,500));await b.close()})();
