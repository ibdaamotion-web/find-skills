import json,re,unicodedata,subprocess,pymupdf,pypdf,sys
f=sys.argv[1]; S=json.load(open('voice/scripts.json'))
c=lambda s: re.sub(r'\s+','',re.sub('[\u064b-\u0652\u200e\u200f\u202a-\u202e\u2066-\u2069]','',unicodedata.normalize('NFKC',s)))
T={'poppler':lambda i:subprocess.run(['pdftotext','-f',str(i+1),'-l',str(i+1),f,'-'],capture_output=True,text=True).stdout,'pymupdf':lambda i:pymupdf.open(f)[i].get_text(),'pypdf':lambda i:pypdf.PdfReader(f).pages[i].extract_text()}
for k,g in T.items():
    bad=[l[0] for i,v in enumerate(S) for l in v['lines'] if c(l[0]) not in c(g(i))]; print(k,'missing',len(bad),bad[:3])
