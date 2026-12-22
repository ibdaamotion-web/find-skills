# subject cut-outs per frame (people: Robust Video Matting, objects: IS-Net) -> out/fg/<clip>/<frame>.webp
import sys,os,numpy as np,onnxruntime as o,time
from PIL import Image
S='/tmp/claude-0/s/710578207388/scratchpad/mod/'; q=o.SessionOptions(); q.intra_op_num_threads=2
def sv(c,i,rgb,a):
    os.makedirs(f'out/fg/{c}',exist_ok=True); Image.fromarray(np.dstack([rgb,(a*255).clip(0,255).astype(np.uint8)])).save(f'out/fg/{c}/{i:03d}.webp',quality=90,method=1)
for job in sys.argv[2:]:
    c,a,b=job.split(':'); a,b=int(a),int(b); t=time.time(); ld=lambda i:np.asarray(Image.open(f'out/fr/{c}/{i:03d}.jpg').resize((720,1280),Image.LANCZOS))
    if sys.argv[1]=='rvm':
        s=o.InferenceSession(S+'rvm.onnx',q); r=[np.zeros((1,1,1,1),np.float32)]*4
        for i in [a]*4+list(range(a,b)):
            im=ld(i); x=(im.astype(np.float32)/255).transpose(2,0,1)[None]
            fg,al,*r=s.run(None,dict(src=x,r1i=r[0],r2i=r[1],r3i=r[2],r4i=r[3],downsample_ratio=np.array([.4],np.float32)))
            al=al[0,0]; f=np.where(al[...,None]>.97,im,(fg[0].transpose(1,2,0)*255).clip(0,255)).astype(np.uint8); sv(c,i,f,np.clip(al*1.06-.03,0,1))
    else:
        s=o.InferenceSession(S+'isnet.onnx',q); n=s.get_inputs()[0].name
        for i in range(a,b):
            im=ld(i); x=(np.asarray(Image.fromarray(im).resize((1024,1024),2)).astype(np.float32)/255-.5).transpose(2,0,1)[None]
            m=s.run(None,{n:x})[0][0,0]; m=(m-m.min())/(m.max()-m.min()+1e-6); al=np.asarray(Image.fromarray(m).resize((720,1280),2)); sv(c,i,im,np.clip((al-.08)/.84,0,1))
    print(c,b-a,round(time.time()-t),'s',flush=True)
