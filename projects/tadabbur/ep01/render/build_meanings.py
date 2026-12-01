# معاني الكلمات على الشاشة: كل كلمة من ayat.json بالترتيب، وكل معنى مقطع حرفي من tafsir.json.
# لو أي مقطع مش موجود بالحرف في المصدر، السكريبت بيقف.
import json,re,sys
ay=json.load(open('render/ayat.json',encoding='utf-8')); tf=json.load(open('render/tafsir.json',encoding='utf-8'))
HARAKAT=re.compile(r'[\u064B-\u0652\u0670]')
def cut(full,a,b):
    # بيقص من نص المصدر نفسه: من أول علامة البداية لآخر علامة النهاية (من غير ما يفرق التشكيل)
    idx=[i for i,c in enumerate(full) if not HARAKAT.match(c)]; bare=''.join(full[i] for i in idx)
    i=bare.find(a); j=bare.find(b,i); assert i>=0 and j>=0, f"علامة مش موجودة: {a} / {b}"
    end=idx[j+len(b)-1]+1
    while end<len(full) and HARAKAT.match(full[end]): end+=1
    return full[idx[i]:end]
def sir(a):  # نص السراج من غير الكلمة اللي بين ﴿﴾
    return re.sub(r'^﴿[^﴾]*﴾:\s*','',tf['siraaj-ghareeb'][a])
# (رقم الآية, رقم الكلمة في الآية, المصدر, المقطع أو None = النص كله)
PLAN=[("1",0,"siraaj-ghareeb",None),
      ("2",6,"siraaj-ghareeb",None),
      ("3",2,"muyassar",("الغيب الذي","إلى رسله")),
      ("4",9,"muyassar",("دار الحياة","والجزاء")),
      ("5",7,"muyassar",("الفائزون","هربوا"))]
out={}
for a,wi,src,span in PLAN:
    full=sir(a) if src=="siraaj-ghareeb" else tf[src][a]
    text=full if span is None else cut(full,*span)
    assert text in full, f"آية {a}: المقطع مش موجود بالحرف في {src}"
    out[a]={"wordIndex":wi,"word":ay[a].split(' ')[wi],"text":text,"source":src,
            "url":tf['files'][f"{src}/2/{a}"]['url'],"excerpt":span is not None and text!=full}
json.dump(out,open('render/meanings.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
# تحديث السكريبت من المصادر (مفيش كتابة يدوية)
p='EP01-SCRIPT.md'; s=open(p,encoding='utf-8').read()
name={"siraaj-ghareeb":"السراج","muyassar":"الميسر"}
ms=iter(out.values()); s=re.sub(r'\*\*معنى الكلمة على الشاشة:\*\*.*',lambda m:(lambda v:f"**معنى الكلمة على الشاشة:** {v['word']}: {v['text']} _(المصدر: {name[v['source']]}{'، مقطع حرفي محتاج موافقة المراجع' if v['excerpt'] else ''})_")(next(ms)),s)
mu=iter(tf['muyassar'][str(i)] for i in range(1,6)); s=re.sub(r'(\*\*التفسير الميسر \(مرجع للرسام والمراجِع\):\*\*) .*',lambda m:m.group(1)+' '+next(mu).replace('\\','\\\\'),s)
s=s.replace("- **نص الآيات:** بالرسم العثماني من Tanzil ومتنسخ أوتوماتيك. في المونتاج يتحط بداله نص وخط مجمع الملك فهد، ويتراجع على المصحف.","- **نص الآيات:** من حزمة خط حفص V3.0 الرسمية (مجمع الملك فهد)، ومتنسخ أوتوماتيك في `render/ayat.json`.")
s=s.replace("- **التفسير ومعاني الكلمات:** التفسير الميسر، ومعاني الكلمات من قاعدة بيانات مركز تفسير (tafsir.net).","- **التفسير ومعاني الكلمات:** التفسير الميسر والسراج، منسوخين أوتوماتيك من tafsir.app في `render/tafsir.json` و`render/meanings.json`. البصمات في `SOURCES.md`.")
nx=iter(ay[str(i)] for i in range(1,6)); s=re.sub(r'\*\*النص:\*\* .*',lambda m:'**النص:** '+next(nx),s)
open(p,'w',encoding='utf-8').write(s)
for a,v in out.items(): print(a,v['word'],'|',v['text'],'| excerpt' if v['excerpt'] else '')
