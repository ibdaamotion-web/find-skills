# One working file: checklist + voice + full Flow prompts + collage prompts
import os
exec(open(os.path.dirname(os.path.abspath(__file__))+'/build.py').read())
css2=css+""".big{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4mm}.big div{background:#FFFDF8;border-radius:5mm;padding:4mm;text-align:center;font-weight:800}.big b{display:block;font:900 40pt/1.2 A;color:#FF5A20}.big i{font-style:normal;display:block;font-size:9.6pt;color:#5b5750}
.ck{display:grid;grid-template-columns:1fr 1fr;gap:2mm 5mm}.ck div{background:#FFFDF8;border-radius:3mm;padding:1.7mm 4mm;display:flex;align-items:center;gap:3mm;font-size:9.6pt;line-height:1.5}.ck u{width:4.6mm;height:4.6mm;border:.5mm solid #FF5A20;border-radius:1mm;flex:none}.ck b{direction:ltr;color:#0d8f86;font-weight:800;white-space:nowrap;min-width:16mm}
.vo{background:#FFFDF8;border-radius:5mm;padding:7mm 8mm;font:800 13.4pt/1.75 A;font-variant-ligatures:none;font-feature-settings:'liga' 0,'rlig' 0,'calt' 0,'dlig' 0,'ccmp' 1}.vo p{margin-bottom:2.1mm}.vo p:last-child{margin:0}"""
SH={'KSA':['الكوب بيتحط على الترابيزة','زبون بيبص ويمشي','القهوة بتنزل على التلج','البن المطحون','الموية والبخار','خيوط الإسبريسو','مزرعة الجبل','الكاميرا حوالين الكوب','الزبون بيبتسم','الموبايل في الكوفي'],'UAE':['رشة العطر','رف المحل','الدخول جوه الغرشة','برتقال وليمون','الورد فوق الرمل','العود على الجمر','الغرشة على الكثيب','العلبة بتتفتح','الشباك والمدينة','الموبايل بالليل']}
b=f"""<section style='gap:4mm'><header><h1>ملف التنفيذ: <b>كل المطلوب</b></h1><div class=tag>السعودية + الإمارات</div></header>
<div class=big><div><b>20</b>مشهد فيديو<i>10 للسعودية و10 للإمارات</i></div><div><b>12</b>صورة<i>كولاجين، كل واحد 6 صور</i></div><div><b>2</b>نص صوتي<i>واحد سعودي وواحد إماراتي</i></div></div>
<div class=box>المجموع <b class=o>24 ملف</b> تبعتهملي: 20 فيديو، وصورتين كولاج، وتسجيلين صوت. سمّي كل ملف بالاسم المكتوب هنا، وعلّم عليه لما يخلص.</div>"""
for f in F: b+=f"<h2>مشاهد {f['c']}: <span class=o>{f['t']}</span></h2><div class=ck>"+''.join(f"<div><u></u><b>{n}</b><span>{SH[f['id']][int(n[-2:])-1]}</span></div>" for n,s in zip(f['no'],f['sc']) if n)+"</div>"
b+="<h2>الصوت والكولاج</h2><div class=ck>"+''.join(f"<div><u></u><b>{n}</b><span>{t}</span></div>" for n,t in(('VOICE-KSA','الصوت السعودي'),('VOICE-UAE','الصوت الإماراتي'),('COLLAGE-1','كولاج السعودية'),('COLLAGE-2','كولاج الإمارات')))+"</div></section>"
for f in F: b+=f"<section><header><h1>الصوت: <b>{f['t']}</b></h1><div class=tag><bdi dir=ltr>VOICE-{f['id']}</bdi></div></header><div class=two><div class=card><div class=o>اللهجة</div>{f['dia']}</div><div class=card><div class=o>الصوت</div>{f['voice']}</div></div><div class=vo>"+''.join(f"<p>{e(s[0])}</p>" for s in f['sc'])+"</div><div class=box>تسجيل واحد متصل، من 50 لـ 57 ثانية، من غير موسيقى ولا صدى. النقطتين (..) سكتة قصيرة.</div></section>"
P=[(f,n,s) for f in F for n,s in zip(f['no'],f['sc']) if n]
for f in F:
    Q=[(n,s) for g,n,s in P if g is f]; pages=[Q[:4],Q[4:7],Q[7:]]
    for p,q in enumerate(pages): b+=f"<section style='gap:4mm'><header><h1>مشاهد {f['c']}: <b>{f['t']}</b></h1><div class=tag>{p+1} من 3</div></header>"+("<div class=mut>انسخ البرومبت كله. الإعدادات: طولي 9:16، ومدة 8 ثواني.</div>" if p==0 else '')+''.join(f"<div class=pr style='font-size:9pt;line-height:1.48'><h3>{n}<span>{e(s[2])}</span></h3>{e(s[4]+LOOK)}</div>" for n,s in q)+"</section>"
for i,s in enumerate(C,1): b+=f"<section><header><h1>كولاج {i}: <b>{s[0]}</b></h1><div class=tag><bdi dir=ltr>COLLAGE-{i}</bdi></div></header><div class=mut>صورة واحدة فيها 6 خانات. لو طلع فيها كلام أو خانات ناقصة، خليه يعيدها.</div><pre>{e(cprompt(s))}</pre></section>"
open('info.html','w').write(f"<!doctype html><html lang=ar dir=rtl><meta charset=utf-8><title>ملف التنفيذ</title><style>{css2}</style>{b}</html>")
