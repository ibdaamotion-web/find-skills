import cv2,sys,numpy as np,functools
from tl import *
cv2.setNumThreads(1);k=int(sys.argv[1]);N={2:120,7:120}
@functools.lru_cache(8)
def fr(c,i):return cv2.imread(f'c{c}/{min(max(i,1),N.get(c,96)):03d}.jpg')
@functools.lru_cache(4)
def flow(c,i):
    g=[cv2.cvtColor(cv2.resize(fr(c,j),(540,960),interpolation=3),6) for j in(i,i+1)];d=cv2.DISOpticalFlow_create(1);return [cv2.resize(d.calc(a,b,None),(1080,1920))*2 for a,b in((g[0],g[1]),(g[1],g[0]))]
Y,X=np.mgrid[:1920,:1080].astype('f4')
def get(c,T,warp):
    s=src(c,T)*24+1;i=int(s);f=s-i
    if not warp or f<.08 or f>.92:return fr(c,round(s))
    a,b=flow(c,i);A=cv2.remap(fr(c,i),X-a[...,0]*f,Y-a[...,1]*f,1,borderMode=1);B=cv2.remap(fr(c,i+1),X-b[...,0]*(1-f),Y-b[...,1]*(1-f),1,borderMode=1);return cv2.addWeighted(A,1-f,B,f,0)
def warp(c,T):return (c==1 and 1<T<3.9) or (c==3 and 9.2<T<12.1)
for n in range(k,611,4):
    T=n/24;cs=[c for c in range(1,8) if SEG[c][0][0]<=T<SEG[c][-1][0]+1e-6 and not(c==7 and T<22.7)];c=cs[-1];im=get(c,T,warp(c,T))
    if c<7 and c>1:                                       # short dissolve over the covered frames
        d=T-SEG[c][0][0];w={2:3,3:3,4:3,5:4,6:3}[c]
        if d*24<w: im=cv2.addWeighted(get(c-1,SEG[c][0][0]+d,False),1-(d*24+1)/(w+1),im,(d*24+1)/(w+1),0)
    cv2.imwrite(f'base/{n:04d}.jpg',im,[1,94])
    if 22.15<=T<22.75: cv2.imwrite(f'b7/{n:04d}.jpg',get(7,T,False),[1,94])
