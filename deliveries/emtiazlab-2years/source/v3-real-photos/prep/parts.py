import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
S='/tmp/claude-0/s/322451977111/scratchpad/'
im=Image.open('/root/.claude/uploads/d6f52020-1f34-5129-b95d-9ddcff11c1e4/da98313d-image.png').convert('RGB')
# flame: black background -> alpha
f=im.crop((140,440,300,800)).resize((640,1440),3).filter(ImageFilter.GaussianBlur(1.5));a=np.asarray(f,float)
m=np.clip((a.max(2)-7)/235,0,1);m=m**.85;c=a/np.maximum(a.max(2,keepdims=True),1)*np.maximum(a.max(2,keepdims=True),0)**.12*255**.88
m[:,:12]*=np.linspace(0,1,12);m[:,-12:]*=np.linspace(1,0,12);m[:12]*=np.linspace(0,1,12)[:,None];m[-12:]*=np.linspace(1,0,12)[:,None]
Image.fromarray(np.dstack([c.clip(0,255),m*255]).astype('uint8'),'RGBA').resize((320,720),1).save(S+'v3/a/flame.png')
ys,xs=np.where(m>.3);print('flame bbox/2',xs.min()/2,xs.max()/2,ys.min()/2,ys.max()/2)
# confetti sprites
p=im.crop((846,842,1248,1230));a=np.asarray(p,float);bg=np.median(a,(0,1));bgm=nd.gaussian_filter(np.where(np.abs(a-bg).max(2,keepdims=True)<9,a,bg),(25,25,0))
sat=a.max(2)-a.min(2);lab,n=nd.label(nd.binary_opening(nd.binary_fill_holes((sat>62)|((a.min(2)-bgm.min(2)>7)&(sat<20))),iterations=2));k=0;W=[]
for i,s in enumerate(nd.find_objects(lab)):
    mk=lab[s]==i+1
    if mk.sum()<170: continue
    y0,y1,x0,x1=s[0].start-3,s[0].stop+3,s[1].start-3,s[1].stop+3
    if min(y0,x0)<0 or y1>a.shape[0] or x1>a.shape[1]: continue
    q=p.crop((x0,y0,x1,y1)).resize(((x1-x0)*4,(y1-y0)*4),1);A=Image.fromarray(((lab[y0:y1,x0:x1]==i+1)*255).astype('uint8')).resize(q.size,3).filter(ImageFilter.GaussianBlur(3)).point(lambda v:max(0,min(255,int((v-140)*4))))
    g=np.asarray(q,float);inn=np.asarray(A)>250
    idx=nd.distance_transform_edt(~nd.binary_erosion(inn,iterations=7),return_distances=False,return_indices=True);g=g[idx[0],idx[1]]
    q=Image.fromarray(g.astype('uint8')).convert('RGBA');q.putalpha(A);W.append(q)
CW=220;sh=Image.new('RGBA',(CW*len(W),CW))
for i,q in enumerate(W): q.thumbnail((CW-12,CW-12));sh.alpha_composite(q,(i*CW+(CW-q.width)//2,(CW-q.height)//2))
sh.save(S+'v3/a/conf.png');print('confetti',len(W))
b=Image.new('RGBA',(1500,900),(30,70,140,255));b.alpha_composite(Image.open(S+'v3/a/flame.png'),(0,60))
for i in range(len(W)): b.alpha_composite(sh.crop((i*CW,0,i*CW+CW,CW)).resize((150,150)),(340+(i%7)*160,20+(i//7)*150))
b.convert('RGB').save(S+'w/parts.jpg')
