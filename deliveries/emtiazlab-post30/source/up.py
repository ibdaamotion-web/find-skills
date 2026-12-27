import numpy as np,onnxruntime as ort,sys
from PIL import Image
k=int(sys.argv[1]);a=np.asarray(Image.open('in.png').convert('RGB'),np.float32)/255;H,W,_=a.shape;o=ort.SessionOptions();o.intra_op_num_threads=1;s=ort.InferenceSession('../m/sr.onnx',o);nm=s.get_inputs()[0].name;T=128
y0,y1=[(0,400),(368,784),(752,1168),(1136,1536)][k];a=a[y0:y1];h=y1-y0;out=np.zeros((h*4,W*4,3),'f4');wt=np.zeros((h*4,W*4,1),'f4');r=np.minimum(np.arange(512)+1,np.arange(512,0,-1));w=np.minimum(np.outer(r,r)**.5,32)[...,None]
for y in sorted({min(y,h-T) for y in range(0,h,112)}):
    for x in sorted({min(x,W-T) for x in range(0,W,112)}):
        q=s.run(None,{nm:a[y:y+T,x:x+T].transpose(2,0,1)[None]})[0][0].transpose(1,2,0);out[y*4:y*4+512,x*4:x*4+512]+=q*w;wt[y*4:y*4+512,x*4:x*4+512]+=w
Image.fromarray(((out/wt).clip(0,1)*255).astype('uint8')).resize((W*2,h*2),3).save(f'u{k}.png')
