import numpy as np,sys
from PIL import Image,ImageFilter
from cut2 import alpha,decon,S
def go(n,w,lo=.35,hi=.7,pad=0):
    p=Image.open(S+f'sr/{n}.png');a=alpha(p,lo,hi);e=np.asarray(p,float);bg=np.median(np.concatenate([e[:24].reshape(-1,3),e[:,:24].reshape(-1,3)]),0)
    from scipy import ndimage as nd
    if n!='empty':
        A=np.asarray(a);F=nd.binary_fill_holes(nd.binary_closing(np.pad(A>90,60),iterations=45,structure=nd.generate_binary_structure(2,1)))[60:-60,60:-60];F=nd.binary_erosion(F,iterations=7) if n!='drop' else nd.binary_erosion(nd.binary_fill_holes(nd.binary_closing(A>30,iterations=12)),iterations=9);a=Image.fromarray(np.where(F,255,A).astype('uint8'));a=a.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
    o=decon(p,a,bg);bb=o.getchannel('A').point(lambda v:255*(v>40)).getbbox();o=o.crop(bb);h=round(o.height*w/o.width);o=o.resize((w,h),1);o.save(S+f'v3/a/{n}.png');print(n,bb,o.size,flush=True)
for q in sys.argv[1:]: n,w=q.split(':');go(n,int(w))
