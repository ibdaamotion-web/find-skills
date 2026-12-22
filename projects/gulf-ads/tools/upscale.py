# x4 Real-ESRGAN by tiles, flat tiles are skipped; optional 4th arg = divide the result
import onnxruntime as o, numpy as np, sys, time, os
from PIL import Image
if os.path.exists(sys.argv[3]): sys.exit(print('exists'))
q=o.SessionOptions(); q.intra_op_num_threads=2
s=o.InferenceSession(sys.argv[1],q); i=s.get_inputs()[0]; src=Image.open(sys.argv[2]).convert('RGB')
im=np.asarray(src).astype(np.float32)/255; H,Wd,_=im.shape; P=16; S=256-2*P
pad=np.pad(im,((P,256),(P,256),(0,0)),'reflect'); out=np.zeros((H*4+1024,Wd*4+1024,3),np.uint8); out[:H*4,:Wd*4]=np.asarray(src.resize((Wd*4,H*4),3)); t=time.time(); n=k=0
nchw=i.shape[1]==3
for y in range(0,H,S):
    for x in range(0,Wd,S):
        a=pad[y:y+256,x:x+256]; n+=1
        if a.reshape(-1,3).std(0).max()<.012: k+=1; continue
        a=a[None]; a=a.transpose(0,3,1,2) if nchw else a
        r=s.run(None,{i.name:a.copy()})[0][0]; r=r.transpose(1,2,0) if r.shape[0]==3 else r
        if r.max()>8: r=r/255
        out[y*4:y*4+S*4,x*4:x*4+S*4]=(np.clip(r,0,1)*255+.5).astype(np.uint8)[P*4:-P*4,P*4:-P*4]
d=int(sys.argv[4]) if len(sys.argv)>4 else 1; R=Image.fromarray(out[:H*4,:Wd*4])
if d>1: R=R.resize((Wd*4//d,H*4//d),Image.LANCZOS)
R.save(sys.argv[3]); print('done',sys.argv[2],round(time.time()-t),'s skipped',k,'/',n)
