# Multi-business promo as infographic scenes (reference: the agency's lab, law-office and Pharaoh ads). One PDF.
import html, json, re, os
D=os.path.dirname(os.path.abspath(__file__)); R=os.path.abspath(D+'/..'); e=html.escape
src=open(R+'/real/build.py').read(); css=re.search(r'css=A\+"""(.*?)"""',src,re.S).group(1)
A=''.join(f"@font-face{{font-family:A;font-weight:{w};src:url(file://{R}/assets/Alexandria-{w}.ttf)}}" for w in(600,800,900))
F=[dict(id='KSA',c='السعودية',t='عميلك يمرر',look='زي معمل العاصمة: ورق فاتح، صور حقيقية مقصوصة بحد أبيض، أختام، ونقلات ورق متقطع.',
 idea='عميلك بيمرر وإعلانك بيعدي. الفيديو بيوري في كل نشاط إزاي المعلومة لما تتحرك توقفه.',
 biz='مطعم، عيادة، محاماة، عقار، متجر، صيانة',dia='سعودي أبيض (نجدي خفيف)',voice='راجل شاب، واثق وسريع، كأنه بيكلم صاحب محل',
 sc=[
 ('عميلك الحين يمرر.. ويمرر.. ويمرر. وإعلانك؟ راح!','سريع، وفرملة على «راح»','راجل سعودي في الضلمة ونور الموبايل على وشه.','إعلانات بتجري فوق الصورة، وإعلانك رمادي بيعدي وعليه ختم «راح».','صور 1'),
 ('ليه؟ لأن الكلام الكثير ما ينقرا.. لكن الصورة تنفهم.','هادي، يشرح','كومة ورق مليانة على مكتب.','الورق يتكرمش ويتقطع، ويطلع من تحته رسم بياني بيتحرك.','صور 1'),
 ('عندك مطعم؟ نخلي الطبق يحكي: وش فيه، وبكم، ومتى يوصل.','مبتسم','طبق مندي سخن، وبعده مندوب توصيل بالليل.','خطوط للمكونات، بطاقة سعر، وخريطة عليها عداد دقايق.','صور 2'),
 ('عندك عيادة؟ نشرح الخدمة خطوة بخطوة، ويجيك المريض مطمن.','مطمئن','عيادة حقيقية ونور هادي.','كارت من 3 خطوات، كل خطوة تتعلم عليها صح أخضر.','صور 2'),
 ('مكتب محاماة؟ نحول القانون المعقد.. لحقوق واضحة.','رسمي وواثق','مكتب محاماة، كتب وميزان ومطرقة.','صفحة قانون طويلة تتلخص في كارت فيه 3 حقوق.','صور 2'),
 ('عقار؟ المساحة، والغرف، والموقع.. في نظرة وحدة.','عد بإيقاع','فيلا حديثة وقت الغروب.','خطوط قياس على الفيلا، وعدادات غرف ومساحة، ودبوس موقع.','صور 3'),
 ('متجر؟ نحط منتجك جنب غيره.. والفرق هو اللي يبيع.','حماس','حذاء على مكعب حجر في الشمس.','مقارنة نصين: أعمدة منتجك تطلع، والتاني يقف مكانه.','صور 3'),
 ('شركة صيانة؟ كل خدماتك.. في شاشة وحدة.','سريع','فني بيصلح مكيف.','الصورة تصغر وتبقى واحدة من شبكة خدمات، وكل خدمة تنور.','صور 3'),
 ('حنا إبداع بيتحرك. الفكرة، والسكربت، والرسم، والحركة، والصوت.. كلها علينا.','فخر، عد ثابت','مكتب مونتاج حقيقي وشاشات منورة.','خمس كروت تتركب جنب بعض وتتقفل بسهم اللوجو.','صور 3'),
 ('بلهجة عميلك، وبألوان علامتك.. ويوقف عندك إنت.','ثقة','نفس الراجل من أول مشهد، وقف تمرير وابتسم.','إعلانك يرجع بالألوان، والختم يبقى «وقف».','صور 1'),
 ('أرسل لنا واتساب الحين.. وقل لنا وش نشاطك.','دعوة مباشرة','إيد ماسكة موبايل.','محادثة واتساب والرقم كبير.','صور 1'),
 ('إبداع بيتحرك.. من الفكرة للحركة.','هادي، ختام','العناصر المقصوصة مرصوصة حوالين الكارت.','اللوجو والاسم والرقم ثابتين ثانيتين.','صور 4')]),
 dict(id='UAE',c='الإمارات',t='يوم عميلك',look='زي فرعون ومكتب البحر: مشاهد سينمائية مالية الشاشة، كروت زجاجية غامقة، وأرقام دهبي وبرتقالي.',
 idea='يوم واحد في حياة عميل، وفيه ست احتياجات. ساعة رقمية بتجري، وفي كل ساعة نشاط ومعلومة تكسبه.',
 biz='كوفي، عيادة، مطعم، كراج، عقار، محاماة',dia='إماراتي أبيض وواضح',voice='راجل، صوته واثق وفيه إيقاع، زي راوي',
 sc=[
 ('عميلك اليوم محتاج ست أشياء.. بيختارك إنت، ولا غيرك؟','تحدي، سكتة قبل «ولا غيرك»','راجل إماراتي خارج من بيته مع الشروق.','ست دواير فاضية حواليه، وساعة رقمية تبدأ تجري.','صور 5'),
 ('الساعة ثمان.. يبا قهوة. وصورة وحدة تخليه يلف صوبك.','نشيط','كوب قهوة والشمس داخلة من الشباك.','«8:00»، وخطوط شرح لطبقات الكوب.','صور 6'),
 ('الساعة عشر.. موعد عيادة. يبا يفهم قبل لا يخاف.','مطمئن','دكتورة بتوري نموذج أسنان.','«10:00»، ورسم للسنة يتفتح طبقات بخطوات بسيطة.','صور 6'),
 ('الساعة ثنتين.. غدا. يبا يشوف الطبق، والسعر، ومتى يوصل.','مبتسم','سمك مشوي على الجمر.','«2:00»، بطاقة سعر، وعداد دقايق التوصيل.','صور 6'),
 ('الساعة خمس.. سيارته وقفت. أول رقم واضح جدامه، بيتصل فيه.','استعجال','عربية واقفة وكبوتها مرفوع، وبعدها فني بيصلحها.','«5:00»، قايمة فحص تتعلم، وزرار اتصال بينبض.','صور 6 و7'),
 ('الساعة سبع.. يدور بيت. المساحة، والموقع، والإطلالة.. من أول نظرة.','عد بإيقاع','صالة شقة فخمة قدام البحر.','«7:00»، خطوط قياس على الأرض، ودبوس موقع.','صور 7'),
 ('الساعة تسع.. عنده سؤال قانوني. يبا جواب بسيط، مب كتاب كامل.','رسمي، وابتسامة في الآخر','مكتب محاماة بالليل وأباجورة.','«9:00»، كتاب ضخم يتقفل ويطلع منه كارت سطرين.','صور 7'),
 ('ست لحظات في يوم واحد.. وفي كل لحظة، إعلان يفوز وإعلان ينتسى.','ذروة، يبطئ','مدينة بالليل من فوق.','الست دواير تتملى على ساعة كبيرة، ونصهم ينور والنص ينطفي.','صور 7'),
 ('نحن إبداع بيتحرك. نخلي إعلانك هو اللي يفوز: فكرة، ورسم، وحركة، وصوت.','فخر','مكتب رسم ومونتاج.','أربع كروت تتركب وتنور دايرة إعلانك.','صور 5'),
 ('بلهجة عميلك، وبألوان علامتك.','ثقة','نفس الراجل بالليل، مرتاح وبيبتسم للموبايل.','الست دواير كلها تنور باللون البرتقالي.','صور 5'),
 ('طرش لنا واتساب الحينه.. وقول لنا شو نشاطك.','دعوة مباشرة','إيد بكندورة ماسكة موبايل.','محادثة واتساب والرقم كبير.','صور 5'),
 ('إبداع بيتحرك.. من الفكرة للحركة.','هادي، ختام','العناصر المقصوصة تلف حوالين الساعة.','اللوجو والاسم والرقم ثابتين ثانيتين.','صور 8')])]
MK="a Saudi man, about 32, short beard, white thobe, red-checked shemagh"; MU="an Emirati man, about 35, short beard, white kandura and white ghutra"
C=[('KSA','العميل',4,[
 (f"{MK}, lying on a sofa in a dark room at night, bored face lit only by the blue light of the phone in his hand",'المشهد 1'),
 ("The SAME man in the same clothes, sitting in a warm bright living room, looking at his phone with a surprised happy smile",'المشهد 10'),
 ("A huge messy pile of paper sheets covered in tiny unreadable grey lines on an office desk, one desk lamp",'المشهد 2'),
 ("Close-up of a man's hand holding a modern smartphone upright, the screen is one flat pure green colour, warm blurred background",'المشهد 11')]),
('KSA','مطعم وعيادة ومحاماة',4,[
 ("A large platter of mandi rice with roasted lamb, steam rising, dark warm background",'المشهد 3'),
 ("A delivery rider in a plain orange jacket and helmet, seen from behind, on a scooter with a blank box in a modern Gulf city street at night",'المشهد 3، التوصيل'),
 ("A bright modern dental clinic, a dentist in a white coat and mask talks calmly to a seated patient seen from behind",'المشهد 4'),
 ("A classic law office desk with thick law books, a brass balance scale and a wooden gavel, warm lamp light",'المشهد 5')]),
('KSA','عقار ومتجر وصيانة والاستوديو',4,[
 ("A modern luxury villa with a front garden at sunset, seen straight from the front, clear sky above",'المشهد 6'),
 ("One unbranded orange running shoe standing on a stone cube in hard sunlight, plain warm wall behind",'المشهد 7'),
 ("A technician in a dark blue uniform, side view, repairing a wall air conditioner with a screwdriver",'المشهد 8'),
 ("A video editor's desk in a dark studio, two monitors showing only soft orange and turquoise colour shapes, keyboard and headphones",'المشهد 9')]),
('KSA','عناصر مقصوصة',6,[
 ("A round plate of grilled chicken with rice, seen from above",'مطعم'),("A white dental tooth model",'عيادة'),("A wooden judge gavel",'محاماة'),("A bunch of house keys with a small metal house keyring",'عقار'),("One unbranded orange running shoe, side view",'متجر'),("An open red metal toolbox full of tools",'صيانة')]),
('UAE','العميل والاستوديو',4,[
 (f"{MU}, walking out of a modern house at sunrise, checking his wrist watch, golden light",'المشهد 1'),
 ("The SAME man in the same clothes, sitting relaxed in an elegant lounge at night, smiling at his phone",'المشهد 10'),
 ("A creative studio desk seen from above, hands sketching simple storyboard drawings with an orange pencil, a tablet and headphones beside",'المشهد 9'),
 ("Close-up of a hand in a white kandura sleeve holding a modern smartphone upright, the screen is one flat pure green colour, dark elegant background",'المشهد 11')]),
('UAE','من الصبح للعصر',4,[
 ("A tall clear glass of iced latte with visible layers on a cafe table, strong morning sun from a window",'المشهد 2'),
 ("A female dentist in a white coat and mask holding a large tooth model toward the camera in a bright clinic",'المشهد 3'),
 ("A whole grilled fish with lemon on a hot charcoal grill, flames and smoke",'المشهد 4'),
 ("A plain silver car without any badge stopped at the side of a desert road, hood open, light steam, late afternoon",'المشهد 5')]),
('UAE','من العصر لليل',4,[
 ("A mechanic in a grey uniform working under the open hood of a car in a clean garage, seen from the side",'المشهد 5، الفني'),
 ("A luxury apartment living room with a huge window over a calm sea at sunset, empty floor in front",'المشهد 6'),
 ("A law office at night, one thick closed law book on a dark wooden desk under a green banker's lamp, brass balance scale behind",'المشهد 7'),
 ("A night city of invented glass towers seen from high above, roads glowing with light trails",'المشهد 8')]),
('UAE','عناصر مقصوصة',6,[
 ("A tall glass of iced coffee",'كوفي'),("A transparent dental aligner",'عيادة'),("A plate of grilled fish with lemon, seen from above",'مطعم'),("A black car key without any logo",'كراج'),("A small realistic architectural model of a modern white villa",'عقار'),("A brass balance scale",'محاماة')])]
C[7][3][4]=("A brass door key with a plain leather tag",'عقار')
RULE="\n\nSTRICT RULES: no text, letters, numbers, logos, brand names or watermarks anywhere, including on products, books, screens, cars and signs. No flags, no religious symbols, no alcohol, no pork, no burgers. All people are fictional adults with natural skin, natural hands and modest clothes. Not a 3D render, not an illustration, not a cartoon."
def prompt(s):
    if s[2]==4: h="Create ONE single image: a sheet of exactly 4 separate REAL photographs.\n\nLAYOUT: tall 9:16 canvas, highest resolution available. Strict grid of 2 columns x 2 rows, four equal tall 9:16 cells, straight pure white gutters. Nothing crosses a gutter. No frames, no captions.\n\nLOOK: cinematic live-action photography, real camera and lens, realistic light, rich natural colours, shallow depth of field. Each photo fills its cell edge to edge. The subject sits in the middle of the cell; keep the top quarter and the bottom quarter calm and simple, because information cards will be placed there.\n\n"
    else: h="Create ONE single image: a sheet of exactly 6 separate REAL product photographs.\n\nLAYOUT: portrait 2:3 canvas, highest resolution available. Strict grid of 2 columns x 3 rows, six equal square cells, straight pure white gutters. No frames, no captions.\n\nLOOK: real studio photography, sharp, natural materials. ONE whole object per cell, centred, filling about 75% of the cell, nothing cropped. Every cell has the same completely flat plain light grey background (#E9E9E9), no shadow, no props, because each object will be cut out.\n\n"
    return h+"THE CELLS (left to right, top to bottom):\n"+'\n'.join(f"{i}. {a}." for i,(a,_) in enumerate(s[3],1))+RULE
old=json.load(open(R+'/voice/timing.json')); L=lambda s:len(re.sub(r'[^\u0621-\u064A]','',s))
rate=sum(L(w[0]) for v in old.values() for l in v for w in l['words'])/sum(v[-1]['words'][-1][2]-.2 for v in old.values())
for f in F:
    n=[L(s[0])+3.5*len(re.findall(r'\.\.|[،:؟!]',s[0])) for s in f['sc']]; k=57.4/sum(n); t=0; f['tm']=[]
    for i,q in enumerate(n): a=t; t+=q*k; f['tm'].append((a,t if i<11 else 60))
    print(f['id'],'words',sum(len(s[0].split()) for s in f['sc']),'natural',round(sum(L(s[0]) for s in f['sc'])/rate,1),'shadda',sum(chr(0x651) in s[0] for s in f['sc']))
mm=lambda s:f'{int(round(s))//60}:{int(round(s))%60:02d}'
# ---- style frames 360x640 over photos we own
def fr(img,x,w,over,light=0): return f'<div class=fr><div class="st{" pa" if light else ""}">'+('' if light else f'<div class=bl style="background-image:url(file://{R}/assets/scn/{img}.jpg)"></div><img src="file://{R}/assets/scn/{img}.jpg" style="left:{x}px;top:{(640-w)//2}px;width:{w}px"><div class=sh></div>')+over+'</div></div>'
ph=lambda img,css2:f'<div class=ph style="{css2}"><img src="file://{R}/assets/scn/{img}.jpg"></div>'
cap=lambda s:f'<div class=cp2><span>{s}</span></div>'
FR=[fr('',0,0,'<div class=hd>عندك <em>مطعم؟</em></div>'+ph('s_kabsa','left:50px;top:142px;width:260px;height:260px;transform:rotate(-3deg)')+'<div class=tk style="left:20px;top:412px;transform:rotate(-4deg)">يوصل في 30 دقيقة</div><div class=stp style="right:14px;top:120px">39<small>ريال</small></div>'+cap('نخلي الطبق <b>يحكي</b>'),1),
 fr('',0,0,'<div class=hd>عندك <em>عيادة؟</em></div>'+ph('s_clinic','left:62px;top:138px;width:236px;height:200px;transform:rotate(2deg)')+'<div class=ls style="top:362px"><p><u>✓</u>كشف</p><p><u>✓</u>خطة علاج</p><p class=of><u></u>متابعة</p></div>'+cap('خطوة <b>بخطوة</b>'),1),
 fr('s_villa',-140,640,'<div class=ck2>7:00</div><svg viewBox="0 0 360 640"><path d="M40 392H320M40 380v24M320 380v24" stroke="#FFC21A" stroke-width="4"/><path d="M180 392V430" stroke="#FFC21A" stroke-width="3"/></svg><div class=gl style="top:430px"><div><b>420</b>متر</div><div><b>5</b>غرف</div><div><b>2</b>دور</div></div>'+cap('من أول <b>نظرة</b>')),
 fr('s_lamb',-140,640,'<div class=ck2>2:00</div><div class=gl style="top:430px"><div><b>65</b>درهم</div><div><b>25</b>دقيقة</div></div>'+cap('ومتى <b>يوصل</b>'))]
css2=A+css+""".fr{width:43mm}.st{font-family:A}.pa{background:radial-gradient(circle at 50% 42%,#FFF9EC,#EADFC8)!important}.st .ph{position:absolute;background:#fff;padding:9px;box-shadow:0 8px 22px rgba(60,40,10,.28);overflow:hidden}.st .ph img{position:static;width:100%;height:100%;object-fit:cover;-webkit-mask:none;display:block}.hd{position:absolute;top:44px;left:0;right:0;text-align:center;direction:rtl;font:900 38px/1.4 A;color:#161514}.hd em{font-style:normal;color:#FF5A20}
.tk{position:absolute;background:#FFC21A;color:#161514;font:900 21px/1.4 A;padding:7px 16px;direction:rtl}.stp{position:absolute;width:88px;height:88px;border-radius:50%;background:#D91E2B;color:#fff;text-align:center;font:900 34px/1 A;padding-top:17px;direction:rtl}.stp small{display:block;font-size:15px;margin-top:5px}
.cp2{position:absolute;bottom:44px;left:0;right:0;text-align:center;direction:rtl}.cp2 span{display:inline-block;background:#161514;color:#fff;border-radius:10px;font:800 24px/1.4 A;padding:8px 18px}.cp2 b{background:#FF5A20;border-radius:6px;padding:0 8px}
.ls{position:absolute;left:62px;width:236px;direction:rtl;display:grid;gap:9px}.ls p{background:#fff;border-radius:12px;font:800 21px/1.4 A;padding:8px 14px;display:flex;gap:12px;align-items:center;color:#161514;box-shadow:0 4px 12px rgba(60,40,10,.14)}.ls u{text-decoration:none;width:28px;height:28px;border-radius:50%;background:#13A864;color:#fff;font:900 16px/28px 'DejaVu Sans';text-align:center}.ls .of u{background:#ddd}
.ck2{position:absolute;top:40px;left:0;right:0;text-align:center;color:#FFC21A;font:900 64px/1.2 A;direction:ltr}.gl{position:absolute;left:36px;right:36px;display:flex;background:rgba(14,14,20,.78);border:2px solid rgba(255,194,26,.7);border-radius:18px;direction:rtl;padding:10px 0}.gl div{flex:1;text-align:center;color:#fff;font:800 17px/1.4 A}.gl b{display:block;font:900 34px/1.25 A;color:#FFC21A}
.big{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4mm}.big div{background:#FFFDF8;border-radius:5mm;padding:3mm;text-align:center;font-weight:800}.big b{display:block;font:900 34pt/1.2 A;color:#FF5A20}.big i{font-style:normal;display:block;font-size:9.4pt;color:#5b5750}
.ckl{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm 5mm}.ckl div{background:#FFFDF8;border-radius:3mm;padding:2.4mm 4mm;display:flex;align-items:center;gap:3mm;font-size:10.4pt}.ckl u{width:4.6mm;height:4.6mm;border:.5mm solid #FF5A20;border-radius:1mm;flex:none}.ckl b{direction:ltr;color:#0d8f86;font-weight:800;min-width:20mm}
.vo{background:#FFFDF8;border-radius:5mm;padding:7mm 8mm;font:800 13.2pt/1.75 A;font-variant-ligatures:none;font-feature-settings:'liga' 0,'rlig' 0,'calt' 0,'dlig' 0,'ccmp' 1}.vo p{margin-bottom:2mm}.vo p:last-child{margin:0}pre{font-size:9.9pt;line-height:1.5}"""
N4=sum(s[2]==4 for s in C); ph4=N4*4; ph6=(len(C)-N4)*6
b=f"""<section style='gap:4mm'><header><h1>إعلان <b>لكل الأنشطة</b></h1><div class=tag>السعودية + الإمارات</div></header>
<div class=big><div><b>2</b>فيديو<i>كل واحد دقيقة و12 مشهد</i></div><div><b>{ph4+ph6}</b>صورة<i>في {len(C)} ملفات بس</i></div><div><b>2</b>نص صوتي<i>سعودي وإماراتي</i></div></div>
<div class=frs>{''.join(FR)}</div><div class=mut>نماذج للشكل من صور معانا، والأرقام اللي فيها مثال. أول اتنين للسعودية، والتانيين للإمارات.</div><div class=two>"""+''.join(f"<div class=card><div class=o>{f['c']}</div><h2>{f['t']}</h2><div>{f['idea']}</div><div><b class=o>الأنشطة:</b> {f['biz']}</div><div class=mut>{f['look']}</div></div>" for f in F)+"</div></section>"
b+=f"<section><header><h1>المطلوب منك: <b>{len(C)+2} ملفات</b></h1><div class=tag>قايمة التسليم</div></header><div class=box>مفيش فيديوهات من Flow المرة دي. الصور أنا اللي هحركها، والإنفوجراف هيتركب فوقها.</div><div class=ckl>"+''.join(f"<div><u></u><b>IMG-{i}</b><span>{'السعودية' if s[0]=='KSA' else 'الإمارات'}: {s[1]} ({s[2]} صور)</span></div>" for i,s in enumerate(C,1))+"<div><u></u><b>VOICE-KSA</b><span>الصوت السعودي</span></div><div><u></u><b>VOICE-UAE</b><span>الصوت الإماراتي</span></div></div><h2>طريقة الشغل</h2><ol><li>انسخ برومبت الصور كله، وكل برومبت في شات جديد.</li><li>لو طلع كلام أو لوجو أو خانات ناقصة أو إيد غريبة، خليه يعيد.</li><li>نزل الصورة بأعلى جودة، وسميها بالاسم اللي في القايمة.</li><li>سجل كل صوت مرة واحدة متصلة، من غير موسيقى.</li><li>ابعت الكل كملفات، مش كصور مضغوطة.</li></ol></section>"
for f in F: b+=f"<section><header><h1>الصوت: <b>{f['t']}</b></h1><div class=tag><bdi dir=ltr>VOICE-{f['id']}</bdi></div></header><div class=two><div class=card><div class=o>اللهجة</div>{f['dia']}</div><div class=card><div class=o>الصوت</div>{f['voice']}</div></div><div class=vo>"+''.join(f"<p>{e(s[0])}</p>" for s in f['sc'])+"</div><div class=box>من 50 لـ 57 ثانية، من غير موسيقى ولا صدى. النقطتين (..) سكتة قصيرة.</div></section>"
for f in F:
    for p in range(2):
        b+=f"<section style='gap:3.2mm'><header><h1>المشاهد: <b>{f['t']}</b></h1><div class=tag>{f['c']} · {p+1} من 2</div></header>"
        for i in range(p*6,p*6+6):
            s=f['sc'][i]; a,z=f['tm'][i]; b+=f"<div class=sr><div class=nn><b>{i+1}</b><i>{mm(a)} – {mm(z)}</i></div><div><div class=v>«{e(s[0])}»</div><div class=r><b>المشهد:</b> {e(s[2])}</div><div class=r><b>الإنفوجراف:</b> {e(s[3])}</div><div class=r><b>الملف:</b> <bdi dir=ltr>{e(s[4].replace('صور ','IMG-').replace(' و',' + IMG-'))}</bdi> &nbsp;·&nbsp; <b>الأداء:</b> {e(s[1])}</div></div></div>"
        b+="</section>"
for i,s in enumerate(C,1): b+=f"<section><header><h1>صور <bdi dir=ltr>IMG-{i}</bdi>: <b>{s[1]}</b></h1><div class=tag>{'السعودية' if s[0]=='KSA' else 'الإمارات'}</div></header><pre>{e(prompt(s))}</pre><h2>كل صورة هتتستخدم فين</h2><div class=g>"+''.join(f"<div><b>{j}</b><bdi>{e(x[1])}</bdi></div>" for j,x in enumerate(s[3],1))+"</div></section>"
os.chdir(D); open('info.html','w').write(f"<!doctype html><html lang=ar dir=rtl><meta charset=utf-8><title>إعلان لكل الأنشطة</title><style>{css2}</style>{b}</html>")
json.dump({f['id']:[s[0] for s in f['sc']] for f in F},open('voice.json','w'),ensure_ascii=False,indent=1)
