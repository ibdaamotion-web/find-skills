# steadier edges over time + remove old-background colour from soft edge pixels (object mattes)
import sys,glob,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
c=sys.argv[1]; F=sorted(glob.glob(f'out/fg/{c}/*.webp')); os.makedirs(f'out/fg2/{c}',exist_ok=True); A=[np.asarray(Image.open(f)) for f in F]; al=np.stack([a[...,3] for a in A]).astype(np.float32)
for i,f in enumerate(F):
    w=[(j,k) for j,k in((i-2,.12),(i-1,.22),(i,.32),(i+1,.22),(i+2,.12)) if 0<=j<len(F)]; a=sum(al[j]*k for j,k in w)/sum(k for _,k in w)/255; a=np.clip((nd.gaussian_filter(a,.7)-.12)/.80,0,1)
    rgb=A[i][...,:3].astype(np.float32); core=nd.binary_erosion(a>.96,iterations=2)
    if core.any(): ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True); k=np.clip((.99-a)/.3,0,1)[...,None]; b=np.stack([nd.gaussian_filter(rgb[ix[0],ix[1],q],1) for q in range(3)],2); rgb=rgb*(1-k)+b*k
    Image.fromarray(np.dstack([rgb,a*255]).clip(0,255).astype(np.uint8)).save(f'out/fg2/{c}/{os.path.basename(f)}',quality=92,method=1)
