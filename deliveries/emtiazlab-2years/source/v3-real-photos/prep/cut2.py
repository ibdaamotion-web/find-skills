import numpy as np, onnxruntime as ort, sys
from PIL import Image, ImageFilter
S='/tmp/claude-0/s/322451977111/scratchpad/';ss=ort.InferenceSession(S+'m/isnet.onnx');nm=ss.get_inputs()[0].name
def alpha(p,lo=.35,hi=.75):
    x=np.asarray(p.convert('RGB').resize((1024,1024),3),np.float32)/255-.5
    m=ss.run(None,{nm:x.transpose(2,0,1)[None]})[0][0,0];m=(m-m.min())/(m.max()-m.min())
    return Image.fromarray((np.clip((m-lo)/(hi-lo),0,1)*255).astype('uint8')).resize(p.size,3).filter(ImageFilter.GaussianBlur(1))
def decon(p,a,bg):  # remove background colour from the edge
    c=np.asarray(p.convert('RGB'),float);A=np.asarray(a,float)[...,None]/255;f=np.where(A>.02,(c-bg*(1-A))/np.maximum(A,.05),c).clip(0,255)
    return Image.fromarray(np.dstack([f,A*255]).astype('uint8'),'RGBA')
if __name__=='__main__':
    im=Image.open(S+'ph/sheet.jpg').convert('RGB');c=im.width//3
    for i,n in enumerate(['family','tube','micro','man','woman','guy']):
        p=im.crop((i%3*c,i//3*c,i%3*c+c,i//3*c+c));a=alpha(p,.5,.95);o=decon(p,a,255.);o.crop(o.getchannel('A').getbbox()).save(S+f'v3/a/{n}.png')
    t=Image.open('/root/.claude/uploads/d6f52020-1f34-5129-b95d-9ddcff11c1e4/992ad52e-image.png').convert('RGB');a=np.asarray(t,float)
    print('bg',a[50:100,50:100].mean((0,1)));print('neck rows',[tuple(a[470,x].astype(int)) for x in range(350,592,14)]);print('edge cols y800',[tuple(a[1300,x].astype(int)) for x in (350,356,360,364,370,575,580,584,590)])
    al=alpha(t,.4,.8);al.save(S+'sr/tube_a.png')
