# people / props as clean photo stickers: closed mask + smooth white border
import numpy as np,json
from PIL import Image,ImageFilter
from scipy import ndimage as nd
from cut2 import alpha,S
def label(p):                  # real label: logo + barcode, following the paper shading
    a=np.asarray(p,float);v=a.min(2);sat=a.max(2)-a.min(2);col=[y for y in range(300,760) if v[y,600]>205 and sat[y,600]<22];y0,y1=min(y for y in col if y>372),max(col);row=v[(y0+y1)//2-60];xs=[x for x in range(540,670) if row[x]>200];x0,x1=555,645
    print('label',y0,y1,row[540:670:6].astype(int));k=4;W,H=(x1-x0)*k,(y1-y0)*k;q=Image.new('RGBA',(W,H),(255,255,255,255));L=Image.open(S+'v/a/core.png').convert('RGBA').crop((129,101,606,608));lw=int(W*.90);L=L.resize((lw,int(lw*L.height/L.width)),1);q.alpha_composite(L,((W-lw)//2,int(H*.07)))
    B=Image.open(S+'v4/a/tubeR.png').convert('RGBA').crop((96,838,233,1060));bw=int(W*.62);B=B.resize((bw,int(H*.42)),1);q.alpha_composite(B,((W-bw)//2,int(H*.50)));q=np.asarray(q.convert('RGB').resize((x1-x0,y1-y0),1),float)/255
    a=a.copy();a[y0:y1,x0:x1]*=q;return Image.fromarray(a.clip(0,255).astype('uint8'))
im=Image.open(S+'ph/sheet.jpg').convert('RGB');c=1200;meta={}
for i,(n,px) in enumerate((('family',20),('tube',22),('micro',26),('man',17),(None,0),('guy',19))):
    if not n:continue
    p=im.crop((i%3*c,i//3*c,i%3*c+c,i//3*c+c));p=label(p) if n=='tube' else p;A=np.asarray(alpha(p,.12,.6));a=np.asarray(p,float);m=A>90
    l,k=nd.label(m);m=l==1+np.argmax(nd.sum(m,l,range(1,k+1)));Q=90;z=np.pad(m,Q);z[-Q:]=z[-Q-1]          # body continues below the crop
    z=nd.binary_fill_holes(nd.distance_transform_edt(~z)<26);z=nd.distance_transform_edt(z)>26             # close gaps
    z=nd.gaussian_filter(z.astype(float),3)>.5;d=nd.distance_transform_edt(~z);st=np.clip(px+.5-d,0,1);st=np.clip((nd.gaussian_filter((d<px).astype(float),5)-.5)*5+.5,0,1)
    inn=np.pad(np.asarray(Image.fromarray((nd.binary_erosion(m,iterations=2)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)),float)/255,Q)
    rgb=np.full((*z.shape,3),255.);src=np.pad(a,((Q,Q),(Q,Q),(0,0)),'edge');rgb=rgb*(1-inn[...,None])+src*inn[...,None]
    o=Image.fromarray(np.dstack([rgb,st*255]).astype('uint8'),'RGBA').crop((0,0,c+2*Q,c+Q));yx=np.where(np.pad(m,Q));x0,x1,y0=yx[1].min(),yx[1].max(),yx[0].min();P=px+6
    o=o.crop((x0-P,y0-P,x1+P+1,c+Q));o.save(S+f'v4/a/{n}.png');meta[n]=[int(x1-x0+1),P];print(n,o.size,meta[n],int(c+Q-y0),flush=True)
json.dump(meta,open(S+'v4/a/stick.json','w'))
