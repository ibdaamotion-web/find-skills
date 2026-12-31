import cv2,numpy as np,onnxruntime as ort,time,sys
s=ort.InferenceSession('up.onnx');i=s.get_inputs()[0];print(i.name,i.shape,flush=True)
for k in sys.argv[1:]:
    t=time.time();c=cv2.imread(k+'_c.png');h,w=c.shape[:2];T,P=128,12
    fixed=isinstance(i.shape[2],int);S=i.shape[2] if fixed else 256;st=S-2*P
    p=cv2.copyMakeBorder(c,P,S,P,S,cv2.BORDER_REPLICATE);out=np.zeros((h*4+S*4,w*4+S*4,3),np.float32)
    for y in range(0,h,st):
        for x in range(0,w,st):
            q=p[y:y+S,x:x+S][...,::-1].astype(np.float32)/255
            o=s.run(None,{i.name:q.transpose(2,0,1)[None]})[0][0].transpose(1,2,0)
            out[y*4:(y+st)*4,x*4:(x+st)*4]=o[P*4:(S-P)*4,P*4:(S-P)*4][:out[y*4:(y+st)*4].shape[0]]
    o=out[:h*4,:w*4,::-1].clip(0,1)*255
    b=cv2.resize(c,(w*4,h*4),interpolation=cv2.INTER_LANCZOS4).astype(np.float32);o=o*.38+b*.62;g=cv2.GaussianBlur(o,(0,0),3);o=(o+(o-g)*.45+cv2.GaussianBlur(np.random.default_rng(3).normal(0,1,o.shape[:2]).astype(np.float32),(0,0),1.1)[...,None]*5).clip(0,255)
    a=cv2.imread(k+'_a.png',0).astype(np.float32)/255;a=np.clip((a-.06)/.88,0,1)
    B=np.median(c[:12].reshape(-1,3),0);f=(o-(1-a[...,None])*B)/np.maximum(a[...,None],.15)
    f=np.where(a[...,None]>.98,o,f).clip(0,255);r=np.dstack([f,a*255]).astype(np.uint8)
    ys,xs=np.where(a>.1);r=r[ys.min():ys.max()+1,xs.min():xs.max()+1];cv2.imwrite(k+'.png',r);print(k,r.shape,round(time.time()-t,1),flush=True)
