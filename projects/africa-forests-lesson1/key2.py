import cv2,numpy as np,sys
src,names=sys.argv[1],sys.argv[2].split(",")
im=cv2.imread(src)[...,:3].astype(np.float32); b,g,r=cv2.split(im); H,W=g.shape
m=np.minimum(r,b)-g
bg=(m>150).astype(np.uint8)
d=cv2.distanceTransform(1-bg,cv2.DIST_L2,5)
lim=np.full((H,W),5.,np.float32)
for k,nm in enumerate(names):
    y,x=k//4,k%4
    if nm in("sheep","wolf","squirrel","mouse","deadtree","stump","termite","elephant","egret","fish","rocks","mushroom"): lim[int(y*H/3)+(12 if y else 0):int((y+1)*H/3)+6,int(x*W/4)-(0 if x else 0):int((x+1)*W/4)]=16
a=np.clip(1-(m-25)/145,0,1); a[d>lim]=1
ex=np.clip(m,0,None)*(d<=lim); o=np.dstack([b-ex,g,r-ex])
leaf=(d<=6)&(g>r*1.04)&(b>g*.8); o[...,0]=np.where(leaf,g*.65,o[...,0]); o[...,2]=np.where(leaf,np.minimum(o[...,2],g*.95),o[...,2])
n,l,st,ce=cv2.connectedComponentsWithStats(cv2.dilate((a>.35).astype(np.uint8),np.ones((3,3))))
groups={}
for i in range(1,n):
    if st[i,4]<150: continue
    x,y=st[i,0]+st[i,2]/2,st[i,1]+st[i,3]/2; groups.setdefault((min(2,int(y/(H/3))),min(3,int(x/(W/4)))),[]).append(i)
tiles=[]
for k,nm in enumerate(names):
    ids=groups[(k//4,k%4)]; M=np.isin(l,ids); ys,xs=np.where(M); y0,y1,x0,x1=max(0,ys.min()-2),ys.max()+3,max(0,xs.min()-2),xs.max()+3
    al=(a*M)[y0:y1,x0:x1]; c=o[y0:y1,x0:x1]; al=np.clip((al-.3)/.65,0,1)
    w8=(al>.95).astype(np.float32); num=cv2.GaussianBlur(c*w8[...,None],(0,0),2.5); den=cv2.GaussianBlur(w8,(0,0),2.5)[...,None]
    c=np.where(al[...,None]>.95,c,np.where(den>1e-3,num/np.maximum(den,1e-3),c)).astype(np.float32)
    c=cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4); A=cv2.resize(al.astype(np.float32),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).clip(0,1)
    c=(c+.5*(c-cv2.GaussianBlur(c,(0,0),1.6))).clip(0,255); cv2.imwrite(f"cut/{nm}.png",np.dstack([c,A*255]).astype(np.uint8))
    P=26; A=cv2.copyMakeBorder(A,P,P,P,P,cv2.BORDER_CONSTANT); C=cv2.copyMakeBorder(c,P,P,P,P,cv2.BORDER_REPLICATE)
    q=cv2.GaussianBlur(cv2.dilate(A,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27))),(0,0),3); q=np.clip((q-.45)/.12,0,1)
    C=C*A[...,None]+np.float32([236,246,250])*(1-A[...,None]); t=np.dstack([C,q*255]).clip(0,255); cv2.imwrite(f"cut/{nm}_s.png",t.astype(np.uint8))
    t=t.astype(np.float32); f=390/max(t.shape[:2]); t=cv2.resize(t,None,fx=f,fy=f,interpolation=3); B=np.full((400,400,3),(90,70,30),np.float32); h,w=t.shape[:2]; B[:h,:w]=B[:h,:w]*(1-t[...,3:]/255)+t[...,:3]*t[...,3:]/255; tiles.append(B)
cv2.imwrite("sh.jpg",np.vstack([np.hstack(tiles[i:i+4]) for i in(0,4,8)]))
