import cv2,numpy as np
S=np.stack([cv2.imread(f'../h/c0/{i:03d}.jpg') for i in range(8,150,7)]);med=np.median(S,0).astype('uint8');sd=S.astype('f4').std(0).mean(2)
cv2.imwrite('med.png',med);m=np.full((1280,720),cv2.GC_BGD,'uint8')
P=lambda pts,v:cv2.fillPoly(m,[np.array(pts,'i4')],v)
P([(0,790),(130,860),(200,850),(250,770),(360,740),(470,770),(520,850),(590,860),(720,790),(720,1279),(0,1279)],cv2.GC_PR_BGD)
m[(sd<9)&(m==cv2.GC_PR_BGD)]=cv2.GC_PR_FGD
P([(205,872),(262,785),(360,758),(458,785),(515,872),(500,960),(560,1279),(170,1279),(225,960)],cv2.GC_FGD)
b=np.zeros((1,65));f=b.copy();cv2.grabCut(med,m,None,b,f,6,cv2.GC_INIT_WITH_MASK);a=np.isin(m,(1,3)).astype('uint8')
a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((9,9)));n,l,s,_=cv2.connectedComponentsWithStats(a);a=np.isin(l,[k for k in range(1,n) if s[k,4]>1500]).astype('uint8')
cv2.imwrite('bikem.png',a*255);v=med.copy();v[a==0]=(v[a==0]*.25+np.array([180,0,180])*.75);cv2.imwrite('bv.jpg',np.hstack([med,v])[660:])
