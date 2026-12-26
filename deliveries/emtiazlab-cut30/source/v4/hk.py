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
@functools.lru_cache(16)
def fr(i):
    im=cv2.resize(cv2.imread(f'../h/c0/{i:03d}.jpg'),(W,Hh),interpolation=4).astype('f4');im=im*1.4-cv2.GaussianBlur(im,(0,0),2.2)*.4;m=np.zeros((Hh,W),'f4')
    if i>=24:
        cx,cy,s=tr(i);cx*=Z;cy*=Z;h=s*Z/2;fly=np.clip((i-163)/8,0,1);w=np.radians(2.2*np.sin(i*.55)-7*fly*np.clip((180-i)/9,0,1));c,k=np.cos(w),np.sin(w);b=1+.05*np.sin(i*.8)*fly
        q=[(-h*b,-h*(1-.05*fly)),(h,-h),(h*b,h*(1+.04*fly)),(-h,h)];q=np.float32([(cx+x*c-y*k,cy+x*k+y*c) for x,y in q]);P=cv2.getPerspectiveTransform(np.float32([[0,0],[1080,0],[1080,1080],[0,1080]]),q)
        src=SG if h>400 else cv2.GaussianBlur(SG,(0,0),max(.3,250/h));t=cv2.warpPerspective(src,P,(W,Hh),flags=1);m=cv2.warpPerspective(AL,P,(W,Hh),flags=1)
        sh=cv2.GaussianBlur(cv2.warpAffine(m,np.float32([[1,0,h*.03],[0,1,h*.07]]),(W,Hh)),(0,0),max(2,h*.05));im*=(1-.55*sh)[...,None];im=im*(1-m[...,None])+t*.97*m[...,None]
    return im,m
H=[(0,1.5),(.45,3.3),(.85,5.2),(1.15,6.1),(1.6,6.85),(1.83,7.42)];hh=lambda x:np.interp(x,*zip(*H))*24+1
def zm(im,z,cx=540,cy=820):return cv2.warpAffine(im,np.float32([[z,0,cx*(1-z)],[0,z,cy*(1-z)]]),(W,Hh),flags=1,borderMode=2)
RT=[(0,.45),(1.3,2.7),(2.0,3.95),(2.7,5.3),(3.1,6.1),(3.7,6.85),(4.0,7.42)];VT=[(0,0),(1.3,.3),(2.0,.55),(2.7,.87),(3.1,1.15),(3.7,1.6),(4.0,1.83)]
for n in range(int(sys.argv[1]),96,4):
    t_=n/24;x=float(np.interp(t_,*zip(*VT)));s,e_=[np.interp(q_,*zip(*RT))*24+1 for q_ in(t_,t_+1/24)];q=max(1,round(e_-s));fs=[fr(min(179,round(s+(e_-s)*j/q))) for j in range(q)];im=np.mean([f[0] for f in fs],0);mk=np.mean([f[1] for f in fs],0)
    u=x/HIT;z=1.05+.16*max(0,(u-.35)/.65)**2;a=5+15*u*u;dx=a*np.sin(t_*53)+a*.5*np.sin(t_*83);dy=a*.7*np.cos(t_*61);M=cv2.getRotationMatrix2D((540,800),.5*u*np.sin(t_*41),z);M[:,2]+=[dx,dy];im=cv2.warpAffine(im,M,(W,Hh),flags=2,borderMode=2).clip(0,255);mk=cv2.warpAffine(mk.astype('f4'),M,(W,Hh))
    v=max(.2 if x<.8 else 0,u**2);slow=np.exp(-((x-1.4)/.16)**2);amt=.17*v*(1-.75*slow)+.03;rb=np.mean([zm(im,1+amt*j/13) for j in range(14)],0);mm=np.clip((R-.36)/.65,0,1)[...,None]**1.1*(1-.85*mk[...,None]*(x<1.7));im=im*(1-mm)+rb*mm
    if x>.7:
        g=np.clip(im.min(2)-205,0,60)*np.clip(1-abs(Y-960)/620,0,1)*(1-np.clip((x-1.6)/.12,0,1))*(1-np.clip(cv2.GaussianBlur(mk,(0,0),12)*1.6,0,1));s_=cv2.resize(g,(270,480));fl=cv2.GaussianBlur(s_,(0,0),70,sigmaY=2)*5+cv2.GaussianBlur(s_,(0,0),16)*2;fl=cv2.resize(fl,(W,Hh))[...,None];im+=np.minimum(fl*np.float32([1.15,1,.9])*min(1,(x-.7)/.4),120)*(1-.72*mk[...,None])
    c=.004+.013*u**3+.004*slow;b_,g_,r_=cv2.split(im.astype('f4'));im=cv2.merge([zm(b_,1.02-c),zm(g_,1.02),zm(r_,1.02+c)])
    im=(im-118)*(1.05+.07*u)+115;im*=(1-np.clip((R-.6)/.9,0,1)*(.38+.3*u))[...,None];p=np.clip((R-.6)/.8,0,1)*(.5*slow+1.0*max(0,u-.8)*(1-mk));im[...,2]+=p*95;im[...,0]-=p*18
    cv2.imwrite(f'hk/{n:04d}.jpg',im.clip(0,255).astype('uint8'),[1,94])
