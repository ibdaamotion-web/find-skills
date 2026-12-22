"""Cut the KSA-1 collage (4x upscaled) into transparent parts. usage: python3 tools/cut.py up.png"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
A=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
def cell(c,r): x=[4,519][c]*4; y=[4,518,1032][r]*4; return A[y:y+500*4,x:x+500*4]
def bgof(c):  # smooth cream backdrop from the side margins
    m=np.concatenate([c[:,20:160],c[:,-160:-20]],1); return np.median(m,axis=(0,1))
def save(rgb,a,name,maxh=None):
    ys,xs=np.where(a>.02); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    im=Image.fromarray(np.dstack([rgb,a[...,None]*255])[y0:y1,x0:x1].clip(0,255).astype(np.uint8),'RGBA')
    if maxh and im.height>maxh: im=im.resize((round(im.width*maxh/im.height),maxh),Image.LANCZOS)
    im.save(f'assets/cut/{name}.png'); print(name,im.size,'cell box',[round(v/4) for v in (x0,y0,x1,y1)])
def bleed(rgb,a):  # push inner colour into the soft edge so no cream halo shows on orange
    core=a>.98; i=nd.distance_transform_edt(~core,return_distances=False,return_indices=True); return np.where(core[...,None],rgb,rgb[i[0],i[1]])
# --- burger layers
c=cell(0,1); b=bgof(c); u=b/np.linalg.norm(b); par=(c@u)[...,None]*u; ch=np.linalg.norm(c-par,axis=2); a=np.clip((ch-20)/22,0,1)
dark=(c@u)/np.linalg.norm(b); a=np.maximum(a,np.clip((.42-dark)/.1,0,1))
raw=nd.binary_closing(a>.5,iterations=2); H=nd.label(~raw); hs=nd.sum(~raw,H[0],range(1,H[1]+1)); solid=raw|np.isin(H[0],[i+1 for i,v in enumerate(hs) if v<2600])
R,G,B=c[...,0],c[...,1],c[...,2]; Y=np.arange(2000)[:,None]/4*np.ones((1,2000)); green=(G>R*1.04)&(G>B*1.5); red=(R>150)&(G<R*.42)&(B<R*.42)
mk=np.zeros(Y.shape,np.uint8); ng=(~green)&solid
mk[ng&(R>G)&(Y<100)]=1; mk[green&solid&(Y<200)]=2; mk[red&solid&(Y>155)&(Y<224)]=3; mk[ng&(Y>228)&(Y<296)]=4; mk[ng&(R>G*1.25)&(Y>214)&(Y<=228)&(G>R*.5)]=4; ch2=nd.binary_opening(solid&(G>R*.44)&(R>150)&(Y>207)&(Y<228),iterations=5); mk[ch2]=4; mk[green&solid&(Y>285)]=5; mk[ng&(R>G)&(Y>380)&(Y<444)]=6
for v in range(1,7):  # drop specks
    l,n=nd.label(mk==v); z=nd.sum(mk==v,l,range(1,n+1)); mk[np.isin(l,[i+1 for i,q in enumerate(z) if q<900])]=0
ix=nd.distance_transform_edt(mk==0,return_distances=False,return_indices=True); own=np.where(solid,mk[ix[0],ix[1]],0)
for v in range(1,7):
    o=own==v
    if v==4: o|=nd.binary_dilation(o,iterations=44)&(own==3)&(Y>208)
    s=nd.binary_opening(o,iterations=4); l,n=nd.label(s); z=nd.sum(s,l,range(1,n+1)); s=np.isin(l,[i+1 for i,q in enumerate(z) if q>4000])
    if v==6: s&=Y<445
    if v==1: s&=~nd.binary_dilation(green,iterations=6)|(Y<98)
    if v in (2,5): s&=nd.binary_opening(nd.binary_closing(green,iterations=9),iterations=5)
    if v in (1,3,4,6): s=nd.binary_fill_holes(s)
    m=np.clip(nd.gaussian_filter(nd.binary_erosion(s,iterations=3).astype(np.float32),1.5),0,1); save(bleed(c,m),m,f'layer{v-1}')
# --- phone: silhouette from darkness + filled
c=cell(0,0); L=c.mean(2); d=L<150; d=nd.binary_closing(d,iterations=4); s=nd.binary_fill_holes(d); lab,n=nd.label(s); k=1+np.argmax(nd.sum(s,lab,range(1,n+1))); s=nd.binary_opening(lab==k,iterations=2)
s[1826:]=nd.binary_opening(s[1780:],np.ones((26,1)))[46:]
m=nd.gaussian_filter(nd.binary_erosion(s,iterations=2).astype(np.float32),1.4); scr=nd.binary_opening((L>200)&s,iterations=4); lab,n=nd.label(scr); k=1+np.argmax(nd.sum(scr,lab,range(1,n+1))); scr=lab==k
ys,xs=np.where(s); print('phone',xs.min(),ys.min(),xs.max(),ys.max()); y2,x2=np.where(scr); print('screen',x2.min(),y2.min(),x2.max(),y2.max())
hole=nd.gaussian_filter(nd.binary_dilation(scr,iterations=2).astype(np.float32),1.2); save(bleed(c,m),np.clip(m-hole,0,1),'phone')
# --- bulb: multiply layer (backdrop -> white)
c=cell(1,2); b=nd.gaussian_filter1d(np.median(np.concatenate([c[:,:120],c[:,-120:]],1),axis=1),60,axis=0)[:,None]; r=np.clip(c/b,0,1); q=np.minimum(np.arange(2000),np.arange(2000)[::-1])/170; q=np.clip(np.minimum(q[:,None],q[None]),0,1)[...,None]; q=q*q*(3-2*q); r=r*q+1-q; Image.fromarray((r*255).astype(np.uint8)).resize((1400,1400),Image.LANCZOS).save('assets/cut/bulb.jpg',quality=95)
