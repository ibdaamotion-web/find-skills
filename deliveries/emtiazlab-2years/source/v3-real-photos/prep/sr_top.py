import numpy as np,onnxruntime as ort,time,sys
from PIL import Image
S='/tmp/claude-0/s/322451977111/scratchpad/'
im=None
o=ort.SessionOptions();o.intra_op_num_threads=2;ss=ort.InferenceSession(S+'m/sr.onnx',o);nm=ss.get_inputs()[0].name
X=[3,421,840];Y=[3,421,838]
B=dict(tube1=(170,15,265,405),empty=(580,35,680,405),drop=(955,60,1142,358),cake=(430,460,832,795),gift=(885,445,1220,800),cal=(45,845,385,1215),heart=(465,880,792,1190),conf=(842,840,1250,1235))
def up(p):
    a=np.asarray(p,np.float32)/255;h,w,_=a.shape;T=128;st=112;H=max(h,T);Wd=max(w,T);a=np.pad(a,((0,H-h),(0,Wd-w),(0,0)),'edge')
    out=np.zeros((H*4,Wd*4,3));wt=np.zeros((H*4,Wd*4,1));r=np.minimum(np.arange(T*4)+1,np.arange(T*4,0,-1));k=np.minimum(np.outer(r,r)**.5,32)[...,None]
    ys=sorted({min(y,H-T) for y in range(0,H,st)});xs=sorted({min(x,Wd-T) for x in range(0,Wd,st)})
    for y in ys:
        for x in xs:
            q=ss.run(None,{nm:a[y:y+T,x:x+T].transpose(2,0,1)[None]})[0][0].transpose(1,2,0)[:T*4,:T*4];out[y*4:y*4+T*4,x*4:x*4+T*4]+=q*k;wt[y*4:y*4+T*4,x*4:x*4+T*4]+=k
    return Image.fromarray((out/wt).clip(0,1).__mul__(255).astype('uint8')).crop((0,0,w*4,h*4))
for n in sys.argv[1:]:
    t=time.time();q=Image.open(S+f'v3/a/{n}.png').crop((0,0,320,576));g=np.asarray(q)[...,:3];r=up(Image.fromarray(g)).resize((640,1152),1).convert('RGBA');r.putalpha(q.getchannel('A').resize((640,1152),3));r.save(S+f'v3/a/{n}_hi.png');print(n,round(time.time()-t,1),flush=True)
