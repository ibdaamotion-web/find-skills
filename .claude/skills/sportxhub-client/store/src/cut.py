import cv2,numpy as np,onnxruntime as ort,time,sys
U='/root/.claude/uploads/079e9aa5-6b7d-5461-bb7e-cb59c7908f9f/'
s=ort.InferenceSession('bi.onnx');n=s.get_inputs()[0].name
M,SD=np.array([.485,.456,.406]),np.array([.229,.224,.225])
for f,names in (('fa7332b7-image.png',['foot','basket','hand','volley','coach','manager']),('53c64277-image.png',['cup','balls','shirt','boots','bag','whistle'])):
    im=cv2.imread(U+f)
    for i,k in enumerate(names):
        c,r=i%3,i//3;x0,x1=c*512,(c+1)*512
        if len(sys.argv)>1 and k not in sys.argv[1:]:continue
        if k=='boots':x1=500
        if k=='balls':x1=1070
        cell=im[r*512:(r+1)*512,x0:x1]
        cell=cell[:510] if (r==0 and 'fa73' in f) else (cell[2:] if 'fa73' in f else cell)
        t=time.time();h,w=cell.shape[:2]
        p=cv2.copyMakeBorder(cell,40,0 if 'fa73' in f else 40,40,40,cv2.BORDER_REPLICATE)
        a=cv2.resize(p,(1024,1024),interpolation=cv2.INTER_CUBIC)[...,::-1]/255.
        o=s.run(None,{n:((a-M)/SD).transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
        if o.min()<0 or o.max()>1.01:o=1/(1+np.exp(-o))
        o=cv2.resize(o,(p.shape[1]*4,p.shape[0]*4),interpolation=cv2.INTER_CUBIC)[160:160+h*4,160:160+w*4]
        cv2.imwrite(k+'_a.png',(o.clip(0,1)*255).astype(np.uint8));cv2.imwrite(k+'_c.png',cell);print(k,cell.shape,round(time.time()-t,1),flush=True)
