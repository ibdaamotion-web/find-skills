import cv2,sys,numpy as np,functools
from tl import *
from tm import *
cv2.setNumThreads(1);k=int(sys.argv[1]);N={2:120,7:120,0:192}
@functools.lru_cache(12)
def fr(c,i):return cv2.imread(f'c{c}/{min(max(i,1),N.get(c,96)):03d}.jpg')
Y,X=np.mgrid[:1920,:1080].astype('f4')
@functools.lru_cache(4)
def flow(c,i):
    g=[cv2.cvtColor(cv2.resize(fr(c,j),(540,960),interpolation=3),6) for j in(i,i+1)];d=cv2.DISOpticalFlow_create(1);return [cv2.resize(d.calc(a,b,None),(1080,1920))*2 for a,b in((g[0],g[1]),(g[1],g[0]))]
def sub(c,s):
    i=int(s);f=s-i;a,b=flow(c,i);return cv2.addWeighted(cv2.remap(fr(c,i),X-a[...,0]*f,Y-a[...,1]*f,1,borderMode=1),1-f,cv2.remap(fr(c,i+1),X-b[...,0]*(1-f),Y-b[...,1]*(1-f),1,borderMode=1),f,0)
def get(c,x,warp):
    T=m(x);s=src(c,T)*24+1;st=src(c,m(x+1/24))*24+1-s
    if st>1.9 and c==1 and s+st<95: return np.mean([sub(c,s+st*j/12).astype('f4') for j in range(12)],0).astype('uint8')
    if st>1.9: return np.mean([fr(c,round(s+st*j/(int(st)+1))).astype('f4') for j in range(int(st)+1)],0).astype('uint8')
    i=int(s);f=s-i
    if not warp or f<.08 or f>.92:return fr(c,round(s))
    a,b=flow(c,i);A=cv2.remap(fr(c,i),X-a[...,0]*f,Y-a[...,1]*f,1,borderMode=1);B=cv2.remap(fr(c,i+1),X-b[...,0]*(1-f),Y-b[...,1]*(1-f),1,borderMode=1);return cv2.addWeighted(A,1-f,B,f,0)
wp=lambda c,T:(c==1 and 1<T<3.9) or (c==3 and 9.2<T<12.1)
for n in range(k,int(D*24)+1,4):
    x=n/24;T=m(x)
    if x<RIP-.05 or T>(25.5 if len(sys.argv)<3 else 5.1):continue
    cs=[c for c in range(1,8) if SEG[c][0][0]<=T<SEG[c][-1][0]+1e-6 and not(c==7 and T<22.7)]
    c=cs[-1] if cs else 7;im=get(c,x,wp(c,T))
    if 1<c<7:
        w={2:3,3:3,4:3,5:4,6:3}[c];x0=inv(SEG[c][0][0]);d=(x-x0)*24
        if d<w:im=cv2.addWeighted(get(c-1,x,False),1-(d+1)/(w+1),im,(d+1)/(w+1),0)
    cv2.imwrite(f'base/{n:04d}.jpg',im,[1,94])
    if 22.15<=T<22.75:cv2.imwrite(f'b7/{n:04d}.jpg',get(7,x,False),[1,94])
# hook: speed ramp, shutter blur, shake that grows until the hit
H=[(0,1.5),(.45,3.3),(.85,5.2),(1.15,6.1),(1.6,6.85),(1.83,7.42)]
h=lambda x:np.interp(x,*zip(*H))*24+1
for n in range(k,int(HIT*24)+1 if len(sys.argv)<3 else 0,4):
    x=n/24;s=h(x);e=h(x+1/24);q=max(1,round(e-s));im=np.mean([fr(0,min(178,round(s+(e-s)*j/q))).astype('f4') for j in range(q)],0).astype('uint8')
    im=cv2.resize(im,(1080,1920),interpolation=4);im=cv2.addWeighted(im,1.45,cv2.GaussianBlur(im,(0,0),2.2),-.45,0)
    u=x/HIT;z=1.05+.16*max(0,(u-.35)/.65)**2;a=5+15*u*u;dx=a*np.sin(x*61)+a*.5*np.sin(x*97);dy=a*.7*np.cos(x*73);r=.5*u*np.sin(x*53)
    M=cv2.getRotationMatrix2D((540,800),r,z);M[:,2]+=[dx,dy];cv2.imwrite(f'hk/{n:04d}.jpg',cv2.warpAffine(im,M,(1080,1920),flags=2,borderMode=2),[1,94])
if k==0:
    p=fr(1,62)[760:1400,240:600];p=cv2.resize(p,(1080,1920),interpolation=2).astype('f4');p=(p-p.mean())*1.3+240;p+=np.random.default_rng(3).normal(0,2.2,(1920,1080,1));cv2.imwrite('a/paper.jpg',p.clip(0,255).astype('uint8'),[1,93])
