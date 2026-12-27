s=open('i.html').read()
i=s.index(".o{display");j=s.index(".p{position");css0=s[:i];css1=s[j:]
a=css1.index("<div class=o>");b=css1.index("<div class=f>");head=css1[:a];foot=css1[b:]
def ex(L):
    o=[];y=0
    for n,c in L:
        for _ in range(n):y+=1;o.append(f'0 {y}px 0 {c}')
    return ','.join(o)
base='''.o{display:flex;align-items:center;justify-content:center;gap:36px;position:relative;height:236px;margin-top:24px}
.n{direction:ltr;font-weight:1000;font-size:300px;line-height:236px;letter-spacing:-6px}.c{display:flex;flex-direction:column;align-items:center;gap:28px}
.k{font-weight:1000;font-size:120px;line-height:128px;height:131px}.g{font-weight:800;font-size:36px;line-height:1;padding:14px 24px 17px;border-radius:14px;white-space:nowrap}
.e{font-weight:800;font-size:32px;line-height:1;margin-top:34px;display:flex;align-items:center;gap:20px;white-space:nowrap}.e:before,.e:after{content:"";width:90px;height:3px;border-radius:3px;background:currentColor;opacity:.55}
'''
cake=ex([(5,'#d8c6b5'),(8,'#e9b864'),(7,'#c4202c'),(4,'#fff1e0'),(9,'#dca350')])
V={
'A':base+f'''.n,.k{{color:#fffaf3}}.n{{text-shadow:{cake},0 44px 40px #000a;top:-14px;position:relative;font-size:276px}}.o{{margin-top:34px}}.c{{gap:46px;position:relative;top:-6px}}.k{{font-size:118px}}.e{{margin-top:38px}}.k{{text-shadow:{ex([(3,'#d8c6b5'),(4,'#e9b864'),(4,'#c4202c'),(2,'#fff1e0'),(4,'#dca350')])},0 26px 26px #000a}}.g{{background:#e0302a}}.h b{{color:#ff6a5f}}''',
'B':base+'''.o{background:#e0302a;border-radius:30px;padding:0 44px;height:262px;box-shadow:0 20px 50px #0009;-webkit-mask:radial-gradient(circle 20px at 0 50%,#0000 97%,#000) 0 0/51% 100% no-repeat,radial-gradient(circle 20px at 100% 50%,#0000 97%,#000) 100% 0/51% 100% no-repeat;margin-top:30px}
.n{font-size:250px;color:#fff;position:relative;top:-3px}.k{font-size:116px;color:#fff}.g{background:#fff;color:#13294f;font-size:33px}.o:before{content:"";position:absolute;inset:12px;border:2px dashed #ffffff80;border-radius:20px}.e{margin-top:26px}.h b{color:#ff6a5f}''',
'C':base+'''.n{color:#fff;font-size:304px;letter-spacing:-8px}.k{color:#ff4a40}.g{background:none;padding:0;font-size:40px;color:#fff}.h b{color:#ff4a40}.c{gap:40px}.k{font-size:124px}.pc{color:#ff4a40}''' }
for k,c in V.items():
    n='30<span class=pc>%</span>' if k=='C' else '30%'
    open(f'i{k}.html','w').write(css0+c+head+f'<div class=o><div class=c><span class=k data-t>خصم</span><span class=g data-t>على أغلب التحاليل</span></div><span class=n data-t>{n}</span></div><div class=e><span data-t>لآخر الشهر بس</span></div></div>'+foot)
