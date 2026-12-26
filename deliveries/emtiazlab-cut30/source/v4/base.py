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
    if x<RIP-.05 or T>25.5:continue
    cs=[c for c in range(1,8) if SEG[c][0][0]<=T<SEG[c][-1][0]+1e-6 and not(c==7 and T<22.7)]
    c=cs[-1] if cs else 7;im=get(c,x,wp(c,T))
    if 1<c<7:
        w={2:3,3:3,4:3,5:4,6:3}[c];x0=inv(SEG[c][0][0]);d=(x-x0)*24
        if d<w:im=cv2.addWeighted(get(c-1,x,False),1-(d+1)/(w+1),im,(d+1)/(w+1),0)
    cv2.imwrite(f'base/{n:04d}.jpg',im,[1,94])
    if 22.15<=T<22.75:cv2.imwrite(f'b7/{n:04d}.jpg',get(7,x,False),[1,94])
