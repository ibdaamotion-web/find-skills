# car badge/plate clean-up, delivery-box tracking, word timings from the measured pauses, UAE closing line
import json,numpy as np,subprocess,os,glob
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
def car():
    for f in sorted(glob.glob('out/fr/12/*.jpg')):
        im=Image.open(f).convert('RGB')
        if im.getpixel((104,1047))[2]<0: continue
        y0=850; src=im.crop((158,y0+150,158+92,y0+240)); m=Image.new('L',(92,90),0); ImageDraw.Draw(m).rounded_rectangle((6,8,86,82),20,fill=255); im.paste(src,(60,y0+152),m.filter(ImageFilter.GaussianBlur(4)))
        p=im.crop((4,y0+288,186,y0+396)); a=np.asarray(p).astype(np.float32); base=np.array([168,160,152.]); g=np.linspace(1.03,.9,108)[:,None,None]*base; n=np.random.default_rng(3).normal(0,2.5,(108,182,1)); q=Image.fromarray((np.broadcast_to(g,(108,182,3))+n).clip(0,255).astype(np.uint8)); d=ImageDraw.Draw(q)
        d.text((91,52),'5:00',font=ImageFont.truetype('assets/Alexandria-900.ttf',58),fill=(48,52,74),anchor='mm'); q=q.filter(ImageFilter.GaussianBlur(1)); m=Image.new('L',(182,108),0); ImageDraw.Draw(m).rounded_rectangle((3,4,177,103),7,fill=255); im.paste(q,(4,y0+288),m.filter(ImageFilter.GaussianBlur(1.2))); im.save(f,quality=94)
def box():
    K={84:(20,368,245,516),96:(50,365,240,498),108:(60,365,240,490),120:(72,367,246,485),132:(84,368,252,481),144:(86,371,252,478),156:(90,372,253,476),168:(97,373,252,472),180:(100,373,250,470),191:(101,373,249,468)}
    I=np.arange(84,192); X=np.array([[np.interp(i,list(K),[v[j]*3 for v in K.values()]) for j in range(4)] for i in I]); R=[]
    for n,i in enumerate(I):   # refine left/right on the real edge around the key-framed guess
        g=np.asarray(Image.open(f'out/fr/03/{i:03d}.jpg').convert('L')).astype(np.float32); x0,y0,x1,y1=X[n].astype(int); m=nd.gaussian_filter1d(g[y0+60:y1-40].mean(0),3); d=np.gradient(m); f=lambda c,sg:c-26+int(np.argmax(sg*d[max(c-26,0):c+26])) if c>30 else c
        R.append([f(x0,1),y0,f(x1,-1),y1])
    A=nd.gaussian_filter1d(nd.median_filter(np.array(R,float),(11,1)),4,axis=0); A[:,1]=nd.gaussian_filter1d(X[:,1],5); A[:,3]=nd.gaussian_filter1d(X[:,3],5)
    json.dump({int(k):[round(x,1) for x in v] for k,v in zip(I,A)},open('multi/box.json','w')); print(A[[12,36,60,84,107]].round())
    for q in (96,120,150,185):
        im=Image.open(f'out/fr/03/{q:03d}.jpg'); ImageDraw.Draw(im).rectangle(list(A[q-84]),outline=(255,0,0),width=4); im.crop((0,850,1080,1650)).resize((432,320)).save(f'/tmp/bx{q}.png')
P={'KSA':[[('عميلك الحين يمرر..',.30,1.575),('ويمرر.. ويمرر.',1.8,3.01),('وإعلانك؟',3.5,4.02),('راح!',4.385,4.785)],[('ليه؟',5.52,5.74),('لأن الكلام الكثير ما ينقرا..',6.29,7.49),('لكن الصورة',7.96,8.67),('تنفهم.',9.03,9.62)],
[('عندك مطعم؟',10.38,10.95),('نخلي الطبق يحكي:',11.5,12.43),('وش فيه،',12.76,13.26),('وبكم،',13.485,13.95),('ومتى يوصل.',14.14,14.71)],[('عندك عيادة؟',15.33,15.97),('نشرح الخدمة خطوة بخطوة،',16.46,18.03),('ويجيك المريض',18.44,19.21),('مطمن.',19.585,20.31)],
[('مكتب محاماة؟',21.12,21.73),('نحول القانون المعقد..',22.2,23.48),('لحقوق واضحة.',23.7,24.62)],[('عقار؟',25.175,25.575),('المساحة،',26.06,26.67),('والغرف، والموقع..',26.87,28.07),('في نظرة وحدة.',28.256,28.99)],
[('متجر؟',29.666,30.025),('نحط منتجك جنب غيره..',30.5,31.9),('والفرق هو اللي يبيع.',32.385,33.54)],[('شركة صيانة؟',34.19,34.86),('كل خدماتك..',35.33,36.11),('في شاشة وحدة.',36.32,36.91)],
[('حنا إبداع بيتحرك.',37.84,39.45),('الفكرة، والسكربت،',39.98,41.24),('والرسم،',41.46,41.93),('والحركة،',42.15,42.65),('والصوت..',42.89,43.34),('كلها علينا.',43.73,44.31)],[('بلهجة عميلك،',44.9,45.77),('وبألوان علامتك..',45.95,46.83),('ويوقف عندك إنت.',47.11,48.585)],
[('أرسل لنا واتساب الحين..',49.19,50.16),('وقل لنا وش نشاطك.',50.65,51.476)],[('إبداع بيتحرك..',51.935,52.84),('من الفكرة للحركة.',53.26,54.33)]],
'UAE':[[('عميلك اليوم محتاج ست أشياء..',.0,2.227),('بيختارك إنت،',2.583,3.543),('ولا غيرك؟',3.762,4.342)],[('الساعة ثمان..',4.685,5.553),('يبا قهوة.',5.903,6.43),('وصورة وحدة تخليه يلف صوبك.',7.0,8.883)],[('الساعة عشر..',9.471,10.169),('موعد عيادة.',10.595,11.25),('يبا يفهم قبل لا يخاف.',11.556,13.06)],
[('الساعة ثنتين..',13.674,14.459),('غدا.',14.919,15.243),('يبا يشوف الطبق،',15.663,16.574),('والسعر،',16.78,17.229),('ومتى يوصل.',17.504,18.106)],[('الساعة خمس..',18.593,19.489),('سيارته وقفت.',19.768,20.524),('أول رقم واضح جدامه،',21.06,22.576),('بيتصل فيه.',22.756,23.4)],
[('الساعة سبع..',24.03,24.71),('يدور بيت.',25.09,25.79),('المساحة، والموقع، والإطلالة..',26.186,28.19),('من أول نظرة.',28.5,29.245)],[('الساعة تسع..',29.87,30.48),('عنده سؤال قانوني.',30.95,31.96),('يبا جواب بسيط،',32.57,33.535),('مب كتاب كامل.',33.866,34.605)],
[('ست لحظات في يوم واحد..',35.41,37.09),('وفي كل لحظة،',37.629,38.433),('إعلان يفوز',38.733,39.672),('وإعلان ينتسى.',39.912,40.748)],[('نحن إبداع بيتحرك.',41.425,42.839),('نخلي إعلانك هو اللي يفوز:',43.345,44.91),('فكرة، ورسم، وحركة، وصوت.',45.3275,47.476)],
[('بلهجة عميلك،',47.83,48.88),('وبألوان علامتك.',49.26,50.36)],[('طرش لنا واتساب الحينه..',50.93,52.08),('وقول لنا شو نشاطك.',52.40,53.397)],[('إبداع بيتحرك..',54.03,55.0)]]}
def words():
    V=json.load(open('multi/voice.json')); o={}
    for k,S in P.items():
        o[k]=[]
        for si,s in enumerate(S):
            assert V[k][si].startswith(' '.join(p[0] for p in s)),(k,si)
            for x,a,b in s:
                w=x.split(); L=[len(q.strip('.،؟!:'))+1 for q in w]; c=np.cumsum([0]+L)/sum(L); o[k].append(dict(s=si,a=a,b=b,w=[[q,round(a+(b-a)*c[i],3),round(a+(b-a)*c[i+1],3)] for i,q in enumerate(w)]))
    json.dump(o,open('multi/timing.json','w'),ensure_ascii=False)
def tail():
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','multi/voice/uae.m4a','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    e=np.sqrt(nd.uniform_filter1d(x**2,480)); a,b=int(41.45*48e3),int(42.1*48e3); c=int(41.845*48e3); d=int(42.90*48e3); seg=x[c:d].copy(); r=int(.012*48e3); seg[:r]*=np.linspace(0,1,r); seg[-3*r:]*=np.linspace(1,0,3*r)
    y=np.concatenate([x[:int(53.62*48e3)],np.zeros(int(.38*48e3),np.float32),seg]); print('closing line at',53.62+.38+.03,'dur',len(y)/48e3)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','1','-i','-','-c:a','pcm_s24le','multi/voice/uae.full.wav'],input=y.tobytes())
    from faster_whisper import WhisperModel
    M=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=2); z=x[c:d]; import numpy
    subprocess.run(['ffmpeg','-v','error','-y','-ss','53.7','-i','multi/voice/uae.full.wav','-ar','16000','/tmp/tail.wav']); print('HEARD',[s.text for s in M.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/tmp/tail.wav','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32),language='ar')[0]])
if __name__=='__main__':
    import sys
    [globals()[f]() for f in sys.argv[1:]]
