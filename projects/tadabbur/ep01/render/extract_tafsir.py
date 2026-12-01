# استخراج آلي للتفسير الميسر والسراج من صفحات tafsir.app المحفوظة. ممنوع أي تعديل يدوي على الناتج.
import re,html,json,hashlib,sys
raw=sys.argv[1]; out={"muyassar":{},"siraaj-ghareeb":{},"files":{}}
def text(h):
    t=html.unescape(re.sub(r'<[^>]+>','\n',re.sub(r'<script.*?</script>|<style.*?</style>','',h,flags=re.S)))
    return re.sub(r'\n\s*\n+','\n',t)
for book,pfx in [("muyassar","muyassar"),("siraaj-ghareeb","siraaj")]:
    for a in range(1,6):
        f=f"{raw}/{pfx}-2-{a}.html"; b=open(f,'rb').read(); t=text(b.decode('utf-8'))
        out["files"][f"{book}/2/{a}"]={"url":f"https://tafsir.app/{book}/2/{a}","sha256":hashlib.sha256(b).hexdigest()}
        j=t.find('{"ayah"')
        if j<0: out[book][str(a)]=None; continue
        seg=t[:j]; k=seg.rfind('* [التفسير]'); seg=seg[k+len('* [التفسير]'):] if k>=0 else seg[seg.rfind('جديد: تراث AI')+len('جديد: تراث AI'):]
        out[book][str(a)]=seg.strip()
json.dump(out,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
