import html, subprocess, os
HEAD="Create ONE single image: a sheet of exactly 6 separate pictures.\n\nLAYOUT: portrait 2:3 canvas, highest resolution available. Strict grid of 2 columns x 3 rows, six equal square cells, straight pure white gutters. Nothing crosses a gutter. No frames, no captions.\n\n"
CUT=HEAD+"LOOK: ultra-premium glossy 3D product render, hyper-detailed, rich saturated colours, soft studio light from the upper left, crisp highlights. ONE single object per cell, whole, centred, filling about 75% of the cell, nothing cropped. Every cell has the SAME completely flat plain light cream background (#F4F1EA): no gradient, no floor, no shadow, no reflection, no particles, no smoke, no extra props, because each object will be cut out and animated.\n\n"
SCN=HEAD+"LOOK: high-end advertising photography, vivid saturated colour, each cell dominated by ONE bold colour, dramatic light, one clear subject in the centre, clean uncluttered composition, the picture fills its whole cell edge to edge.\n\n"
END="\n\nSTRICT RULES: no text, letters, numbers, logos, brand names or watermarks anywhere, including on products, screens and signs. No people and no faces{hand}. No burgers, no flags, no religious symbols, no alcohol, no pork."
S=[
('KSA-1','وقّف!','أبطال الفيديو',CUT,'',[
 ('A vivid orange and turquoise sneaker, exact side view, floating','المنتج اللي يطلع من الموبايل'),
 ('The same sneaker, dynamic three-quarter view from below, sole visible, flying toward the camera','نفس المنتج طاير على المشاهد'),
 ('A whole pizza seen from above at a slight angle, rich toppings, one slice lifted with long melted cheese strings','عندك مطعم؟'),
 ('A glossy red 3D heart with a turquoise stethoscope wrapped neatly around it','عيادة؟'),
 ('A luxury wrist watch with a turquoise dial and orange strap, front view, dial without numerals','متجر؟ منتجك هو البطل'),
 ('A stylised 3D cartoon hand with an orange sleeve, index finger pointing up','الإصبع اللي بيوقف')]),
('KSA-2','افتح العلبة','العلبة والمنتج المفكوك',CUT,'',[
 ('A closed glossy orange gift box with a turquoise ribbon, three-quarter view','العد التنازلي'),
 ('The same box wide open, seen slightly from above, lid removed and out of the picture, warm orange glow inside','افتح العلبة!'),
 ('Premium orange over-ear headphones, assembled, three-quarter view','المنتج كامل'),
 ('The same headphones in exploded view: cushions, speaker drivers, metal rings, shells and headband clearly separated along a horizontal line, wide gaps between the parts','نفك منتجك قطعة قطعة'),
 ('A tall iced caramel coffee in a plain clear cup with a turquoise straw','قهوة'),
 ('A golden crispy fried chicken meal in a plain orange paper bucket','وجبة')]),
('KSA-3','لما الإبداع نزل','محلات الشارع',CUT,'',[
 ('A flaming meteor made of glossy orange rock with a short tail of stylised 3D fire, flying diagonally down','نزول الإبداع'),
 ('A cute miniature 3D restaurant building, front view, red-orange awning, blank sign, a big bowl of steaming food on the roof','المطعم'),
 ('A cute miniature 3D cafe building, front view, turquoise awning, blank sign, a giant coffee cup on the roof','الكوفي'),
 ('A cute miniature 3D clinic building, front view, white and turquoise, blank sign, a giant shiny tooth on the roof','العيادة'),
 ('A cute miniature 3D shop building, front view, yellow and orange awning, blank sign, a giant shopping bag on the roof','المتجر'),
 ('A cute miniature 3D shop building, front view, plain light grey, closed roller shutter, blank sign, empty roof','محلك اللي لسه ما تحرك')]),
('UAE-1','فوق الكل','الصعود لفوق',CUT,'',[
 ('A glossy white and orange 3D rocket with turquoise fins, vertical, flame below','شوف فوق!'),
 ('A tall futuristic glass skyscraper of an invented design, turquoise glass with orange lines, full height visible','البرج'),
 ('A construction tower crane, orange, side view','نبني إعلانك'),
 ('A modern luxury villa with a turquoise pool on a small square base, isometric view','شركة عقار'),
 ('An elegant round plate of grilled lamb chops with colourful vegetables, three-quarter view','مطعم'),
 ('Three glossy shopping bags in orange, turquoise and yellow, blank','متجر')]),
('UAE-2','أول قطعة','سلسلة الحركة',CUT,'',[
 ('A big glossy orange ball with a turquoise stripe','اللي يبدأ الحركة'),
 ('A single thick glossy domino tile, standing, three-quarter view, bright orange, completely blank','القطعة'),
 ('A chunky glossy yellow pencil, diagonal','السكربت يصير رسمة'),
 ('A big glossy turquoise loudspeaker with an orange cone, three-quarter view','يطلع لها صوت'),
 ('A tall stack of three colourful glazed donuts, pink, orange and turquoise','لمطعمك'),
 ('A shopping cart overflowing with colourful blank boxes, side view','لمتجرك')]),
('UAE-3','لا ترمش','بوابات العوالم',CUT,'',[
 ('A giant glossy 3D eyeball with a bright turquoise iris, perfectly front view, no eyelids','لا ترمش!'),
 ('An open door frame shaped like a tall rounded smartphone, orange, front view, plain white inside','تعال، ادخل وياي'),
 ('A bowl of noodles with chopsticks lifting a high wave of noodles, orange bowl','هني مطعم'),
 ('A turquoise coffee cup with a dramatic crown splash of coffee and milk, splash attached to the cup','كوفي'),
 ('A large magnifying glass with an orange handle in front of a glossy red 3D heart','عيادة: كل معلومة واضحة'),
 ('A gold star trophy on an orange base, blank','كل منتج فيه نجم')]),
('KSA-1 + KSA-2','وقّف! / افتح العلبة','مشاهد جوه الموبايل',SCN,'',[
 ('Deep red: a pizza sliding out of a stone oven with real flames behind it','KSA-1 المطعم'),
 ('Turquoise: a spotless modern dental clinic room, glowing ring light over the chair','KSA-1 العيادة'),
 ('Electric orange: sneakers on glowing shelves in a futuristic store','KSA-1 المتجر'),
 ('Amber: an unbranded perfume bottle on wet black stone with orange flowers and water drops','KSA-2 عطر'),
 ('Warm brown: extreme close-up of milk swirling into iced coffee','KSA-2 قهوة'),
 ('Strong turquoise: orange headphones hanging in the air in front of a big circle of light','KSA-2 جهاز')]),
('KSA-3 + UAE-1','لما الإبداع نزل / فوق الكل','مشاهد جوه الموبايل',SCN,' except hands where a cell asks for them',[
 ('Golden: a large platter of Saudi kabsa rice with roasted chicken, steam rising in backlight','KSA-3 ريحة أكله توصل'),
 ('Deep green: hands pouring latte art into a cup, close-up','KSA-3 الكوب يحكي قصته'),
 ('Vivid pink and orange: colourful perfumes, bags and shoes on a bright shop shelf','KSA-3 المنتجات ترقص'),
 ('Sunrise orange: an invented futuristic skyline of glass towers rising above a sea of clouds','UAE-1 فوق'),
 ('Turquoise blue: a luxury villa and its glowing pool at dusk','UAE-1 عقار'),
 ('Fire red: lamb chops on a grill with high flames and sparks','UAE-1 مطعم')]),
('UAE-2 + UAE-3','أول قطعة / لا ترمش','مشاهد جوه الموبايل',SCN,'',[
 ('Bright yellow: a long curved line of orange and turquoise dominoes in the middle of falling','UAE-2 كل شي يتحرك'),
 ('Hot pink: a wall of colourful glazed donuts','UAE-2 لمطعمك'),
 ('Turquoise: a row of colourful skincare jars and bottles, blank, with one perfect cream swirl','UAE-2 لأي منتج'),
 ('Orange and turquoise: an endless glowing neon tunnel in perfect perspective','UAE-3 ادخل وياي'),
 ('Rich brown: a spiral vortex of coffee and cream seen straight from above','UAE-3 كل رشفة لها قصة'),
 ('Purple: a red luxury handbag, blank, on a round stage under a spotlight','UAE-3 كل منتج فيه نجم')]),
('كل الفيديوهات','أيقونات السوشيال','الأيقونات اللي بتكبر وتتحرك',CUT,'',[
 ('A glossy inflated 3D red heart icon, front view','إعجاب'),
 ('A glossy inflated 3D orange play button, rounded square with a white triangle pointing right','فيديو'),
 ('A glossy inflated 3D turquoise chat bubble with three white dots','رسالة'),
 ('A glossy 3D orange and white megaphone, three-quarter view','إعلان'),
 ('A glossy 3D yellow notification bell','تنبيه'),
 ('A glossy inflated 3D green phone handset inside a rounded chat bubble, generic design','كلّمنا')]),
('كل الفيديوهات','أيقونات الشغل','من الفكرة للحركة',CUT,'',[
 ('A glowing glossy 3D light bulb, orange-yellow','الفكرة'),
 ('A glossy 3D clapperboard, black and white stripes with an orange body, blank','الحركة'),
 ('A glossy 3D turquoise film camera with orange reels','التصوير'),
 ('A glossy 3D bar chart of four rising columns: white, yellow, turquoise, orange','الأرقام'),
 ('A glossy 3D donut chart in orange, turquoise and yellow, tilted','الإنفوجراف'),
 ('A glossy 3D sheet of paper with a folded corner and plain grey lines, tilted','السكربت')]),
]
def prompt(s): return s[3]+"THE 6 CELLS (left to right, top to bottom):\n"+'\n'.join(f"{i+1}. {a}." for i,(a,_) in enumerate(s[5]))+END.format(hand=s[4])
e=html.escape; root=os.path.abspath('..')
css=f"""@font-face{{font-family:Alex;font-weight:600;src:url(file://{root}/assets/Alexandria-600.ttf)}}@font-face{{font-family:Alex;font-weight:900;src:url(file://{root}/assets/Alexandria-900.ttf)}}
@page{{size:A4;margin:0}}*{{box-sizing:border-box}}body{{margin:0;font-family:Alex;font-weight:600;color:#161514;background:#F4F1EA;-webkit-print-color-adjust:exact}}
section{{width:210mm;height:296.8mm;padding:13mm 14mm;page-break-after:always;overflow:hidden;background:#F4F1EA;display:flex;flex-direction:column;gap:5mm}}section:last-child{{page-break-after:auto}}
header{{display:flex;align-items:center;gap:6mm}}.n{{background:#FF5A20;color:#FFFDF8;font-weight:900;font-size:25pt;border-radius:5mm;min-width:20mm;height:20mm;display:grid;place-items:center}}h1{{font-weight:900;font-size:21pt;margin:0;line-height:1.35}}h2{{font-weight:900;font-size:14pt;margin:0}}.s{{color:#5d574d;font-size:11pt;line-height:1.6}}
pre{{direction:ltr;text-align:left;white-space:pre-wrap;margin:0;background:#FFFDF8;border-radius:4mm;padding:6mm;font:11pt/1.55 'DejaVu Sans',Arial,sans-serif}}
.g{{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm}}.g div{{background:#EDE6D6;border-radius:3mm;padding:3mm 4mm;font-size:11.5pt;line-height:1.6}}.g b{{color:#C93F0D;margin-left:3mm;display:inline-block}}
table{{border-collapse:separate;border-spacing:0 1.6mm;width:100%;font-size:11pt}}td{{background:#FFFDF8;padding:2.7mm 4mm;line-height:1.5}}td:first-child{{border-radius:0 3mm 3mm 0;font-weight:900;color:#C93F0D;width:14mm;text-align:center}}td:last-child{{border-radius:3mm 0 0 3mm}}ol{{margin:0;padding-right:6mm;font-size:11.5pt;line-height:2}}"""
b=f"""<section><h1>كولاجات الصور – إعلانات إبداع بيتحرك</h1><div class=s>{len(S)} كولاج، كل واحد 6 صور. كل الصور جديدة ومفيهاش برجر.</div><h2>طريقة الشغل</h2><ol><li>انسخ البرومبت اللي في المربع الأبيض، كل واحد في شات جديد.</li><li>لو الناتج فيه كلام أو لوجو، أو الخانات مش ستة، أو حاجة مقصوصة: خليه يعيده.</li><li>حمّل الصورة بأعلى جودة وسمّيها برقم الكولاج: 1، 2، 3…</li><li>ابعتهم كلهم مرة واحدة كملفات.</li></ol><h2>القايمة</h2><table>"""+''.join(f"<tr><td>{i}<td><bdi>{e(s[0])}</bdi><td>{e(s[1])}<td>{e(s[2])}" for i,s in enumerate(S,1))+"</table></section>"
for i,s in enumerate(S,1): b+=f"<section><header><div class=n>{i}</div><div><h1>{e(s[1])}</h1><div class=s><bdi>{e(s[0])}</bdi> · {e(s[2])}</div></div></header><pre>{e(prompt(s))}</pre><h2>كل صورة هتتستخدم فين</h2><div class=g>"+''.join(f"<div><b>{j}</b><bdi>{e(x[1])}</bdi></div>" for j,x in enumerate(s[5],1))+"</div></section>"
open('collages.html','w').write(f"<!doctype html><html lang=ar dir=rtl><meta charset=utf-8><title>كولاجات الصور</title><style>{css}</style>{b}</html>")
open('collages.txt','w').write('\n\n\n'.join(f"##### كولاج {i} – {s[1]} ({s[0]}) #####\n\n{prompt(s)}" for i,s in enumerate(S,1)))
open('pdf.js','w').write("const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+__dirname+'/collages.html');await p.evaluate(()=>document.fonts.ready);console.log('overflow',await p.evaluate(()=>[...document.querySelectorAll('section')].map((s,i)=>s.scrollHeight>s.clientHeight+1||[...s.children].some(c=>c.scrollHeight>c.clientHeight+2)?i:-1).filter(i=>i>=0)));await p.pdf({path:__dirname+'/كولاجات-الصور.pdf',preferCSSPageSize:true,printBackground:true});await b.close()})()")
