import cv2,numpy as np,sys,functools
cv2.setNumThreads(1);W,Hh=1080,1920;Y,X=np.mgrid[:Hh,:W].astype('f4');R=np.hypot((X-540)/540,(Y-820)/960);HIT=1.83;Z=1.5
# sign track in the 720p clip: frame, centre x, centre y, size
TR=np.array([[24,345,612,12],[30,345,612,15],[45,344,611,19],[60,346,611,24],[68,346,611,28],[76,347,611,32],[82,349,610,37],[88,351,610,43],[94,353,610,52],[100,355,611,67],[115,361,609,112],[130,376,591,190],[140,387,574,250],[150,393,556,318],[158,404,534,388],[164,403,520,470],[168,418,520,590],[171,405,550,770],[174,385,540,1090],[176,392,610,1420],[178,380,640,1800],[182,370,640,2400]],float)
tr=lambda f:[np.interp(f,TR[:,0],TR[:,k]) for k in(1,2)]+[float(np.exp(np.interp(f,TR[:,0],np.log(TR[:,3]))))]
SG=cv2.imread('a/sign.png').astype('f4')
yy,xx=np.mgrid[:1080,:1080]/1080;fold=1-.05*np.exp(-((xx-.5)/.012)**2)-.04*np.exp(-((yy-.5)/.012)**2)+.03*np.exp(-((xx-.515)/.012)**2)   # folded paper
SG*=(fold*(1.0-.10*yy+.03*np.sin(xx*9+yy*4)))[...,None]
AL=np.zeros((1080,1080),'f4');e=np.random.default_rng(5);pts=[]
for s,(ax,ay,bx,by) in enumerate([(8,8,1072,8),(1072,8,1072,1072),(1072,1072,8,1072),(8,1072,8,8)]):
    for t in np.linspace(0,1,34)[:-1]:pts.append([ax+(bx-ax)*t+e.normal(0,2.2),ay+(by-ay)*t+e.normal(0,2.2)])
cv2.fillPoly(AL,[np.array(pts,'i4')],1.0);AL=cv2.GaussianBlur(AL,(0,0),1.2)
B=np.load('bike.npz');BA=cv2.resize(B['A'].astype('f4'),(W,Hh));med=cv2.resize(cv2.imread('med.png'),(W,Hh),interpolation=4).astype('f4');med=med*1.35-cv2.GaussianBlur(med,(0,0),2)*.35
HOLE=cv2.dilate(B['a'],np.ones((9,9)));HOLE[:750]=0
@functools.lru_cache(10)
def bgf(i):                                                  # road without the bike
    im=cv2.imread(f'../h/c0/{i:03d}.jpg').astype('f4');k=(1-HOLE).astype('f4');k[935:]*=.0;k[935:,:]+=(1-HOLE[935:])*1.0
    out=im.copy();w=k.copy();acc=im*k[...,None]
    for sg in(12,40,110):
        n_=cv2.GaussianBlur(acc,(0,0),sg);d_=cv2.GaussianBlur(w,(0,0),sg)[...,None];f_=n_/np.maximum(d_,1e-4);ok=(d_[...,0]>.04)&(HOLE==1)&(w<.5);out[ok]=f_[ok];w=np.where(ok,1,w).astype('f4');acc=out*w[...,None]
    im=cv2.resize(out,(W,Hh),interpolation=4);return im*1.4-cv2.GaussianBlur(im,(0,0),2.2)*.4
def layer(i):                                                # float source frame -> road+truck+sign, sign mask
    im=bgf(int(min(178,round(i)))).copy();m=np.zeros((Hh,W),'f4')
    if i<24:return im,m
    cx,cy,s=tr(i);cx*=Z;cy*=Z;h=s*Z/2;fly=np.clip((i-163)/8,0,1);w=np.radians(2.2*np.sin(i*.55)-7*fly*np.clip((180-i)/9,0,1));c,k=np.cos(w),np.sin(w);b=1+.05*np.sin(i*.8)*fly
    q=[(-h*b,-h*(1-.05*fly)),(h,-h),(h*b,h*(1+.04*fly)),(-h,h)];q=np.float32([(cx+x*c-y*k,cy+x*k+y*c) for x,y in q]);P=cv2.getPerspectiveTransform(np.float32([[0,0],[1080,0],[1080,1080],[0,1080]]),q)
    src=SG if h>400 else cv2.GaussianBlur(SG,(0,0),max(.3,250/h));t=cv2.warpPerspective(src,P,(W,Hh),flags=1);m=cv2.warpPerspective(AL,P,(W,Hh),flags=1)
    sh=cv2.GaussianBlur(cv2.warpAffine(m,np.float32([[1,0,h*.03],[0,1,h*.07]]),(W,Hh)),(0,0),max(2,h*.05));im*=(1-.55*sh)[...,None];return im*(1-m[...,None])+t*.97*m[...,None],m
def zm(im,z,cx=540,cy=820):return cv2.warpAffine(im,np.float32([[z,0,cx*(1-z)],[0,z,cy*(1-z)]]),(W,Hh),flags=1,borderMode=2)

I=lambda t,K:float(np.interp(t,*zip(*K)))
def sm(t,K):                                                 # smooth interpolation between poses
    for(a,p),(b,q) in zip(K,K[1:]):
        if t<=b:u=np.clip((t-a)/(b-a),0,1);u=u*u*(3-2*u);return p+(q-p)*u
    return K[-1][1]
SRC=[(0,12),(1.0,46),(1.7,66),(2.2,83),(2.6,97),(3.0,111),(3.25,120),(3.45,128),(3.6,137),(3.72,148),(3.82,160),(3.9,166),(3.96,172),(4.0,177),(4.1,178)]   # closing speed keeps rising
ZOOM=[(0,1.12),(1.8,1.12),(2.6,1.15),(3.2,1.2),(3.6,1.27),(3.8,1.42),(3.9,1.62),(4.0,1.9),(4.1,1.9)]
ROLL=[(0,-2),(.9,3.5),(1.7,1),(2.25,0),(2.7,-15),(3.08,16),(3.4,-17),(3.64,11),(3.84,-5),(4.0,0),(4.2,0)]      # lean, over-correct, panic
SIDE=[(0,10),(.9,-30),(1.7,0),(2.25,0),(2.7,150),(3.08,-170),(3.4,150),(3.64,-80),(3.85,0),(4.2,0)]
DIP=[(0,0),(2.55,0),(2.85,55),(3.4,75),(3.8,120),(4.0,150),(4.2,150)]                                          # hard braking: nose dives
FEAR=[(0,.12),(2.2,.15),(2.6,.45),(3.3,.8),(3.8,1),(4.2,1)]
def shot(t,tj):
    f=I(t,SRC);im,m=layer(f);F=I(t,FEAR);sx=F*(13*np.sin(tj*71)+8*np.sin(tj*127));sy=F*(12*np.cos(tj*83)+7*np.sin(tj*139));r=sm(t,ROLL);cx,cy=(tr(max(f,24))[0]*Z,tr(max(f,24))[1]*Z)
    M=cv2.getRotationMatrix2D((cx,cy),-r,I(t,ZOOM));lock=np.clip((t-3.5)/.4,0,1);M[:,2]+=[(540-cx)*lock+sm(t,SIDE)+sx,(880-cy)*lock-sm(t,DIP)*.7+sy]
    im=cv2.warpAffine(im,M,(W,Hh),flags=1,borderMode=2);m=cv2.warpAffine(m,M,(W,Hh))
    wob=F*np.clip((t-2.55)*2,0,1)*2.2*np.sin(tj*58);G=cv2.getRotationMatrix2D((540,1950),r*.7+wob,1.07+.05*np.clip((t-2.6)/1.4,0,1));G[:,2]+=[-sm(t,SIDE)*.42-sx*.7,30+sm(t,DIP)*.55-sy*.8]
    return im,m,cv2.warpAffine(med,G,(W,Hh),flags=1,borderMode=2),cv2.warpAffine(BA,G,(W,Hh)),f
for n in range(int(sys.argv[1]),96,4):
    t0=n/24;x=I(t0,[(0,0),(1.3,.3),(2.0,.55),(2.7,.87),(3.1,1.15),(3.7,1.6),(4.0,1.83)]);u=x/1.83;NS=3 if t0<2.6 else 4
    L=[shot(t0+(j/NS)*(1/24)*.55,t0) for j in range(NS)];f=L[0][4];mk=np.mean([l[1] for l in L],0);im=np.mean([l[0] for l in L],0)
    amt=.05+.17*u**1.6;rb=np.mean([zm(im,1+amt*j/13) for j in range(14)],0);mm=np.clip((R-.26)/.6,0,1)[...,None]*(1-.88*mk[...,None]);im=im*(1-mm)+rb*mm      # the world streaks, the bike stays sharp
    if t0>2.1:
        g=np.clip(im.min(2)-205,0,60)*np.clip(1-abs(Y-930)/620,0,1)*(1-np.clip((t0-3.75)/.12,0,1))*(1-np.clip(cv2.GaussianBlur(mk.astype('f4'),(0,0),12)*1.6,0,1));fl=np.clip((np.sin(t0*21)>0)*.5+.6,0,1.1)   # driver flashing the high beams
        s_=cv2.resize(g.astype('f4'),(270,480));q=cv2.GaussianBlur(s_,(0,0),70,sigmaY=2)*5+cv2.GaussianBlur(s_,(0,0),16)*2.2;q=cv2.resize(q,(W,Hh))[...,None];im=im+np.minimum(q*np.float32([1.15,1,.9])*min(1,(t0-2.1)/.6)*fl,125)*(1-.72*mk[...,None])
    ba=np.mean([l[3] for l in L],0)*(1-mk*np.clip((f-163)/3,0,1));bk=np.mean([l[2] for l in L],0);lit=1+.35*u*np.clip(1-(Y-1150)/500,0,1);im=im*(1-ba[...,None])+bk*lit[...,None]*ba[...,None]
    c=.003+.013*u**3;b_,g_,r_=cv2.split(im.clip(0,255).astype('f4'));im=cv2.merge([zm(b_,1.015-c),zm(g_,1.015),zm(r_,1.015+c)])
    im=(im-118)*(1.06+.07*u)+116;im*=(1-np.clip((R-.6)/.9,0,1)*(.36+.3*u))[...,None];p=np.clip((R-.6)/.8,0,1)*np.clip((t0-2.7)/1.2,0,1)*(.55+.45*np.sin(t0*17))*(1-.8*mk);im[...,2]+=p*95;im[...,0]-=p*18
    cv2.imwrite(f'hk/{n:04d}.jpg',im.clip(0,255).astype('uint8'),[1,94])
