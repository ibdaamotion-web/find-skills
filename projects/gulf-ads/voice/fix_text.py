"""Give lam-alef ligatures a single code point in ActualText so every reader extracts them in the right order."""
import pikepdf,sys,re
f=sys.argv[1]; p=pikepdf.open(f,allow_overwriting_input=True); m={b'06440627':b'FEFB',b'06440623':b'FEF7',b'06440625':b'FEF9',b'06440622':b'FEF5'}; left=set()
for g in p.pages:
    d=g.Contents.read_bytes()
    for a,b in m.items(): d=re.sub(b'<FEFF'+a+b'>',b'<FEFF'+b+b'>',d,flags=re.I)
    left|=set(re.findall(rb'<FEFF[0-9A-F]{8,}>',d)); g.Contents=p.make_stream(d)
p.save(f); print('other ligatures:',left)
