import cv2,sys,numpy as np,functools
from tm import *
src=lambda c,x:float(np.interp(x,*zip(*SX[c])))
cv2.setNumThreads(1);k=int(sys.argv[1]);N={2:120,7:120,0:192}
@functools.lru_cache(12)
def fr(c,i):return cv2.imread(f'c{c}/{min(max(i,1),N.get(c,96)):03d}.jpg')
Y,X=np.mgrid[:1920,:1080].astype('f4')
@functools.lru_cache(4)
def flow(c,i):
    g=[cv2.cvtColor(cv2.resize(fr(c,j),(540,960),interpolation=3),6) for j in(i,i+1)];d=cv2.DISOpticalFlow_create(1);return [cv2.resize(d.calc(a,b,None),(1080,1920))*2 for a,b in((g[0],g[1]),(g[1],g[0]))]
LOG=open(f'fb{k}.txt','w')
def sub(c,s):
    i=int(s);f=s-i;a,b=flow(c,i);A=cv2.remap(fr(c,i),X-a[...,0]*f,Y-a[...,1]*f,1,borderMode=1);B=cv2.remap(fr(c,i+1),X-b[...,0]*(1-f),Y-b[...,1]*(1-f),1,borderMode=1)
    d=cv2.resize(cv2.absdiff(A,B).max(2),(135,240),interpolation=3)
    if (d>38).mean()>.006:LOG.write(f'{n} ');return fr(c,round(s))      # the two halves disagree: keep the real frame
    return cv2.addWeighted(A,1-f,B,f,0)
def get(c,x):
    s=src(c,x)*24+1;st=(src(c,x+1/24)-src(c,x))*24
    if st>1.7:return np.mean([fr(c,round(s+st*j/3)).astype('f4') for j in range(3)],0).astype('uint8')
    f=s-int(s)
    if st>1.3 or f<.12 or f>.88 or int(s)>=N.get(c,96):return fr(c,round(s))
    return sub(c,s)
X7=inv(22.7)
for n in range(k,int(D*24)+1,4):
    x=n/24;T=m(x)
    if x<RIP-.1 or T>25.5:continue
    cs=[c for c in range(1,8) if SX[c][0][0]<=x<=SX[c][-1][0] and not(c==7 and x<X7)];c=cs[-1] if cs else 7;im=get(c,x)
    if 1<c<7:
        w={2:3,3:4,4:3,5:4,6:4}[c];d=(x-SX[c][0][0])*24
        if d<w:im=cv2.addWeighted(get(c-1,x),1-(d+1)/(w+1),im,(d+1)/(w+1),0)
    cv2.imwrite(f'base/{n:04d}.jpg',im,[1,94])
    if 22.13<=T<22.75:cv2.imwrite(f'b7/{n:04d}.jpg',get(7,x),[1,94])
