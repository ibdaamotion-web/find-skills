import cv2,json,numpy as np
g=lambda c,i:cv2.imread(f'c{c}/{i:03d}.jpg',0)
# lab: camera motion relative to frame 50
M=np.eye(3);L={50:M[:2].tolist()}
def step(a,b):
    p=cv2.goodFeaturesToTrack(a,500,.01,12);q,s,_=cv2.calcOpticalFlowPyrLK(a,b,p,None,winSize=(31,31),maxLevel=5);r,_2,_3=cv2.calcOpticalFlowPyrLK(b,a,q,None,winSize=(31,31),maxLevel=5);ok=(np.abs(p-r).reshape(-1,2).max(1)<1.5)&(s[:,0]==1);A,inl=cv2.estimateAffinePartial2D(p[ok],q[ok],ransacReprojThreshold=4);return np.vstack([A,[0,0,1]]),int(inl.sum()),int(ok.sum())
for i in range(50,82):
    try:
        S,n,o=step(g(3,i),g(3,i+1));M=S@M;L[i+1]=M[:2].tolist();print(i+1,n,o,round(np.hypot(S[0,0],S[1,0]),4),S[:2,2].round(1),end=' | ')
    except Exception as e: print(i,'fail');break
M=np.eye(3)
for i in range(50,28,-1):
    S,n,o=step(g(3,i),g(3,i-1));M=S@M;L[i-1]=M[:2].tolist()
# clock: white disc
C={}
for i in range(54,97):
    im=cv2.imread(f'c6/{i:03d}.jpg').astype(int);w=((im.min(2)>150)).astype('uint8');w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,np.ones((41,41)));k=max(cv2.findContours(w,0,1)[0],key=cv2.contourArea)[:,0,:];k=k[(k[:,0]>6)&(k[:,0]<1073)&(k[:,1]>6)&(k[:,1]<1913)]
    if len(k)<30:continue
    A=np.c_[2*k,np.ones(len(k))];s=np.linalg.lstsq(A,(k**2).sum(1),rcond=None)[0];C[i]=[s[0],s[1],float(np.sqrt(s[2]+s[0]**2+s[1]**2))]
print('\nclock',{i:[round(v) for v in x] for i,x in C.items() if i%3==0});json.dump({'lab':L,'clock':C},open('trk.json','w'))
print('red',cv2.imread('c7/112.jpg').reshape(-1,3).mean(0)[::-1])
