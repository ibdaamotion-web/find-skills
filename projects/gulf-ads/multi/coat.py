# wipe the garbled embroidery off the doctor's coat (clip 05), in the plate and in the cut-out
import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
from multiprocessing import Pool
def go(i):
    f=f'out/fr/05/{i:03d}.jpg'; a=np.asarray(Image.open(f)).astype(np.float32); y0,y1=int(1300+1.62*i),int(1436+1.5*i); x0,x1=690,(935 if i<60 else 1045); y1=min(y1,1700); r=a[y0:y1,x0:x1]; L=r.mean(2); br=r[...,2]-r[...,0]
    wh=(L>178)&(np.abs(br)<34); near=nd.uniform_filter(wh.astype(np.float32),71); m=(L<168)&(br<62)&(br>-14)&(near>.3); m=nd.binary_dilation(m,iterations=5)&~nd.binary_dilation((br>75),iterations=3); lb,n=nd.label(m); z=nd.sum(m,lb,range(1,n+1)); m=np.isin(lb,[j+1 for j,v in enumerate(z) if v<9000])
    if not m.any(): return 0
    w=(wh&~m).astype(np.float32); g=lambda s:np.stack([nd.gaussian_filter(r[...,k]*w,s) for k in range(3)],2)/(nd.gaussian_filter(w,s)[...,None]+1e-4); k=nd.gaussian_filter(m.astype(np.float32),1.6)[...,None]; k=np.clip(k*1.5,0,1); r2=r*(1-k)+g(13)*k; a[y0:y1,x0:x1]=r2
    im=Image.fromarray(a.clip(0,255).astype(np.uint8)); im.save(f,quality=94)
    try: fg=np.asarray(Image.open(f'out/fg/05/{i:03d}.webp')).copy()
    except FileNotFoundError: return 1
    s=np.asarray(im.resize((720,1280),3)); q=fg[...,3]>245; fg[...,:3][q]=s[q]; Image.fromarray(fg).save(f'out/fg/05/{i:03d}.webp',quality=90,method=1); return 1
print(sum(Pool(4).map(go,range(0,185))))
