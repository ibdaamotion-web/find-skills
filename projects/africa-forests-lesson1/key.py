import cv2,numpy as np,glob
im=cv2.imread(glob.glob("/root/.claude/uploads/*/35ce39ea-image.png")[0]).astype(np.float32)
b,g,r=cv2.split(im)
# magenta-ness: min(r,b)-g
m=np.minimum(r,b)-g
a=np.clip(1-(m-25)/(170-25),0,1)
# despill
ex=np.clip(m,0,None); out=np.dstack([b-ex*(m>8),g,r-ex*(m>8)])
H,W=a.shape
solid=(a>0.35).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(cv2.dilate(solid,np.ones((5,5))))
names=["monkey","croc","leopard","python","mahogany","banana","pine","olive","goat","fox","gull","gorilla"]
big=[i for i in range(1,n) if st[i,4]>8000]
print(len(big))
cells={}
for i in big:
  x,y,w,h,_=st[i]; c=min(3,int((x+w/2)/(W/4))); q=min(2,int((y+h/2)/(H/3))); cells[(q,c)]=i
sheet=np.full((1200,1600,3),(90,60,20),np.float32)
for q_ in (1,):
  gg=out[...,1]; mm=(m>4)
  row=np.zeros_like(mm); row[330:695]=True
  g3=np.maximum(gg,0); z=row&((b>gg*.8)|mm); out[...,0]=np.where(z,np.minimum(out[...,0],gg*.7),out[...,0]); out[...,2]=np.where(z,np.minimum(out[...,2],gg*.95),out[...,2])
for k,nm in enumerate(names):
  i=cells[(k//4,k%4)]; x,y,w,h,_=st[i]; 
  aa=a*(l==i); p=2
  c=out[max(0,y-p):y+h+p,max(0,x-p):x+w+p]; al=aa[max(0,y-p):y+h+p,max(0,x-p):x+w+p]
  al=np.clip((al-0.3)/0.65,0,1)
  # bleed colour to edges
  w8=(al>0.95).astype(np.float32); num=cv2.GaussianBlur(c*w8[...,None],(0,0),2.5); den=cv2.GaussianBlur(w8,(0,0),2.5)[...,None]
  c=np.where(al[...,None]>0.95,c,np.where(den>1e-3,num/np.maximum(den,1e-3),c))
  c=cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4); al2=cv2.resize(al,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).clip(0,1)
  bl=cv2.GaussianBlur(c,(0,0),1.6); c=(c+0.5*(c-bl)).clip(0,255)
  cv2.imwrite(f"cut/{nm}.png",np.dstack([c,al2*255]).astype(np.uint8))
  # sticker version with white paper border
  P=26; A=cv2.copyMakeBorder(al2,P,P,P,P,cv2.BORDER_CONSTANT); C=cv2.copyMakeBorder(c,P,P,P,P,cv2.BORDER_REPLICATE)
  o=cv2.GaussianBlur(cv2.dilate(A,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27))),(0,0),3); o=np.clip((o-.45)/.12,0,1)
  C=C*A[...,None]+np.float32([236,246,250])*(1-A[...,None])
  cv2.imwrite(f"cut/{nm}_s.png",np.dstack([C,o*255]).clip(0,255).astype(np.uint8))
  t=cv2.resize(np.dstack([C,o*255]),(380,380)); yy,xx=(k//4)*400,(k%4)*400
  sheet[yy:yy+380,xx:xx+380]=sheet[yy:yy+380,xx:xx+380]*(1-t[...,3:]/255)+t[...,:3]*t[...,3:]/255
cv2.imwrite("sheet.jpg",sheet)
