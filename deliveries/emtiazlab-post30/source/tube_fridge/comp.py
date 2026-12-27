import cv2,numpy as np,os
W,H=2160,2700
def src(f):
    if not os.path.exists('done'):return cv2.resize(cv2.imread(f+'.png'),None,fx=2,fy=2,interpolation=4).astype('f4')
    U=np.zeros((3072,2048,3),'f4');Y0=[0,368,752,1136];Y1=[400,784,1168,1536]
    for k in range(4):
        a=cv2.imread(f'{f}u{k}.png').astype('f4');s=Y0[k]*2+(16 if k else 0);e=Y1[k]*2-(16 if k<3 else 0);U[s:e]=a[s-Y0[k]*2:e-Y0[k]*2]
    return U
# --- tube: shorten it along its own axis
t=src('T');cut,dx=220,-27;top=cv2.warpAffine(t,np.float32([[1,0,dx*2],[0,1,cut*2]]),(2048,3072),borderMode=1)
yy=np.arange(3072)[:,None,None];seam=(870+cut)*2;w=np.clip((yy-seam)/36+.5,0,1);t2=top*(1-w)+t*w
S=.72;tx=2*(540-S*505);ty=2*(1212-S*1466)
q=cv2.resize(t2,(512,768),interpolation=3)                       # quarter size for the background model
yy,xx=np.mgrid[0:768,0:512].astype('f4');b_,g_,r_=q[...,0],q[...,1],q[...,2];ok=(yy>120)&(yy<560)&(b_>225)&(b_-r_>8)&(b_-r_<75)&(np.abs(cv2.Laplacian(cv2.cvtColor(q.astype('uint8'),6).astype('f4'),cv2.CV_32F))<4)
def basis(x,y):x=x/512-.5;y=y/768-.5;return np.stack([np.ones_like(x),x,y,x*x,x*y,y*y,x*x*y,x*y*y,x**3,y**3],-1)
P=np.linalg.lstsq(basis(xx[ok],yy[ok]),q[ok],rcond=None)[0]
# floor colour per row from the free side strips
fl=np.median(np.concatenate([t2[:,20:200],t2[:,1870:2030]],1),1);fl=np.stack([np.convolve(np.pad(fl[:,c],40,'edge'),np.ones(81)/81,'valid') for c in range(3)],1).astype('f4')
gx,gy=np.meshgrid(np.arange(W),np.arange(H));sx=(gx-tx)/S;sy=(gy-ty)/S
def model(sx,sy):
    m=(basis(np.clip(sx,0,2047)/4,np.clip(sy,430,3071)/4)@P).astype('f4');f=fl[np.clip(sy,0,3071).astype(int)];w=np.clip((sy-2080)/200,0,1)[...,None];return (m*(1-w)+f*w).astype('f4')
TX,TY=np.meshgrid(np.arange(2048,dtype='f4'),np.arange(3072,dtype='f4'));MM=model(TX,TY)
def key(D):return np.clip((cv2.GaussianBlur(np.abs(D).max(2),(0,0),1.5)-9)/14,0,1)
D1=top-MM;K1=key(D1);K1[:470]=0;K1[2444:]=0
D2=t-MM;K2=key(D2);K2[:2030]=0;K2=np.maximum(K2,np.clip((TY-2440)/120,0,1))
lay=MM+D1*K1[...,None];lay=lay*(1-K2[...,None])+t*K2[...,None]
ax=2*(571+(TY/2-860)*-.1257-3);tube=np.clip((190-np.abs(TX-ax))/16,0,1)*((TY>1690)&(TY<2760));t2=lay*(1-tube[...,None])+t2*tube[...,None]
BG=model(sx,sy)
# source column / row used for every output pixel: outside the picture borrow the confetti of the opposite side
L=sx<0;R=sx>=2047;up=sy<2470;cx=sx.copy();cy=sy.copy()
cx[L&up]=sx[L&up]+2048;cy[L&up]-=150;cx[R&up]=sx[R&up]-2048;cy[R&up]+=170
e=-sx;k=L&~up;cx[k]=np.where(e[k]<190,2047-e[k],np.clip(200-(e[k]-190),0,200));e=sx-2047;k=R&~up;cx[k]=np.where(e[k]<200,e[k],np.clip(1885+e[k]-200,1885,2047))
g2=((L&(cx<1862))|(R&(cx>220)))&(cy>2230)&up;C=cv2.remap(cv2.GaussianBlur(t2,(0,0),.5),cx.astype('f4'),cy.astype('f4'),cv2.INTER_LINEAR,borderMode=1);D=C-model(cx,cy)
hole=(L&~up&(sx<-385))|(R&~up&(sx-2047>360));far=(L|R)|(sy<2080);amp=np.abs(D).max(2);K=np.where(far,np.clip((cv2.GaussianBlur(amp,(0,0),1.5)-9)/14,0,1),1);K[cy<470]=0;K[hole]=0;K[g2]=0;ed=np.clip(np.minimum(sx,2047-sx)/110,0,1);K=np.where((L|R),K,np.maximum(np.clip((cv2.GaussianBlur(amp,(0,0),1.5)-9)/14,0,1),ed));K[(~(L|R))&(sy<470)]=0
edge=cv2.GaussianBlur((L|R).astype('f4'),(0,0),1);o=BG+D*K[...,None];cv2.imwrite('bgT.jpg',o.clip(0,255).astype('uint8'),[1,95])
# --- fridge: take out a plain band
f=src('F');a,b=1030*2,1200*2;g=np.concatenate([f[:a],f[b:]]);n=30;m=np.linspace(0,1,2*n)[:,None,None];g[a-n:a+n]=f[a-n:a+n]*(1-m)+f[b-n:b+n]*m
s=W/2048;o=cv2.warpAffine(g,np.float32([[s,0,0],[0,s,-28]]),(W,H),flags=1,borderMode=1);y=np.arange(H)[:,None,None];o*=1-.22*np.clip((640-y)/640,0,1);cv2.imwrite('bgF.jpg',o,[1,95])
