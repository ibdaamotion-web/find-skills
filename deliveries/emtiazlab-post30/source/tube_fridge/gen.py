import re
p=open('../p1/i.html').read();font='\n'.join(re.findall(r'@font-face.*',p));logo=re.search(r'<svg class=logo.*?</svg>',p,re.S).group(0);foot=p[p.index('<div class=f>'):]
fcss=p[p.index('.f{position'):p.index('i{position')]
base='<!doctype html><meta charset=utf8><style>'+font+'''html{overflow:hidden}*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;font-family:Cairo;direction:rtl;position:relative;color:#fff}
.logo{width:104px;height:104px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px #fff,0 8px 26px #0b1d4238}.n{direction:ltr;font-weight:1000}.k{font-weight:1000}[data-t]{white-space:nowrap}
.top{position:absolute;top:34px;display:flex;flex-direction:column;align-items:center}.c{display:flex;flex-direction:column;align-items:center}'''+fcss
T=base+'''body{background:url(bgT.jpg) 0 0/1080px 1350px;color:#13294f}.top{left:60px;right:60px}
.h{font-weight:900;font-size:50px;line-height:1;margin-top:24px}.h b{color:#e0302a}
.o{display:flex;align-items:center;gap:38px;height:226px;margin-top:26px}.n{font-size:286px;line-height:226px;letter-spacing:-7px;color:#e0302a}.c{gap:32px}.k{font-size:128px;line-height:136px;height:139px}
.g{background:#13294f;color:#fff;font-weight:800;font-size:35px;line-height:1;padding:13px 24px 17px;border-radius:14px}
.e{position:absolute;left:78px;top:920px;background:#fff;color:#13294f;border-radius:18px;padding:18px 26px 22px;font-weight:900;font-size:36px;line-height:1;box-shadow:0 12px 34px #13294f30;display:none}
.f{background:#13294f;color:#fff;box-shadow:0 16px 40px #13294f55}
</style><div class=top>'''+logo+'''<div class=h data-t>سنتين نجاح… والفرحة <b>ليكم!</b></div>
<div class=o><div class=c><span class=k data-t>خصم</span><span class=g data-t>على أغلب التحاليل</span></div><span class=n data-t>30%</span></div></div>'''+foot.replace('احجز أو اسأل دلوقتي','لآخر الشهر بس… احجز دلوقتي')
F=base+'''body{background:url(bgF.jpg) 0 0/1080px 1350px}.top{left:170px;right:48px;top:30px}.logo{width:92px;height:92px}
.h{font-weight:800;font-size:46px;line-height:1;margin-top:22px}.h2{font-weight:1000;font-size:64px;line-height:1;margin-top:34px}.h2 b{color:#ff5a4f}
.pp{position:absolute;left:340px;width:520px;top:684px;color:#13294f;display:flex;flex-direction:column;align-items:stretch;padding:0 34px}
.pt{font-weight:900;font-size:38px;line-height:1;text-align:center;padding-bottom:18px;border-bottom:3px solid #13294f33;margin-bottom:22px}
.r{display:flex;align-items:center;gap:16px;margin-bottom:17px;font-weight:700;font-size:31px;line-height:1;color:#41506e}.r:before{content:"";flex:none;width:28px;height:28px;border:3px solid #41506e;border-radius:6px;transform:translateY(3px)}
.r span{position:relative;z-index:0}.r span:after{content:"";position:absolute;left:-6px;right:-6px;top:56%;height:4px;z-index:-1;border-radius:4px;background:#e0302ab0;transform:rotate(-1.2deg)}
.tk{position:absolute;left:238px;top:942px;width:680px;height:212px;transform:rotate(-2.5deg);filter:drop-shadow(0 16px 22px #0009)}
.tk>div{width:100%;height:100%;background:#e0302a;border-radius:26px;display:flex;align-items:center;justify-content:center;gap:32px;-webkit-mask:radial-gradient(circle 18px at 0 50%,#0000 97%,#000) 0 0/51% 100% no-repeat,radial-gradient(circle 18px at 100% 50%,#0000 97%,#000) 100% 0/51% 100% no-repeat}
.tk>div:before{content:"";position:absolute;inset:10px;border:2px dashed #ffffff80;border-radius:18px}
.n{font-size:188px;line-height:200px;letter-spacing:-4px;position:relative;top:-2px}.c{gap:18px}.tk .c{gap:20px}.k{font-size:80px;line-height:84px;height:87px}.g{background:#fff;color:#13294f;font-weight:800;font-size:29px;line-height:1;padding:10px 20px 14px;border-radius:11px}
</style><div class=top>'''+logo+'''<div class=h data-t>التحليل اللي مستنيك من شهور…</div><div class=h2 data-t>بقى أوفر <b dir=ltr style="unicode-bidi:isolate">30%</b></div></div>
<div class=pp><div class=pt><span data-t>طلب تحاليل</span></div><div class=r><span data-t>هعمله بكرة إن شاء الله</span></div><div class=r><span data-t>هعمله الأسبوع الجاي</span></div><div class=r><span data-t>هعمله أول الشهر</span></div></div>
<div class=tk><div><div class=c><span class=k data-t>خصم</span><span class=g data-t>على أغلب التحاليل</span></div><span class=n data-t>30%</span></div></div>'''+foot.replace('احجز أو اسأل دلوقتي','لآخر الشهر بس… احجز دلوقتي')
open('iT.html','w').write(T);open('iF.html','w').write(F)
