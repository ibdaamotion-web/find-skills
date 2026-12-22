# Storyboard + voice script + collage prompts for the two one-minute infographic films -> one PDF
import html, json, re, os, subprocess
R=os.path.abspath(os.path.dirname(__file__)+'/..'); e=html.escape
O=lambda n:f'file://{R}/assets/obj/{n}.png'; S=lambda n:f'file://{R}/assets/scn/{n}.jpg'
# ---------- thumbnails: 270x480 stage ----------
def im(n,x,y,w,r=0,f=''): return f'<img src="{O(n)}" style="left:{x}px;top:{y}px;width:{w}px;transform:translate(-50%,-50%) rotate({r}deg);filter:{f or "none"}">'
def sv(s): return f'<svg viewBox="0 0 270 480">{s}</svg>'
def tx(s,x,y,z=30,c='#fff',a='middle'): return f'<text x="{x}" y="{y}" font-size="{z}" fill="{c}" text-anchor="{a}">{s}</text>'
def pill(s,x,y,w,bg='#fff',c='#161514',z=15): return f'<rect x="{x-w/2}" y="{y-15}" width="{w}" height="30" rx="15" fill="{bg}"/>'+tx(s,x,y+5.5,z,c)
def pawn(x,y,k=1,c='#FF5A20',d='#C93F0D'): return f'<g transform="translate({x},{y}) scale({k})"><path d="M-22 40Q-22 -2 0 -2Q22 -2 22 40Z" fill="{c}"/><path d="M4 -2Q22 0 22 40H10Q12 8 4 -2Z" fill="{d}"/><circle cy="-20" r="19" fill="{c}"/><circle cx="-7" cy="-27" r="5" fill="#fff" opacity=".6"/></g>'
def train(x,y,k=1): return f'<g transform="translate({x},{y}) scale({k})"><rect x="-120" y="-38" width="240" height="70" rx="26" fill="#FFFDF8"/><rect x="-120" y="2" width="240" height="13" fill="#FF5A20"/>'+''.join(f'<rect x="{q}" y="-26" width="40" height="24" rx="7" fill="#0FB3A7"/>' for q in(-104,-56,-8,40))+'<path d="M88 -26H100Q118 -20 118 -2H88Z" fill="#161514"/><circle cx="-80" cy="34" r="9" fill="#161514"/><circle cx="80" cy="34" r="9" fill="#161514"/></g>'
def line(d,c='#FFE14A',w=16): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def st(x,y,c='#FF5A20'): return f'<circle cx="{x}" cy="{y}" r="17" fill="#fff" stroke="{c}" stroke-width="8"/>'
ice='<path d="M100 205L135 150L160 178L184 205Z" fill="#fff"/><path d="M135 150L146 205H184L160 178Z" fill="#DDF3F6"/>'
iceb='<path d="M62 205H212L236 270L196 372L140 440L84 380L40 280Z" fill="#8FEAE3"/><path d="M140 205H212L236 270L196 372L140 440Z" fill="#4FCFC5"/>'
def T(bg,title,body,c='#fff',hot='#FFE14A'):
    t=''.join(f'<p>{re.sub(r"[*](.+?)[*]",rf"<b style=color:{hot}>\1</b>",l)}</p>' for l in title); b=f'url({S(bg[1:])}) center/cover' if bg[0]=='@' else f'radial-gradient(circle at 50% 58%,{bg.split()[0]},{bg.split()[1]} 85%)'
    return f'<div class=th><div class=stage style="background:{b};color:{c}"><div class=cap>{t}</div>{body}</div></div>'
OR,TE,YE,RE,PI,VI,BL,NI,CR='#FF8A3C #FF5A20','#3FE3D4 #0FB3A7','#FFD94A #FFB400','#FF5B4F #D91E2B','#FF7DB4 #F0337F','#9B6BFF #6430DC','#58B4FF #1F6FEB','#3B2A66 #1A1233','#FFFDF6 #F1E8D6'
RED='#C6300B'
def grid(n):
    s=''
    for i in range(100): s+=pawn(33+(i%10)*22.6,186+(i//10)*26,.36,*(('#FFE14A','#E0B400') if i<n else ('#7d55e0','#6a42d0')))
    return sv(s)
F=[dict(id='INFO-KSA',c='السعودية',t='جبل الجليد',idea='الناس شايفة من منتجك الاسم والسعر بس. الإنفوجراف بيرفع الباقي كله من تحت الموية قدام عيونهم.',
 dia='سعودي أبيض (نجدي خفيف)',voice='راجل شاب، واثق وفيه تشويق',src=['99.6% استخدام الإنترنت، من عمر 15 لـ 74 – الهيئة العامة للإحصاء 2026','13 جزء من الألف من الثانية – دراسة MIT عن سرعة تمييز الصور، 2014','63% يفضلوا يعرفوا المنتج من فيديو قصير – استبيان Wyzowl 2026 (266 مشارك)'],
 sc=[
 ('تسعة وتسعين فاصلة ستة بالمية!','أعلى طاقة، خبطة من أول كلمة','رقم 3D عملاق بيعدّ من صفر لحد 99.6 في ثانية ونص، والشاشة كلها بتتملى ورا الرقم زي خزان لحد ما يفيض ويرش على الكاميرا.','99.6%',[],T(OR,['*99.6%*'],sv('<path d="M0 200Q70 175 135 200T270 200V480H0Z" fill="#13C2B5"/><path d="M0 222Q70 200 135 222T270 222V480H0Z" fill="#0FB3A7"/>'+tx('99.6',135,345,104)+''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#13C2B5"/>' for x,y,r in((60,165,9),(98,150,6),(190,158,8),(220,138,5)))))),
 ('هذي نسبة اللي يستخدمون الإنترنت في السعودية.. يعني عميلك هنا.','يهدى ويشرح، ثقة','الموية تتحول لبحر من نقط منوّرة، كل نقطة شخص. الكاميرا ترجع لورا، وواحد بس يتلوّن أصفر ويلوّح: «عميلك».','عميلك *هنا*',['ك2'],T(NI,['عميلك *هنا*'],sv(''.join(pawn(35+(i%6)*40,200+(i//6)*48,.6,'#13C2B5','#0b857c') for i in range(36) if i!=20)+'<circle cx="115" cy="345" r="42" fill="#FFE14A" opacity=".35"/>'+pawn(115,345,1.15,'#FFE14A','#E0B400')))),
 ('بس السؤال: هو شاف وش عندك؟','سؤال فيه تحدي، سكتة بعده','عين عملاقة تلف وتدوّر، ومنتجك صغير ورمادي في الركن. العين تعدّي من فوقه وما تشوفوش.','شاف *وش عندك؟*',[],T(PI,['شاف *وش عندك؟*'],im('eye',135,280,205)+im('hp',228,440,58,0,'grayscale(1) brightness(.8)'))),
 ('منتجك مثل جبل الجليد. الناس تشوف فوق: اسم.. وسعر.','حكّاء، ببطء','جبل جليد يطلع وسط بحر تركواز. على القمة لوحتين صغيرين بس: «اسم» و«سعر»، وتحت خط الموية كل حاجة ضلمة.','منتجك مثل *جبل الجليد*',['ك1','ك3'],T('#BDEBFF #6CC7F2',['منتجك مثل','*جبل الجليد*'],sv('<rect y="205" width="270" height="275" fill="#0b5f7d"/>'+ice+'<g opacity=".28">'+iceb+'</g>'+pill('اسم',70,165,62,'#FF5A20','#fff')+pill('سعر',216,165,62,'#FFE14A')),'#161514',RED)),
 ('وتحت الموية.. الجودة، والمكوّنات، والضمان، والفرق بينك وبين غيرك.','عدّ بإيقاع، سكتة صغيرة بين كل كلمة','الكاميرا تغطس تحت الموية. مع كل كلمة لمبة تنوّر على جزء من الجبل: ميدالية الجودة، مرطبان المكوّنات، درع الضمان، ميزان الفرق.','الجودة · المكوّنات · الضمان · *الفرق*',['ك1'],T('#1691B5 #07394f',['وتحت *الموية...*'],sv(iceb.replace('205','170')+pill('الجودة',92,250,88,'#FFE14A')+pill('المكوّنات',182,296,96,'#FF5A20','#fff')+pill('الضمان',98,342,88,'#fff')+pill('الفرق',160,388,78,'#F0337F','#fff')))),
 ('هنا يجي دور الإنفوجراف المتحرك.. يرفع كل هذا قدّام عيونهم!','كشف الحل، الطاقة تعلى','انفجار موية والجبل كله يطير لفوق ويلمع في الشمس، والأربع معلومات تتحول لأعمدة ودوائر ملوّنة بتلف حواليه.','نرفعه *قدّام عيونهم!*',['ك1'],T(YE,['نرفعه *قدّامهم!*'],sv('<g transform="translate(28,60) scale(.79)">'+ice+iceb+'</g>'+''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff"/>' for x,y,r in((40,440,24),(90,455,30),(150,450,34),(210,455,28),(248,436,18))))+im('bars',55,250,86)+im('donut',222,290,78),'#161514',RED)),
 ('المخ يلقط الصورة في ثلاثة عشر جزء من الألف من الثانية. أسرع من رمشة عين!','سريع ومبهور','سباق: صاروخ الصورة ضد صفحة الكلام. ساعة إيقاف تقف عند 0.013، والصاروخ يخترق خط النهاية والصفحة لسه في أول الطريق.','0.013 *ثانية*',['ك2'],T(BL,['*0.013* ثانية'],sv(line('M40 430L230 205','rgba(255,255,255,.35)',46)+line('M20 340L130 210','rgba(255,255,255,.2)',46))+im('rocket',190,235,88,42)+im('page',72,420,82,-12))),
 ('وثلاثة وستين بالمية من الناس يفضّلون يعرفون منتجك من فيديو قصير.','واضح ومقنع','ميت مجسم صغير واقفين صفوف. موجة لون تعدّي عليهم و63 منهم يقفزوا ويتلوّنوا أصفر، وفوقهم الرقم بيعدّ.','*63%* يفضّلون الفيديو',['ك2'],T(VI,['*63%*','يفضّلون الفيديو'],grid(63))),
 ('حنّا إبداع بيتحرك. نجمع معلوماتك، نبسّطها، نرسمها، ونحرّكها.','فخر، وعدّ ثابت','خط إنتاج واحد: ورق مبعثر يدخل القمع، يطلع أيقونة، الفرشة تلوّنها، والترس يشغّلها فتنط وتتحرك.','نجمع · نبسّط · نرسم · *نحرّك*',['ك2'],T(TE,['نبسّط، نرسم','*ونحرّك!*'],sv(line('M60 215H210V320H60V415H210','#fff',14))+im('page',62,215,66,-10)+im('bulb',208,268,62)+im('pencil',64,345,78)+im('play',205,415,86,8))),
 ('مطعم، عيادة، متجر، ولا شركة.. كل نشاط عنده أرقام تستاهل تنشاف.','سريع ومبتسم','أربع لقطات على الكلمة، وكل بطل طالع منه رسم بياني من نفس شكله: بيتزا مقسومة نسب، نبض قلب، أعمدة علب منتجات، وبرج بيطول.','كل نشاط *له أرقام*',['ك3'],T(RE,['كل نشاط','*له أرقام*'],im('pizza',78,235,124)+im('heartsteth',200,240,118)+im('cart',76,380,124)+im('tower',202,375,70))),
 ('أرسل لنا واتساب الحين.. وخلّ أرقامك تتكلم!','دعوة مباشرة وحماس','فقاعة واتساب تنزل، موبايل يكتب «أبغى إنفوجراف»، والأعمدة تطلع من الشاشة ومعاها رقم الموبايل كبير.','واتساب *+20 113 080 8848*',[],T('#4BE08A #14A85B',['أرسل لنا','*واتساب الحين*'],im('wa',135,275,150)+sv(pill('+20 113 080 8848',135,415,226,'#fff','#0c7a40',21)))),
 ('إبداع بيتحرك.. من الفكرة للحركة.','هادي وواثق، ختام','اللوجو يتجمع من قطع الإنفوجراف، والاسم والرقم ثابتين آخر ثانيتين.','إبداع بيتحرك',[],'LOGO')]),
 dict(id='INFO-UAE',c='الإمارات',t='خط عميلك',idea='رحلة العميل مرسومة كخريطة مترو. خط واحد ما بيتقطعش من أول ثانية للآخر، وكل محطة إنفوجراف مختلف.',
 dia='إماراتي أبيض وواضح',voice='راجل، حيوي وودود، زي مذيع رحلة',src=['11.5 مليون مستخدم إنترنت في الإمارات، يعني 99% من السكان – تقرير DataReportal 2027'],
 sc=[
 ('انتبه! عميلك الحينه طالع من المحطة.','نداء محطة، مفاجئ وواضح','باب المترو يفتح على الكاميرا، والقطر ينطلق وسحبة ضوء صفرا وراه. الضوء ده هو الخط اللي هنمشي عليه الفيديو كله.','*انتبه!*',['ك4','ك6'],T(NI,['*انتبه!*'],sv(line('M-20 330H290')+''.join(f'<rect x="{x}" y="{y}" width="{w}" height="5" rx="2" fill="#fff" opacity=".5"/>' for x,y,w in((10,215,90),(150,196,80),(30,395,120),(180,420,70)))+train(120,292,.98)))),
 ('في الإمارات، أحد عشر مليون ونص شخص على الإنترنت.. وواحد منهم يدوّر على اللي عندك.','يشرح بثقة','الخط يتفرع لشبكة منوّرة، والعداد يجري لـ 11.5 مليون. شخص برتقالي واحد يلمع على الخط، وفوق راسه علامة بحث.','*11.5* مليون',['ك5','ك6'],T(BL,['*11.5* مليون'],sv(line('M20 200L100 280V440','rgba(255,255,255,.45)',9)+line('M250 190L170 290V450','rgba(255,255,255,.45)',9)+line('M10 340H260','rgba(255,255,255,.45)',9)+''.join(pawn(x,y,.5,'#fff','#cfe3ff') for x,y in((38,215),(100,440),(238,205),(170,440),(30,336),(240,336),(75,258)))+'<circle cx="135" cy="325" r="54" fill="#FFE14A" opacity=".4"/>'+pawn(135,325,1.5)))),
 ('بس الطريق لين بابك.. فيه أربع محطات.','تشويق، سكتة قبل «أربع»','الكاميرا تطلع لفوق وتكشف الخريطة كاملة: أربع محطات على خط واحد، وفي الآخر محلك منوّر.','*4* محطات',['ك4'],T(CR,['*4* محطات'],sv(line('M60 445V380H210V310H60V240H210V205','#13C2B5')+''.join(st(x,y) for x,y in((60,412),(210,345),(60,275),(210,240))))+im('shopS',205,178,76),'#161514','#FF5A20')),
 ('المحطة الأولى: يشوفك. عندك ثواني بس، قبل لا يكمل دربه.','سريع وفيه استعجال','المحطة تنوّر والعين تفتح. حلقة عداد حواليها بتخلص، والقطر على وشك يمشي، فمغناطيس يشد العين ناحية إعلانك.','1 *يشوفك*',['ك5'],T(PI,['1 *يشوفك*'],sv('<circle cx="135" cy="305" r="112" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="18"/><path d="M135 193A112 112 0 1 1 31 263" fill="none" stroke="#FFE14A" stroke-width="18" stroke-linecap="round"/>')+im('eye',135,305,168))),
 ('المحطة الثانية: يفهمك. بدل صفحة كلام.. رسمة وحدة تتحرك، وتوصل الفكرة.','يهدى ويبسّط','صفحة كلام ضخمة سادّة الخط. تتكرمش وتبقى أيقونة واحدة، والسماعة تتفكك طبقات وكل جزء عليه خط شرح.','2 *يفهمك*',[],T(TE,['2 *يفهمك*'],im('hpx0',135,215,86)+im('hpx1',50,320,44)+im('hpx4',108,320,40)+im('hpx5',164,320,40)+im('hpx8',222,320,44)+sv('<path d="M50 352V395M135 352V425M222 352V395" stroke="#fff" stroke-width="4"/>'+pill('مواد',52,408,66)+pill('صوت',135,438,66,'#FFE14A')+pill('راحة',220,408,66)))),
 ('المحطة الثالثة: يقارن. أرقامك جدام عينه، والفرق واضح.','واثق، ضغط على «الفرق»','ميزان ضخم على الرصيف. كفة رمادية تطلع لفوق وكفتك الملوّنة تنزل، والأعمدة بتاعتك تطول لحد ما تخبط سقف المحطة.','3 *يقارن*',['ك1'],T(YE,['3 *يقارن*'],sv('<rect x="126" y="215" width="18" height="215" rx="9" fill="#161514"/><rect x="85" y="420" width="100" height="22" rx="11" fill="#161514"/><path d="M45 205L225 262" stroke="#161514" stroke-width="13" stroke-linecap="round"/><path d="M48 208V275M222 262V335" stroke="#161514" stroke-width="4"/>')+im('hp',50,300,76,0,'grayscale(1)')+im('hp',214,365,102),'#161514',RED)),
 ('المحطة الرابعة: يطلب. ضغطة وحدة.. وطلبه يوصلك.','فرحة، الإيقاع يعلى','إيد تضغط زرار أكبر منها. من الضغطة تطلع موجة، والسلة تتملى علب، وسكوتر التوصيل ينطلق على الخط.','4 *يطلب!*',['ك5'],T(OR,['4 *يطلب!*'],im('cart',118,265,170)+im('hand',205,395,98,-15)+sv(pill('اطلب',112,400,116,'#fff','#FF5A20',21)))),
 ('وإذا ضاع في أي محطة.. راح لغيرك، وإنت ما تدري.','يوطّي صوته، جدية','النور يقطع والخط ينكسر من النص. العميل يقف محتار على الحافة، والقطر يحوّل على سكة رمادي بعيد.','ضاع؟ *راح لغيرك*',['ك4'],T(NI,['ضاع؟','*راح لغيرك*'],sv(line('M-10 330H88','#FFE14A')+line('M190 365L290 400','#7a7488')+'<path d="M92 305L106 328L94 345L112 362" fill="none" stroke="#FF5B4F" stroke-width="7"/>'+pawn(62,282,1.05)+tx('؟',62,226,44,'#FFE14A')))),
 ('نحن إبداع بيتحرك، نرسم له الطريق كامل.. من أول نظرة، لين آخر خطوة.','فخر، بنبرة طالعة','سهم اللوجو البرتقالي يدخل زي قطر سريع ويلحم الخط المكسور، والمحطات الأربعة تنوّر ورا بعض.','نرسم له *الطريق كامل*',['ك4'],T(CR,['نرسم له','*الطريق كامل*'],sv(line('M30 420H130V330H215V230','#13C2B5')+st(30,420)+st(130,375)+st(215,330)+'<path d="M215 170L252 236H178Z" fill="#FF5A20"/>'),'#161514','#FF5A20')),
 ('مطعم، عيادة، متجر، ولا عقار.. كل نشاط وله خط.','سريع ومبتسم','أربع خطوط بأربع ألوان تجري جنب بعض، وكل خط يوصل لبطله مع الكلمة: طبق، قلب، سلة، فيلا.','كل نشاط *وله خط*',['ك6'],T(VI,['كل نشاط','*وله خط*'],sv(line('M35 480V390','#FF5A20')+line('M100 480V270','#13C2B5')+line('M168 480V390','#FFE14A')+line('M235 480V270','#FF7DB4'))+im('plate',62,358,104)+im('heartsteth',88,235,104)+im('bags',182,360,100)+im('villa',205,240,118))),
 ('طرش لنا واتساب الحينه.. وخل عميلك يوصل!','دعوة مباشرة وحماس','القطر يدخل المحطة الأخيرة وبابها شاشة واتساب. تطلع رسالة «أبا إنفوجراف» والرقم يبان كبير على لوحة المحطة.','واتساب *+20 113 080 8848*',['ك4'],T('#4BE08A #14A85B',['طرش لنا','*واتساب الحينه*'],im('wa',135,265,140)+sv(pill('+20 113 080 8848',135,400,226,'#fff','#0c7a40',21)+line('M-10 450H280')))),
 ('إبداع بيتحرك.. من الفكرة للحركة.','هادي وواثق، ختام','الخط الأصفر يلف ويرسم اللوجو، والاسم والرقم ثابتين آخر ثانيتين.','إبداع بيتحرك',[],'LOGO')])]
logo=open(R+'/../../.claude/skills/ibdaa-motion-brand/assets/logo-mark.svg').read(); logo=logo[logo.index('<svg'):]
LG=f'<div class=th><div class=stage style="background:#F4F1EA;color:#161514"><div class=lgm>{logo}</div><div class=lgt>إبداع <b>بيتحرك</b></div><div class=lgp>+20 113 080 8848</div></div></div>'
# timing: letters per second measured on the six recorded voices
old=json.load(open(R+'/voice/timing.json')); L=lambda s:len(re.sub(r'[^\u0621-\u064A]','',s))
rate=sum(L(w[0]) for v in old.values() for l in v for w in l['words'])/sum(v[-1]['words'][-1][2]-.2 for v in old.values())
for f in F:
    n=[L(s[0])+3.5*len(re.findall(r'\.\.|[،:؟!]',s[0])) for s in f['sc']]; nat=sum(L(s[0]) for s in f['sc'])/rate; k=57.6/sum(n); t=.2; f['tm']=[]
    for i,q in enumerate(n): a=t; t+=q*k; f['tm'].append((a if i else 0,t if i<len(n)-1 else 60))
    print(f['id'],'letters',sum(L(s[0]) for s in f['sc']),'natural seconds at recorded pace',round(nat,1),'words',sum(len(s[0].split()) for s in f['sc']))
mm=lambda s:f'{int(round(s))//60}:{int(round(s))%60:02d}'
# ---------- collages ----------
HEAD="Create ONE single image: a sheet of exactly 6 separate pictures.\n\nLAYOUT: portrait 2:3 canvas, highest resolution available. Strict grid of 2 columns x 3 rows, six equal square cells, straight pure white gutters. Nothing crosses a gutter. No frames, no captions.\n\n"
CUT=HEAD+"LOOK: ultra-premium glossy 3D product render, hyper-detailed, rich saturated colours, soft studio light from the upper left, crisp highlights. ONE single object per cell, whole, centred, filling about 75% of the cell, nothing cropped. Every cell has the SAME completely flat plain light cream background (#F4F1EA): no gradient, no floor, no shadow, no reflection, no particles, no smoke, no extra props, because each object will be cut out and animated.\n\n"
SCN=HEAD+"LOOK: high-end advertising photography, vivid saturated colour, each cell dominated by ONE bold colour, dramatic light, one clear subject in the centre, clean uncluttered composition, the picture fills its whole cell edge to edge.\n\n"
END="\n\nSTRICT RULES: no text, letters, numbers, logos, brand names or watermarks anywhere, including on products, screens, vehicles and signs. No real people and no faces. No flags, no religious symbols, no alcohol, no pork, no real landmarks."
C=[('جبل المعلومات','السعودية (والميزان للإمارات)',CUT,[
 ('A complete iceberg shown whole: a small white peak on top and a huge turquoise crystal mass below it, no water, no waterline','جبل الجليد، المشهد 4 و5 و6'),
 ('A big round gold medal with an orange ribbon, completely blank','الجودة'),
 ('A clear glass jar filled with orange slices, green leaves and almonds, orange lid, blank','المكوّنات'),
 ('A thick glossy turquoise shield with a white check mark','الضمان'),
 ('A balance scale with orange pans and a turquoise stand, one pan clearly lower than the other, both pans empty','الفرق، ومحطة «يقارن»'),
 ('A glossy pink 3D human brain, stylised and friendly, three-quarter view','المخ يلقط الصورة')]),
 ('خط الإنتاج','السعودية',CUT,[
 ('A stopwatch with an orange body and a turquoise dial, dial without numerals, one single hand','0.013 ثانية'),
 ('A loose messy pile of blank white and coloured paper sheets, seen as one compact heap','نجمع'),
 ('A big glossy turquoise funnel, side view, empty','نبسّط'),
 ('A chunky paint brush with an orange handle, the bristles loaded with thick turquoise paint, diagonal','نرسم'),
 ('Two interlocking glossy gears, one orange and one yellow','نحرّك'),
 ('A simple toy figure like a game pawn: smooth round head with no face, rounded body, glossy bright yellow, standing, front view','الناس والـ 63%')]),
 ('عالم الموية والأرقام','السعودية',SCN,[
 ('Turquoise: a split view, half above and half under water, of a giant iceberg, huge mass glowing below the surface','المشهد 4 خلفية كاملة'),
 ('Deep blue: looking up from deep under water, strong sun rays breaking through the surface','الغطس تحت الموية'),
 ('Golden: a tall splash crown of water exploding upward against a yellow sky, frozen in time','لحظة الطلوع'),
 ('Orange: neat rows of blank product boxes stacked like a rising bar chart in a bright studio','المتجر'),
 ('Fire red: a round pizza cut into slices of clearly different sizes like a pie chart, seen from above','المطعم'),
 ('Violet: a glowing glass office tower of an invented design at night, floors lit up like a level meter','الشركة')]),
 ('محطة العميل','الإمارات',CUT,[
 ('A futuristic metro train of an invented design, white with an orange stripe and turquoise windows, exact side view, one single car, whole','القطر'),
 ('The same metro train, front three-quarter view, driving toward the camera','الهوك'),
 ('A small modern metro station with a curved white roof and an orange platform, blank sign, front view','المحطات الأربعة'),
 ('A tall station signpost with four blank coloured arrow panels pointing in different directions','الطريق'),
 ('A big glossy orange map pin with a white circle in the middle','محلك، آخر الخط'),
 ('A pair of open sliding metro doors, white and orange frame, plain empty opening between them, front view','الباب اللي بيفتح')]),
 ('رحلة العميل','الإمارات',CUT,[
 ('A simple toy figure like a game pawn: smooth round head with no face, rounded body, glossy bright orange, standing, front view','العميل'),
 ('The same toy figure leaning forward as if running fast, side view, no face','العميل بيجري'),
 ('A big glossy red and turquoise horseshoe magnet','يشوفك'),
 ('A giant glossy round orange push button on a white base, blank, three-quarter view','يطلب'),
 ('An orange delivery scooter with a blank turquoise box on the back, side view, no rider','يوصلك'),
 ('A large magnifying glass with a turquoise handle, empty clear lens','يدوّر على اللي عندك')]),
 ('عالم المترو','الإمارات',SCN,[
 ('Violet and orange: a curved metro tunnel seen from the front of a moving train, long light streaks, perfect perspective','الانطلاق'),
 ('White and turquoise: an empty futuristic metro station interior with a curved ceiling and glowing platform edge','المحطات'),
 ('Deep blue: a night city of an invented design seen straight from above, connected by glowing coloured lines like a network','11.5 مليون'),
 ('Sunset orange: an elevated train track curving toward invented glass towers','الطريق كامل'),
 ('Teal: a spotless modern clinic reception with soft ring lights','العيادة'),
 ('Blue: a luxury living room with a huge window over a calm sea at dusk','العقار')])]
prompt=lambda s:s[2]+"THE 6 CELLS (left to right, top to bottom):\n"+'\n'.join(f"{i+1}. {a}." for i,(a,_) in enumerate(s[3]))+END
A=''.join(f"@font-face{{font-family:A;font-weight:{w};src:url(file://{R}/assets/Alexandria-{w}.ttf)}}" for w in(600,800,900))
css=A+"""@page{size:A4;margin:0}*{box-sizing:border-box;margin:0}body{font:600 11pt/1.6 A;color:#161514;background:#F4F1EA;-webkit-print-color-adjust:exact}
section{width:210mm;height:296.8mm;padding:12mm 13mm;page-break-after:always;overflow:hidden;display:flex;flex-direction:column;gap:5mm}section:last-child{page-break-after:auto}
header{display:flex;align-items:center;justify-content:space-between;gap:6mm}h1{font:900 21pt/1.35 A}h1 b,.o{color:#FF5A20}h2{font:900 14pt/1.4 A}.tag{background:#161514;color:#fff;border-radius:99px;padding:1.6mm 6mm;font-weight:800;font-size:10.5pt;white-space:nowrap}.mut{color:#5b5750}
.row{display:grid;grid-template-columns:31mm 1fr;gap:6mm;background:#FFFDF8;border-radius:5mm;padding:2.5mm;height:60mm;align-items:center}.row>div:last-child{padding-left:4mm;display:flex;flex-direction:column;gap:2.4mm}
.th{width:30.94mm;height:55mm;border-radius:3.5mm;overflow:hidden;direction:ltr}.stage{position:relative;width:270px;height:480px;transform-origin:0 0;transform:scale(.4331);overflow:hidden}.stage img{position:absolute}.stage svg{position:absolute;inset:0;width:100%;height:100%;font:900 30px A}.cap{position:absolute;top:34px;left:0;right:0;text-align:center;direction:rtl;font:900 27px/1.42 A;z-index:3}
.lgm svg{position:static;width:150px;height:96px}.lgm{position:absolute;top:135px;left:60px}.lgt{position:absolute;top:255px;left:0;right:0;text-align:center;font:900 37px/1.4 A;direction:rtl}.lgt b{color:#FF5A20}.lgp{position:absolute;top:330px;left:25px;right:25px;background:#FF5A20;color:#fff;border-radius:40px;text-align:center;font:800 21px/46px A}
.k{display:flex;align-items:center;gap:3mm}.no{background:#FF5A20;color:#fff;font-weight:900;border-radius:2.4mm;min-width:8mm;height:8mm;display:grid;place-items:center;font-size:12pt}.tm{direction:ltr;color:#0d8f86;font-weight:800;font-size:10.5pt}.v{font-weight:800;font-size:12.6pt;line-height:1.6}.m{font-size:10.4pt;line-height:1.65;color:#3f3b35}.x{font-size:9.6pt;color:#5b5750}.x b{color:#C93F0D;font-weight:800}
table{width:100%;border-collapse:separate;border-spacing:0 1.4mm}td{background:#FFFDF8;padding:1.7mm 4mm;vertical-align:middle}td:first-child{border-radius:0 3mm 3mm 0;font-weight:900;color:#FF5A20;width:11mm;text-align:center}td:last-child{border-radius:3mm 0 0 3mm}td.s{font-weight:800;font-size:11.8pt;line-height:1.5}td.d{width:50mm;font-size:9.6pt;color:#5b5750;line-height:1.5}td.t{width:25mm;direction:ltr;text-align:center;color:#0d8f86;font-weight:800;font-size:9.8pt;white-space:nowrap}
.meta{display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm}.meta div{background:#FFFDF8;border-right:1.4mm solid #13C2B5;border-radius:3mm;padding:2.4mm 4mm;font-size:10.4pt}.meta b{display:block;font-weight:800;font-size:9pt;color:#7a756b}.box{background:#EDE6D6;border-radius:4mm;padding:4mm 6mm;font-size:10.2pt;line-height:1.75}
pre{direction:ltr;text-align:left;white-space:pre-wrap;background:#FFFDF8;border-radius:4mm;padding:6mm;font:10.6pt/1.52 'DejaVu Sans',Arial,sans-serif}.g{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm}.g div{background:#EDE6D6;border-radius:3mm;padding:2.8mm 4mm;font-size:10.8pt}.g b{color:#C93F0D;margin-left:3mm}.n{background:#FF5A20;color:#fff;font:900 22pt A;border-radius:5mm;min-width:24mm;height:18mm;display:grid;place-items:center}ol{padding-right:6mm;line-height:2.05;font-size:11.5pt}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:5mm}.card{background:#FFFDF8;border-radius:5mm;padding:6mm;display:flex;flex-direction:column;gap:3mm}.strip{display:flex;gap:2.2mm;justify-content:center}.strip .th{width:23.2mm;height:41.27mm;border-radius:2.6mm}.strip .stage{transform:scale(.3249)}"""
th=lambda s:LG if s[5]=='LOGO' else s[5]
star=lambda s:re.sub(r'\*(.+?)\*',r'\1',s); bd=lambda s:'<bdi>'+e(star(s)).replace('+20 113 080 8848','<bdi dir=ltr>+20 113 080 8848</bdi>')+'</bdi>'
b=f"""<section><header><h1>إنفوجراف <b>السعودية والإمارات</b></h1><div class=tag>إبداع بيتحرك</div></header><div class=mut>فيديوهين، كل واحد دقيقة، طولي 9:16، مؤثرات صوتية بس ومن غير موسيقى.</div>
<div class=two>"""+''.join(f"<div class=card><div class=o>{f['c']}</div><h2>{f['t']}</h2><div>{f['idea']}</div><div class=strip>{''.join(th(f['sc'][i]) for i in ((3,5,7) if f['c']=='السعودية' else (0,2,6)))}</div></div>" for f in F)+"""</div>
<h2>المطلوب منك</h2><ol><li>اقرا المشاهد، ولو في مشهد مش عاجبك قول رقمه.</li><li>سجّل الصوتين من صفحة «نص الصوت»، كل فيديو ملف واحد.</li><li>اعمل الكولاجات الستة، كل برومبت في شات جديد، ونزّلها بأعلى جودة.</li><li>ابعت الصوتين والكولاجات مرة واحدة، وأنا أركّب وأحرّك.</li></ol>
<div class=box><b class=o>مصادر الأرقام</b> (هتظهر بخط صغير وقت الرقم)<br>"""+'<br>'.join(f"{f['c']}: <bdi>{e(x)}</bdi>" for f in F for x in f['src'])+"</div></section>"
for f in F:
    for p in range(3):
        b+=f"<section style='gap:4mm'><header><h1>المشاهد: <b>{f['t']}</b></h1><div class=tag>{f['c']} · {p+1} من 3</div></header>"
        for i in range(p*4,p*4+4):
            s=f['sc'][i]; a,z=f['tm'][i]; b+=f"<div class=row>{th(s)}<div><div class=k><span class=no>{i+1}</span><span class=tm>{mm(a)} – {mm(z)}</span></div><div class=v>«{e(s[0])}»</div><div class=m>{e(s[2])}</div><div class=x><b>على الشاشة:</b> {bd(s[3])}{' &nbsp;·&nbsp; <b>كولاج:</b> '+' و'.join(q[1:] for q in s[4]) if s[4] else ''}</div></div></div>"
        b+="</section>"
for f in F:
    b+=f"<section><header><h1>نص الصوت: <b>{f['t']}</b></h1><div class=tag>{f['c']}</div></header><div class=meta><div><b>اللهجة</b>{f['dia']}</div><div><b>الصوت</b>{f['voice']}</div><div><b>المدة</b>من 55 لـ 58 ثانية</div></div><table>"+''.join(f"<tr><td>{i}<td class=t>{mm(a)} – {mm(z)}<td class=s>{e(s[0])}<td class=d>{e(s[1])}" for i,(s,(a,z)) in enumerate(zip(f['sc'],f['tm']),1))+"</table><div class=box>النص كله تسجيل واحد متصل، من غير موسيقى ولا صدى. النقطتين (..) سكتة قصيرة. الأرقام مكتوبة حروف عشان تتقري صح، سيبها زي ما هي. لو طلع أطول من 58 ثانية، زوّد السرعة سنة بسيطة بدل ما تحذف كلام.</div></section>"
for i,s in enumerate(C,1): b+=f"<section><header style='justify-content:flex-start'><div class=n>ك{i}</div><div><h1>كولاج {i}: <b>{s[0]}</b></h1><div class=mut>{s[1]}</div></div></header><pre>{e(prompt(s))}</pre><h2>كل صورة هتتستخدم فين</h2><div class=g>"+''.join(f"<div><b>{j}</b><bdi>{e(x[1])}</bdi></div>" for j,x in enumerate(s[3],1))+"</div></section>"
os.chdir(os.path.dirname(os.path.abspath(__file__)))
open('info.html','w').write(f"<!doctype html><html lang=ar dir=rtl><meta charset=utf-8><title>فيديوهات الإنفوجراف</title><style>{css}</style>{b}</html>")
open('نص-الصوت-للنسخ.txt','w').write('\n\n\n'.join(f"===== {f['c']} | {f['t']} =====\n\n"+'\n\n'.join(s[0] for s in f['sc']) for f in F))
open('برومبتات-الكولاج.txt','w').write('\n\n\n'.join(f"##### كولاج {i} – {s[0]} #####\n\n{prompt(s)}" for i,s in enumerate(C,1)))
