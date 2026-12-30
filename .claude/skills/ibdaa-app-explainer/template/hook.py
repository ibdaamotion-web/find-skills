"""Filmed hook (Google Flow clip) -> first frames of the ad.
python3 hook.py clip.mp4 --hit 2.3 --frames 117 [--edge 043e50] [--at 2.6]
--hit    second in the CLIP where the impact happens      --at  second in the AD where it must land (default = hit)
--frames length of the hook in ad frames (30 fps); the last ~18 dissolve to white and the 3D scene must open on a flash
Rules: one continuous shot (a jump to another moment makes the hero appear twice); blur + brand tint on the edges,
captions stay above the blur. Put the caption times in project.js, then: node run.js caps 0 <frames>
Writes hook/00000.jpg ..."""
import argparse,glob,math,os,subprocess,tempfile
import numpy as np
from PIL import Image,ImageFilter
ap=argparse.ArgumentParser();ap.add_argument('clip');ap.add_argument('--hit',type=float,required=True);ap.add_argument('--at',type=float);ap.add_argument('--frames',type=int,default=117);ap.add_argument('--edge',default='043e50');ap.add_argument('--after',type=float,default=1.6,help='clip speed after the hit');A=ap.parse_args();at=A.at or A.hit
W,H=1080,1920;tmp=tempfile.mkdtemp();subprocess.run(['ffmpeg','-v','error','-i',A.clip,'-vf',f'fps=60,scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},unsharp=5:5:.5','-t',str(A.hit+(A.frames/30-at)*A.after+.2),'-q:v','2',tmp+'/%05d.jpg'],check=True);n=len(glob.glob(tmp+'/*.jpg'))
y,x=np.mgrid[0:H,0:W].astype(np.float32);r=190.;qx,qy=np.abs(x-W/2)-(W/2-r),np.abs(y-H/2)-(H/2-r)
d=-(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r)
S=lambda a,b:(lambda t:t*t*(3-2*t))(np.clip((d-a)/(b-a),0,1));MB,MT=(1-S(20,235))[...,None],(1-S(-60,215))[...,None];col=np.array([int(A.edge[i:i+2],16) for i in(0,2,4)],np.float32)
def edge(im,k):
    a=np.asarray(im,np.float32);b=np.asarray(im.filter(ImageFilter.GaussianBlur(26)),np.float32);a=a+(b-a)*MB*k;return a+(col-a)*MT*.86*k
D=np.hypot(x-W*.52,y-H*.63)/1000;WHITE=np.array([255,252,238],np.float32);h0=round(at*30);os.makedirs('hook',exist_ok=True)
for f in range(A.frames):
    t=f/30;s=t*A.hit/at if t<at else A.hit+(t-at)*A.after;im=Image.open(f'{tmp}/{min(n,1+round(s*60)):05d}.jpg');k=f-h0
    if k>=0:   # impact: punch-in + shake
        e=math.exp(-k/9);z=1.012+.05*e;w,h=int(W*z),int(H*z);im=im.resize((w,h),Image.LANCZOS);X=int(min(max(0,(w-W)/2+math.sin(f*2.9)*22*e),w-W));Y=int(min(max(0,(h-H)/2+math.cos(f*3.7)*26*e),h-H));im=im.crop((X,Y,X+W,Y+H))
    u=min(1,max(0,(f-(A.frames-21))/20));a=edge(im,1-u)
    if 0<=k<4:a+=(WHITE-a)*(.75,.45,.22,.1)[k]
    if u:a+=(WHITE-a)*np.clip(u*u*(3-2*u)*1.5-D*.8*(1-u),0,1)[...,None]
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));c=f'caps/{f:05d}.png'
    if os.path.exists(c) and u<.5:q=Image.open(c).convert('RGBA');im.paste(q,(0,0),q)
    im.save(f'hook/{f:05d}.jpg',quality=95,subsampling=0)
subprocess.run(['rm','-r',tmp]);print(A.frames,'hook frames; 3D scene continues at',round(A.frames/30,2),'s')
