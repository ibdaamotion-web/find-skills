"""Style frames + covers for Imtiaz Lab awareness series. Renders HTML -> PNG with Playwright."""
import json, sys, pathlib
from icons import ICONS, N, R, W

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = pathlib.Path("/tmp/claude-0/-home-user-find-skills/8c293b01-c149-5814-b13c-7fc7e8778b32/scratchpad/fonts/node_modules/@fontsource")
LOGO = (ROOT / "logo.jpg").as_uri()

CSS = f"""
@font-face{{font-family:Cairo;font-weight:900;src:url({(FONTS/'cairo/files/cairo-arabic-900-normal.woff2').as_uri()})}}
@font-face{{font-family:Cairo;font-weight:800;src:url({(FONTS/'cairo/files/cairo-arabic-800-normal.woff2').as_uri()})}}
@font-face{{font-family:Cairo;font-weight:700;src:url({(FONTS/'cairo/files/cairo-arabic-700-normal.woff2').as_uri()})}}
@font-face{{font-family:Cairo;font-weight:600;src:url({(FONTS/'cairo/files/cairo-arabic-600-normal.woff2').as_uri()})}}
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:1920px;overflow:hidden}}
body{{font-family:Cairo,sans-serif;direction:rtl;color:{W}}}
.f{{position:relative;width:1080px;height:1920px;display:flex;flex-direction:column;align-items:center;padding:70px 80px 300px;overflow:hidden}}
.navy{{background:radial-gradient(ellipse at 50% 35%,#353a7a 0%,{N} 55%,#171a3d 100%)}}
.paper{{background:radial-gradient(ellipse at 50% 30%,#fbf8f3 0%,#ece6dc 100%);color:{N}}}
.red{{background:radial-gradient(ellipse at 50% 30%,#8e2230 0%,#4a1424 60%,#22101f 100%)}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.07) 2px,transparent 2px);background-size:26px 26px;pointer-events:none}}
.paper .dots{{background-image:radial-gradient(rgba(38,42,92,.07) 2px,transparent 2px)}}
.top{{width:100%;display:flex;align-items:center;justify-content:space-between;flex:0 0 auto}}
.bar{{flex:1;height:14px;border-radius:7px;background:rgba(255,255,255,.25);margin-left:28px;overflow:hidden}}
.paper .bar{{background:rgba(38,42,92,.15)}}
.bar i{{display:block;height:100%;background:{R};border-radius:7px}}
.badge{{width:96px;height:96px;border-radius:50%;background:#fff;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.35);flex:0 0 auto}}
.badge img{{width:100%;height:100%;object-fit:cover;transform:scale(1.25)}}
.title{{margin-top:56px;flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:18px}}
.stk{{display:inline-block;background:#fff;color:{N};font-weight:900;font-size:54px;line-height:1.35;padding:8px 30px;box-shadow:6px 8px 0 rgba(0,0,0,.35);transform:rotate(-2deg);text-align:center}}
.stk.r{{background:{R};color:#fff;transform:rotate(1.5deg)}}
.content{{flex:1 1 auto;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px;min-height:0}}
.row{{display:flex;gap:40px;justify-content:center;align-items:flex-start}}
.card{{position:relative;background:#fff;padding:26px;box-shadow:8px 10px 0 rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;gap:14px}}
.card svg{{width:230px;height:230px}}
.card.big svg{{width:420px;height:420px}}
.cover .card.big svg{{width:520px;height:520px}}
.card b{{color:{N};font-size:38px;font-weight:900;line-height:1.3;text-align:center}}
.tilt1{{transform:rotate(-4deg)}} .tilt2{{transform:rotate(3deg)}} .tilt3{{transform:rotate(-1.5deg)}}
.mark{{position:absolute;top:-34px;left:-34px;width:96px;height:96px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:66px;font-weight:900;line-height:1;color:#fff;border:6px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,.35)}}
.mark.x{{background:{R}}} .mark.ok{{background:#1E9E5A}}
.num{{font-size:230px;font-weight:900;line-height:1.3;color:#fff;letter-spacing:-4px;direction:ltr}}
.num em{{font-style:normal;color:{R}}}
.paper .num{{color:{N}}}
.unit{{font-size:52px;font-weight:800;line-height:1.5;text-align:center}}
.cap{{flex:0 0 auto;max-width:920px;margin-top:30px;background:rgba(23,26,61,.88);border:3px solid rgba(255,255,255,.18);border-radius:26px;padding:18px 34px;font-size:52px;font-weight:800;line-height:1.55;text-align:center;color:#fff}}
.cap span{{display:inline-block;background:{R};border-radius:12px;padding:0 14px;transform:scale(1.06)}}
.src{{flex:0 0 auto;margin-top:24px;display:flex;align-items:center;gap:14px;font-size:28px;font-weight:700;line-height:1.4;color:rgba(255,255,255,.85);background:rgba(0,0,0,.28);padding:10px 24px;border-radius:40px;border-right:6px solid {R}}}
.paper .src{{color:{N};background:rgba(38,42,92,.08)}}
.src u{{text-decoration:none;opacity:.7;font-weight:600}}
.end-logo{{width:360px;height:360px;border-radius:50%;background:#fff;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,.35)}}
.end-logo img{{width:100%;height:100%;object-fit:cover;transform:scale(1.12)}}
.share{{background:{R};color:#fff;font-weight:900;font-size:40px;line-height:1.4;padding:12px 40px;border-radius:50px}}
.slogan{{font-size:58px;font-weight:900;line-height:1.45;text-align:center;color:{N}}}
.list{{display:flex;flex-direction:column;gap:22px;width:100%}}
.li{{display:flex;align-items:center;gap:22px;background:#fff;color:{N};font-size:42px;font-weight:800;line-height:1.35;padding:16px 28px;border-right:10px solid {R};box-shadow:5px 6px 0 rgba(0,0,0,.25)}}
.li i{{flex:0 0 auto;width:48px;height:48px;border-radius:50%;background:{R};color:#fff;font-style:normal;font-size:34px;display:flex;align-items:center;justify-content:center}}
/* cover */
.cover{{padding:80px 70px 120px}}
.series{{background:{R};color:#fff;font-weight:900;font-size:40px;line-height:1.4;padding:10px 34px;border-radius:50px;flex:0 0 auto}}
.hook{{font-size:100px;font-weight:900;line-height:1.4;padding-bottom:30px;text-align:center;flex:0 0 auto;margin-top:46px}}
.hook em{{display:inline-block;margin-top:22px;font-style:normal;color:{R};background:#fff;padding:4px 28px 10px;border-radius:14px;transform:rotate(-2deg);box-shadow:8px 10px 0 rgba(0,0,0,.3)}}
.cover .content{{gap:30px}}
.stamp{{position:absolute;bottom:-30px;left:-40px;background:{R};color:#fff;font-weight:900;font-size:64px;line-height:1.3;padding:6px 34px;border:6px solid #fff;transform:rotate(-10deg);box-shadow:0 8px 18px rgba(0,0,0,.35)}}
.cta{{flex:0 0 auto;display:flex;align-items:center;gap:26px;margin-top:30px}}
.cta .t{{font-size:44px;font-weight:800;line-height:1.4}}
"""

def top(p):
    return f'<div class="top"><div class="badge"><img src="{LOGO}"></div><div class="bar"><i style="width:{p}%"></i></div></div>'

def card(icon, label="", mark="", cls="", tilt=""):
    m = f'<div class="mark {"x" if mark=="x" else "ok"}">{"✕" if mark=="x" else "✓"}</div>' if mark else ""
    lb = f"<b>{label}</b>" if label else ""
    return f'<div class="card {cls} {tilt}">{m}{ICONS[icon]}{lb}</div>'

def cap(text, hi):
    return '<div class="cap">' + text.replace(hi, f"<span>{hi}</span>", 1) + "</div>"

def src(t):
    return f'<div class="src">📄 المصدر: {t}</div>' if t else ""

def scene(bg, p, titles, content, caption, hi, source):
    t = "".join(f'<div class="stk {"r" if i%2 else ""}">{x}</div>' for i, x in enumerate(titles))
    return f'<div class="f {bg}"><div class="dots"></div>{top(p)}<div class="title">{t}</div><div class="content">{content}</div>{cap(caption, hi)}{src(source)}</div>'

def endcard(caption, hi):
    c = f'<div class="slogan">معمل امتياز<br>بيهتم بيك.. وبصحة بيتك</div><div class="end-logo"><img src="{LOGO}"></div><div class="share">➜ شارك الفيديو مع حد بتحبه</div>'
    return f'<div class="f paper"><div class="dots"></div>{top(100)}<div class="content">{c}</div>{cap(caption, hi)}</div>'

def cover(n, bg, hook_html, icon, stamp, cta):
    return (f'<div class="f cover {bg}"><div class="dots"></div>'
            f'<div class="top" style="justify-content:center;gap:24px"><div class="badge" style="width:120px;height:120px"><img src="{LOGO}"></div><div class="series">غلط بنعمله كلنا | {n}</div></div>'
            f'<div class="hook">{hook_html}</div>'
            f'<div class="content"><div class="card big tilt3">{ICONS[icon]}<div class="stamp">{stamp}</div></div></div>'
            f'<div class="cta"><div class="t">{cta}</div></div></div>')

def page(body):
    return f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}</body></html>'

LI = lambda items: '<div class="list">' + "".join(f'<div class="li"><i>!</i>{x}</div>' for x in items) + "</div>"

VIDEOS = {
"01-burns": {
 "cover": cover(1, "navy", 'معجون السنان<br>على الحرق..<br><em>بيكمّل الحرق!</em>', "toothpaste", "غلط ✕", "اعرف الصح في 60 ثانية ←"),
 "frames": [
  scene("navy", 8, ["أول ما إيدك تتحرق.."], '<div class="row">'+card("toothpaste","معجون","x","","tilt1")+card("butter","زبدة","x","","tilt2")+'</div><div class="row">'+card("ice","تلج","x","","tilt3")+'</div>',
        "معجون.. زبدة.. أو تلج", "تلج", ""),
  scene("red", 25, ["بيحبس السخونة", "جوه الجلد"], card("hand_burn","الحرق بيدخل أعمق","","big","tilt3"),
        "بيعملوا طبقة بتحبس السخونة جوه الجلد", "بتحبس", "هيئة الخدمات الصحية البريطانية NHS"),
  scene("navy", 45, ["الصح"], '<div class="row">'+card("tap","مية جارية فاترة","ok","","tilt1")+card("timer","20 دقيقة","ok","","tilt2")+'</div>',
        "مية جارية فاترة.. عشرين دقيقة كاملة", "عشرين", "هيئة الخدمات الصحية البريطانية NHS"),
  scene("paper", 65, ["وبعدها"], LI(["شيل الخاتم والساعة قبل الورم","متفقعش الفقاعة","غطيه بكيس بلاستيك نضيف"]),
        "متفقعش الفقاعة", "الفقاعة", "NHS"),
  scene("navy", 85, ["الحروق بتموّت"], '<div class="num">+<em>180</em>K</div><div class="unit">إنسان كل سنة<br>وأغلبها في البيت والشغل</div>',
        "حوالي ١٨٠ ألف إنسان كل سنة", "١٨٠", "منظمة الصحة العالمية WHO"),
  endcard("شارك الفيديو مع كل بيت فيه مطبخ", "مطبخ"),
 ]},
"02-seizure": {
 "cover": cover(2, "red", 'شفت حد بيتشنج؟<br><em>أوعى تحط حاجة</em><br>في بوقه!', "spoon", "خطر ✕", "اعرف تعمل إيه صح ←"),
 "frames": [
  scene("red", 8, ["محدش بيبلع لسانه"], '<div class="row">'+card("spoon","معلقة","x","","tilt1")+card("hand","صوابعك","x","","tilt2")+'</div>',
        "ولا معلقة.. ولا مفتاح.. ولا صوابعك", "صوابعك", "مؤسسة الصرع الأمريكية Epilepsy Foundation"),
  scene("navy", 30, ["الصح"], '<div class="row">'+card("timer","بص في الساعة","ok","","tilt1")+card("side","نيّمه على جنبه","ok","","tilt2")+'</div>',
        "خليك هادي.. وبص في الساعة", "الساعة", "Epilepsy Foundation"),
  scene("navy", 55, ["أكتر من 5 دقايق؟"], card("phone123","اتصل بالإسعاف 123","","big","tilt3"),
        "اتصل بالإسعاف على ١٢٣ فورًا", "١٢٣", "Epilepsy Foundation"),
  scene("navy", 75, ["في العالم"], '<div class="num"><em>50</em>M</div><div class="unit">إنسان عندهم صرع<br>ولحد 70% ممكن يعيشوا من غير نوبات</div>',
        "حوالي ٥٠ مليون إنسان", "٥٠", "منظمة الصحة العالمية WHO"),
  scene("paper", 90, ["الصرع مش عيب ولا مس"], card("brain","مرض في المخ.. وله علاج","","big","tilt3"),
        "ده مرض في المخ.. وله علاج", "علاج", ""),
  endcard("يمكن اللي يشوفه.. ينقذ حد", "ينقذ"),
 ]},
"03-paracetamol": {
 "cover": cover(3, "navy", 'المسكّن اللي<br>في كل بيت..<br><em>ممكن يوقف كبدك</em>', "pill", "انتبه !", "اعرف الجرعة الآمنة ←"),
 "frames": [
  scene("navy", 10, ["الباراسيتامول"], card("liver","أشهر سبب لفشل الكبد الحاد في أمريكا","","big","tilt3"),
        "ورا حوالي نص حالات فشل الكبد الحاد", "نص", "المعاهد الوطنية للصحة الأمريكية NIH"),
  scene("red", 35, ["نفس المادة..", "في كذا علبة"], card("cold_meds","برد + فوار + صداع","x","big","tilt3"),
        "وكلهم فيهم نفس المادة من غير ما نعرف", "نفس", "إدارة الغذاء والدواء الأمريكية FDA"),
  scene("navy", 60, ["أقصى حد للكبار"], '<div class="num"><em>4</em>g</div><div class="unit">في اليوم = 8 أقراص 500 مجم<br>ده أقصى حد.. مش هدف</div>',
        "أربعة جرام في اليوم.. وده أقصى حد", "أقصى", "إدارة الغذاء والدواء الأمريكية FDA"),
  scene("paper", 80, ["قبل ما تاخد أي مسكّن"], LI(["اقرا المادة الفعالة على العلبة","الأطفال جرعتهم بالوزن","مسكّن كل يوم؟ اسأل دكتور"]),
        "اقرا المادة الفعالة على كل علبة", "الفعالة", "FDA"),
  endcard("شارك الفيديو مع اللي شايل شريط مسكّن في جيبه", "جيبه"),
 ]},
"04-baby": {
 "cover": cover(4, "paper", 'الكحل في عين<br>ابنك..<br><em>ممكن فيه رصاص!</em>', "kohl", "خطر ✕", "4 عادات غلط مع الرضيع ←"),
 "frames": [
  scene("navy", 12, ["الكحل"], card("kohl","نسب عالية من الرصاص","x","big","tilt3"),
        "أنواع كتير من الكحل فيها رصاص", "رصاص", "إدارة الغذاء والدواء الأمريكية FDA"),
  scene("paper", 35, ["أول 6 شهور"], '<div class="row">'+card("cup_herbs","ينسون","x","","tilt1")+card("glass_water","مية","x","","tilt2")+'</div>',
        "رضاعة طبيعية بس.. ولا حتى مية", "مية", "منظمة الصحة العالمية WHO"),
  scene("red", 58, ["العسل قبل سنة"], card("honey","ممكن يسبب تسمم البوتيوليزم","x","big","tilt3"),
        "العسل ممنوع خالص قبل سنة", "سنة", "مراكز السيطرة على الأمراض الأمريكية CDC"),
  scene("navy", 80, ["وقت النوم"], card("crib_back","على ضهره.. من غير مخدات","ok","big","tilt3"),
        "الرضيع ينام على ضهره", "ضهره", "الأكاديمية الأمريكية لطب الأطفال AAP"),
  endcard("شارك الفيديو مع كل أم جديدة", "أم"),
 ]},
"05-fever": {
 "cover": cover(5, "red", 'مسح الطفل<br>بالكحول للسخونة..<br><em>ممكن يسمّمه!</em>', "alcohol", "غلط ✕", "اعرف الصح ←"),
 "frames": [
  scene("red", 10, ["الكحول بيتشرب من الجلد"], card("alcohol","ممكن يوصل لتسمم","x","big","tilt3"),
        "الكحول بيتشرب من جلد الطفل وبيتنفّسه", "بيتشرب", "الأكاديمية الأمريكية لطب الأطفال AAP"),
  scene("navy", 30, ["وكمان.."], '<div class="row">'+card("blanket","تغطية تقيلة","x","","tilt1")+card("ice","مية ساقعة","x","","tilt2")+'</div>',
        "الرعشة بتطلّع حرارة أكتر", "حرارة", "هيئة الخدمات الصحية البريطانية NHS"),
  scene("navy", 50, ["الصح"], '<div class="row">'+card("shirt","هدوم خفيفة","ok","","tilt1")+card("glass_water","مية يشربها","ok","","tilt2")+'</div>',
        "هدوم خفيفة.. ومية يشربها", "خفيفة", "NHS"),
  scene("paper", 75, ["على الدكتور فورًا لو:"], LI(["أقل من 3 شهور وحرارته 38 أو أكتر","نعسان ومش بيفوق","طفح مبيختفيش بالضغط","صعوبة في النفس"]),
        "على الدكتور فورًا", "فورًا", "هيئة الخدمات الصحية البريطانية NHS"),
  endcard("شارك الفيديو مع كل أم وأب", "أب"),
 ]},
}

CHECK_JS = """() => {
 const els=[...document.querySelectorAll('.stk,.cap,.src,.li,.card b,.num,.unit,.hook,.series,.slogan,.share,.cta .t,.stamp')];
 const r=els.map(e=>({e:e.className,t:e.textContent.slice(0,20),b:e.getBoundingClientRect()}));
 const bad=[];
 const M=40;
 r.forEach(a=>{const b=a.b; if(b.left<M||b.top<M||b.right>1080-M||b.bottom>1920-M) bad.push('OUT '+a.e+' '+a.t);});
 for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i].b,b=r[j].b;
  const ea=els[i],eb=els[j]; if(ea.contains(eb)||eb.contains(ea))continue;
  if(a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2) bad.push('HIT '+r[i].t+' | '+r[j].t);}
 // text overflowing its own box
 els.forEach(e=>{if(e.scrollWidth>e.clientWidth+10||e.scrollHeight>e.clientHeight+14) bad.push('OVF '+e.className+' '+e.textContent.slice(0,20)+' '+(e.scrollWidth-e.clientWidth)+'/'+(e.scrollHeight-e.clientHeight));});
 return bad;}"""

def write_html():
    out = ROOT / "html"; out.mkdir(exist_ok=True)
    for vid, d in VIDEOS.items():
        items = [("cover", d["cover"])] + [(f"f{i+1}", f) for i, f in enumerate(d["frames"])]
        for name, html in items:
            (out / f"{vid}_{name}.html").write_text(page(html), encoding="utf-8")
    (out / "check.js").write_text(CHECK_JS, encoding="utf-8")

def render():
    from playwright.sync_api import sync_playwright
    out = ROOT / "frames"; out.mkdir(exist_ok=True)
    problems = {}
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width":1080,"height":1920})
        for vid, d in VIDEOS.items():
            items = [("cover", d["cover"])] + [(f"f{i+1}", f) for i, f in enumerate(d["frames"])]
            for name, html in items:
                pg.set_content(page(html), wait_until="networkidle"); pg.evaluate("document.fonts.ready")
                bad = pg.evaluate(CHECK_JS)
                if bad: problems[f"{vid}/{name}"] = bad
                pg.screenshot(path=str(out / f"{vid}_{name}.png"))
        b.close()
    print(json.dumps(problems, ensure_ascii=False, indent=1) if problems else "NO TEXT COLLISIONS")

if __name__ == "__main__":
    write_html()
