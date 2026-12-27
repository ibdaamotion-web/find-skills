import cv2,numpy as np
# upscaled source (2x of input = 2048x3072)
U=np.zeros((3072,2048,3),'f4');Y0=[0,368,752,1136];Y1=[400,784,1168,1536]
for k in range(4):
    a=cv2.imread(f'u{k}.png').astype('f4');s=Y0[k]*2+(16 if k else 0);e=Y1[k]*2-(16 if k<3 else 0);U[s:e]=a[s-Y0[k]*2:e-Y0[k]*2]
im=cv2.imread('in.png').astype('f4');m=cv2.imread('m.png',0)
# clean plate
h=cv2.dilate(m,np.ones((17,17)))>0
for x in(394,539):h[440:800,x-62:x+62]=1
hsv=cv2.cvtColor(im.astype('uint8'),40);navy=(~h)&(hsv[...,0]>100)&(hsv[...,0]<125)&(im.max(2)<112)
row=np.zeros((1536,3))
for y in range(1536):
    q=im[y][navy[y]];row[y]=np.median(q,0) if len(q)>25 else row[y-1]
row=cv2.GaussianBlur(row[:,None].astype('f4'),(1,0),0,sigmaX=1,sigmaY=14) if 0 else np.stack([np.convolve(np.pad(row[:,c],110,'edge'),np.hanning(221)/np.hanning(221).sum(),'valid') for c in range(3)],1)
R=np.repeat(row[:,None],1024,1).astype('f4');k=(navy).astype('f4')[...,None];D=(im-R)*k
D=cv2.GaussianBlur(D,(0,0),70)/np.maximum(cv2.GaussianBlur(k,(0,0),70)[...,None],.02);F=R+np.clip(D,-14,14)+np.random.default_rng(1).normal(0,1.1,(1536,1024,1))
w=cv2.GaussianBlur(cv2.dilate(h.astype('f4'),np.ones((31,31))),(0,0),14)[...,None];w=np.maximum(w,h[...,None]*1.);bg=(im*(1-w)+F*w).astype('f4');cv2.imwrite('plate.jpg',bg)
W,H=2160,2700
def aff(a,s,tx,ty,**k):return cv2.warpAffine(a,np.float32([[s,0,tx],[0,s,ty]]),(W,H),flags=cv2.INTER_LINEAR if s>1 else cv2.INTER_AREA,**k)
B=aff(cv2.resize(bg,None,fx=2,fy=2,interpolation=4),W/2048,0,-40,borderMode=1)
S=.76;tx=2*(540-S*518);ty=2*(1196-S*1275)       # css px -> x2
C=aff(U,S,tx,ty,borderMode=1);M=cv2.resize(m.astype('f4')/255,None,fx=2,fy=2,interpolation=2);M=np.clip((cv2.GaussianBlur(M,(0,0),3)-.58)/.3,0,1);M=np.clip(aff(M,S,tx,ty)*1.15-.08,0,1)[...,None]
yy,xx=np.mgrid[0:H,0:W].astype('f4')
# flames: carry their light over as an added glow
G=np.zeros((H,W),'f4')
for x in(394,539):
    cx,cy=x*2*S+tx,530*2*S+ty;d=np.hypot((xx-cx)/150,(yy-cy)/170);G=np.maximum(G,np.clip(1.35-d*1.35,0,1))
base=aff(cv2.resize(bg,None,fx=2,fy=2),S,tx,ty,borderMode=1);O=B+np.clip(C-base,0,255)*(G**.8)[...,None]
# cake shadow behind + warm halo
sh=cv2.GaussianBlur(M[...,0],(0,0),60);sh=np.roll(sh,50,0);O*=(1-.35*sh)[...,None]
O=O*(1-M)+C*M
# darken the top for the copy, vignette
O*=(1-.18*np.clip((1000-yy)/1000,0,1))[...,None];d=np.hypot((xx-W/2)/W,(yy-H*.55)/H);O*=(1-.35*np.clip((d-.42)/.35,0,1))[...,None]
cv2.imwrite('bg.jpg',O.clip(0,255).astype('uint8'),[1,95])
