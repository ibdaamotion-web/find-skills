import sys, os, pathlib, markdown, re
# FONTS env = folder holding node_modules/@fontsource (npm i @fontsource/cairo)
F=pathlib.Path(os.environ.get("FONTS","/tmp/claude-0/-home-user-find-skills/8c293b01-c149-5814-b13c-7fc7e8778b32/scratchpad/fonts"))/"node_modules/@fontsource"
ROOT=pathlib.Path(__file__).resolve().parent.parent
def ff(w): return f"@font-face{{font-family:Cairo;font-weight:{w};src:url({(F/f'cairo/files/cairo-arabic-{w}-normal.woff2').as_uri()})}}@font-face{{font-family:Cairo;font-weight:{w};src:url({(F/f'cairo/files/cairo-latin-{w}-normal.woff2').as_uri()})}}"
CSS="".join(ff(w) for w in (600,700,900))+"""
@page{size:A4;margin:16mm 14mm 18mm}
body{font-family:Cairo,sans-serif;direction:rtl;color:#262A5C;font-size:11.5pt;line-height:1.75}
.head{display:flex;align-items:center;gap:14px;border-bottom:4px solid #DD352A;padding-bottom:10px;margin-bottom:14px}
.head img{width:70px;height:70px;border-radius:50%;object-fit:cover}
h1{font-size:20pt;font-weight:900;line-height:1.4;margin:0}
h2{font-size:15pt;font-weight:900;background:#262A5C;color:#fff;padding:6px 16px;border-radius:8px;margin:26px 0 12px;border-right:8px solid #DD352A;page-break-after:avoid}
h3{font-size:12.5pt;font-weight:900;color:#DD352A;margin:16px 0 6px;page-break-after:avoid;break-after:avoid}
p,li{margin:5px 0} strong{font-weight:900}
blockquote{margin:10px 0;padding:8px 14px;background:#F3EFE8;border-right:5px solid #DD352A;border-radius:6px}
pre{direction:ltr;text-align:left;white-space:pre-wrap;word-wrap:break-word;background:#F4F5FA;border:1.5px solid #C9CDE3;border-left:6px solid #262A5C;border-radius:8px;padding:10px 14px;font-family:'DejaVu Sans Mono',monospace;font-size:9pt;line-height:1.55;color:#1b1e45;page-break-inside:avoid;margin:6px 0 12px}
pre.ar{direction:rtl;text-align:right;font-family:Cairo;font-size:11.5pt;line-height:1.9;border-left:1.5px solid #C9CDE3;border-right:6px solid #DD352A}
code{direction:ltr;unicode-bidi:embed;font-family:'DejaVu Sans Mono',monospace;font-size:8.5pt;background:#F4F5FA;padding:1px 5px;border-radius:4px}
hr{border:0;border-top:1px dashed #C9CDE3;margin:18px 0}
table{border-collapse:collapse;width:100%} td,th{border:1px solid #ccc;padding:4px 8px}
"""
src=pathlib.Path(sys.argv[1]); md=src.read_text(encoding="utf-8")
html=markdown.markdown(md,extensions=["fenced_code","tables"])
html=re.sub(r'<pre><code>(.*?)</code></pre>',lambda m:('<pre class="ar">' if re.search('[؀-ۿ]',m.group(1)) else '<pre>')+m.group(1)+'</pre>',html,flags=re.S)
html=re.sub(r'<h1>(.*?)</h1>',lambda m:f'<div class="head"><img src="{(ROOT/"logo.jpg").as_uri()}"><h1>{m.group(1)}</h1></div>',html,count=1)
out=src.with_suffix(".html"); out.write_text(f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{html}</body></html>',encoding="utf-8")
print(out)
