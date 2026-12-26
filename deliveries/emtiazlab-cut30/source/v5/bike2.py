import cv2,numpy as np
med=cv2.imread('med.png');h=cv2.cvtColor(med,40);a=((h[...,2]<104)).astype('uint8');a[:862]=0
road=((h[...,2]>=104)&(h[...,1]>18)&(h[...,1]<60)).astype('uint8')
def P(p,v=1):cv2.fillPoly(a,[np.array(p,'i4')],v)
a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5)))
P([(0,838),(22,842),(45,868),(52,890),(40,915),(0,930)]);P([(642,858),(668,838),(720,840),(720,932),(680,926),(648,900)])
P([(202,868),(231,824),(261,789),(300,766),(345,757),(392,763),(430,780),(461,806),(485,840),(506,872),(500,905),(545,1000),(535,1075),(180,1000),(190,900)])
P([(535,990),(600,1000),(600,1075),(535,1065)]);P([(238,1010),(480,1010),(470,1120),(600,1290),(100,1290),(250,1120)])
P([(620,1015),(720,1010),(720,1230),(660,1130)]);P([(0,1010),(90,1012),(110,1060),(0,1190)])
n,l,s,_=cv2.connectedComponentsWithStats(a);a=np.isin(l,[k for k in range(1,n) if s[k,4]>1500]).astype('uint8')
n,l,s,_=cv2.connectedComponentsWithStats(1-a);
for k in range(1,n):
    if s[k,4]<900:a[l==k]=1
A=cv2.GaussianBlur(a.astype('f4'),(0,0),1.3);d=np.zeros((1280,720),'uint8');cv2.fillPoly(d,[np.array([(222,868),(258,806),(295,776),(345,763),(398,770),(437,795),(478,840),(500,872),(430,862),(360,856),(290,862)],'i4')],1);A*=1-.38*cv2.GaussianBlur(d.astype('f4'),(0,0),2)
np.savez_compressed('bike.npz',A=A.astype('f2'),a=a);v=med*A[...,None]+np.array([180,0,180])*(1-A[...,None]);cv2.imwrite('bv.jpg',v[700:])
