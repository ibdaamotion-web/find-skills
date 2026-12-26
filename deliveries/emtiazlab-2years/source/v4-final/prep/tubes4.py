import numpy as np, colorsys
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
def clean(p,m):
    A=np.asarray(m);c=nd.binary_erosion(A>250,iterations=3);i=nd.distance_transform_edt(~c,return_distances=False,return_indices=True);return Image.fromarray(np.dstack([np.asarray(p)[i[0],i[1]],A]),'RGBA')
S='/tmp/claude-0/s/322451977111/scratchpad/'
t=Image.open('/root/.claude/uploads/d6f52020-1f34-5129-b95d-9ddcff11c1e4/992ad52e-image.png').convert('RGB')
o=np.asarray(clean(t,Image.open(S+'sr/tube_a.png'))).astype(float); a=np.asarray(t,float)
# see-through glass neck
yy,xx=np.mgrid[:a.shape[0],:a.shape[1]];sat=a.max(2)-a.min(2);neck=(yy>398)&(yy<514)&(xx>358)&(xx<585)&(sat<26)
v=a.mean(2);hl=np.clip((v-196)/50,0,1);dk=np.clip((190-v)/110,0,1);al=np.clip(.13+hl*.75+dk*.8,0,1)
w=Image.fromarray((neck*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2));w=np.asarray(w,float)/255
col=np.where((hl>dk)[...,None],250.,np.where((dk>0)[...,None],40.,225.));
o[...,3]=o[...,3]*(1-w)+al*255*w;o[...,:3]=o[...,:3]*(1-w[...,None])+col*w[...,None]
# label: logo on top, barcode below
lab=a[655:680,372:562].mean(0)                          # label shading by column
o[688:896,372:562,:3]=lab
L=Image.open(S+'v/a/core.png').convert('RGBA').crop((129,101,606,608));L=L.resize((168,int(168*L.height/L.width)),3)
im=Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA');im.alpha_composite(L,(384,694))
def finish(im,name):
    c=Image.new('RGBA',(320,1500));wk=Image.new('RGBA',(40*4,90*4));d=ImageDraw.Draw(wk)
    for i in range(300):                                 # twisted cotton wick with a burnt tip
        y=358-i;x=80+5*np.sin(i/90);r=17-3*i/300;k=min(1,max(0,(i-205)/60))
        for dx in range(int(-r),int(r)+1):
            s=.78+.22*np.sin((i+dx*1.3)/7.5);e=1-.45*(abs(dx)/r)**2;b=np.array([244,238,226])*s*e;b=b*(1-k)+np.array([38,28,26])*s*e*k;d.point((x+dx,y),tuple(b.astype(int))+(255,))
    wk=wk.resize((40,90),3);b=im.crop((310,60,630,1560));c.alpha_composite(wk,(140,16));c.alpha_composite(b,(0,0));c.save(S+f'v4/a/{name}.png')
finish(im,'tubeR')
n=np.asarray(im).astype(float);m=(yy<402)[...]&(n[...,3]>0);r=n[...,0]/255;w_=np.clip((n[...,1]+n[...,2])/510,0,1)[...,None]
nv=np.array([34,62,128])*(r[...,None]**1.15)*(1-w_*.2)+255*(w_**1.6)*.75;red=np.clip((n[...,0]-n[...,1]-20)/40,0,1)[...,None]
n[...,:3]=np.where(m[...,None],n[...,:3]*(1-red)+nv*red,n[...,:3]);finish(Image.fromarray(n.clip(0,255).astype('uint8'),'RGBA'),'tubeN')
bg=Image.new('RGBA',(1000,1500),(20,40,90,255))
for i,q in enumerate(['tubeR','tubeN']): bg.alpha_composite(Image.open(S+f'v4/a/{q}.png'),(120+i*440,0))
bg.convert('RGB').save(S+'w/tb.jpg')

# label onto the empty tube, then hi-res tops with the new alpha
E=Image.open(S+'sr/emptyC.png');q=Image.open(S+'v4/a/tubeR.png').crop((53,576,260,1106));q=q.resize((222,564),1);E.alpha_composite(q,(163-111,360));E.save(S+'v4/a/empty.png')
for k in('tubeR','tubeN'):
    h=Image.open(S+f'v3/a/{k}_hi.png').convert('RGB');A=Image.open(S+f'v4/a/{k}.png').getchannel('A').crop((0,0,320,576)).resize((640,1152),3);b=np.asarray(h);AA=np.asarray(A);c=nd.binary_erosion(AA>250,iterations=5);near=nd.binary_dilation(c,iterations=12)&~c&(np.mgrid[:1152,:640][0]>190)
    i=nd.distance_transform_edt(~c,return_distances=False,return_indices=True);edge=(np.mgrid[:1152,:640][0]>182)&((np.mgrid[:1152,:640][0]<655)|(np.mgrid[:1152,:640][0]>870));b=np.where((edge&~c)[...,None],b[i[0],i[1]],b);o=Image.fromarray(np.dstack([b,AA]),'RGBA');o.save(S+f'v4/a/{k}_hi.png')
