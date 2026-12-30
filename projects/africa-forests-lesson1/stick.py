import cv2,numpy as np
def st(src,dst):
    a=cv2.imread(f"cut/{src}.png",-1).astype(np.float32);ys,xs=np.where(a[...,3]>10);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
    if src[-1]!="_" and src not in("ebony","rubber","cork","cedar"): cv2.imwrite(f"cut/{src}.png",a)
    P=26;A=cv2.copyMakeBorder(a[...,3]/255,P,P,P,P,cv2.BORDER_CONSTANT);C=cv2.copyMakeBorder(a[...,:3],P,P,P,P,cv2.BORDER_REPLICATE)
    o=cv2.GaussianBlur(cv2.dilate(A,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27))),(0,0),3);o=np.clip((o-.45)/.12,0,1)
    C=C*A[...,None]+np.float32([236,246,250])*(1-A[...,None]);cv2.imwrite(f"cut/{dst}.png",np.dstack([C,o*255]).clip(0,255).astype(np.uint8))
L=[("wolf","wolf_s"),("sheep","sheep_s"),("squirrel","squirrel_s"),("mouse","mouse_s"),("termite","termite_s"),("deadtree","deadtree_s"),("stump","stump_s"),("elephant","elephant_s"),("ebony","ebony"),("rubber","rubber"),("cork","cork"),("cedar","cedar"),("orange_","orange_s"),("grape_","grape_s"),("fig_","fig_s"),("cacao_","cacao_s"),("mango_","mango_s")]
W=[]
for s,d in L:
    st(s,d);t=cv2.imread(f"cut/{d}.png",-1).astype(np.float32);h,w=t.shape[:2];k=290/max(h,w);t=cv2.resize(t,(int(w*k),int(h*k)),interpolation=3);b=np.full((300,300,3),(90,70,30),np.float32);h,w=t.shape[:2];b[:h,:w]=b[:h,:w]*(1-t[...,3:]/255)+t[...,:3]*t[...,3:]/255;W.append(b)
while len(W)%6:W.append(W[0]*0)
cv2.imwrite("sh.jpg",np.vstack([np.hstack(W[i:i+6]) for i in range(0,len(W),6)]))
