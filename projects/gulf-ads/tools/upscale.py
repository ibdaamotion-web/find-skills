import onnxruntime as o, numpy as np, sys, time
from PIL import Image
s=o.InferenceSession(sys.argv[1]); i=s.get_inputs()[0]; print(i.name,i.shape,i.type,s.get_outputs()[0].shape,flush=True)
im=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32)/255; H,Wd,_=im.shape; P=16; S=256-2*P
pad=np.pad(im,((P,256),(P,256),(0,0)),'reflect'); out=np.zeros((H*4+1024,Wd*4+1024,3),np.uint8); t=time.time(); n=0
nchw=i.shape[1]==3
for y in range(0,H,S):
    for x in range(0,Wd,S):
        a=pad[y:y+256,x:x+256][None]; a=a.transpose(0,3,1,2) if nchw else a
        r=s.run(None,{i.name:a.copy()})[0][0]; r=r.transpose(1,2,0) if r.shape[0]==3 else r
        if r.max()>8: r=r/255
        r=(np.clip(r,0,1)*255+.5).astype(np.uint8)[P*4:-P*4,P*4:-P*4]; out[y*4:y*4+S*4,x*4:x*4+S*4]=r; n+=1
        if n==1: print('tile s',time.time()-t,flush=True)
Image.fromarray(out[:H*4,:Wd*4]).save(sys.argv[3]); print('done',time.time()-t)
