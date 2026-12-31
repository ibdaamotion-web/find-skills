# Rebuilds the approved SportXHub icon and SXH wordmark.  python3 make_logo.py <out-dir>   (pip install numpy pillow opencv-python-headless cairosvg)
import io,os,re,sys,cv2,cairosvg,numpy as np
from PIL import Image,ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__));OUT=sys.argv[1] if len(sys.argv)>1 else 'out';os.makedirs(OUT,exist_ok=True)
P=re.findall(r' d="([^"]+)"',open(HERE+'/../logo/original-logo.svg').read())[1:]  # S, X left, X right, H, dot
G,M,WH=(0x2e,0x7f,0x70),(0x7d,0xc7,0xb7),(255,255,255)
def shadow(bg,im,dy,bl,o):
    s=np.asarray(im)[...,3].astype(np.float32);s=np.roll(s,dy,0);s=cv2.GaussianBlur(s,(0,0),bl)/255*o;x=np.asarray(bg).astype(np.float32);x=x*(1-s[...,None])+np.array([12,66,52])*s[...,None];x+=np.random.default_rng(1).uniform(0,1,x.shape);r=Image.fromarray(x.clip(0,255).astype(np.uint8)).convert('RGBA');r.alpha_composite(im);return r
def bev(w,h,S,cx,cy,parts,u=2):
    out=Image.new('RGBA',(w*u,h*u))
    for d,c in parts:
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><g transform="translate({cx} {cy}) scale({S}) translate(-50 -50)"><path d="{d}"/></g></svg>'
        m=np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=w*u,output_height=h*u)))).astype(np.float32)[...,3]/255
        dt=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);bw=S*u*.42;H=cv2.GaussianBlur(np.clip(dt/bw,0,1),(0,0),bw*.22);gx=cv2.Sobel(H,cv2.CV_32F,1,0)*bw/8;gy=cv2.Sobel(H,cv2.CV_32F,0,1)*bw/8
        lt=np.clip(gx*.5+gy*.85,-1,1)[...,None];c=np.array(c,np.float32);hi=c+(255-c)*.6;lo=c*.62
        out.alpha_composite(Image.fromarray(np.dstack([c+np.clip(lt,0,1)*(hi-c)*.8+np.clip(-lt,0,1)*(lo-c)*.8,m*255]).clip(0,255).astype(np.uint8)))
    return out.resize((w,h),Image.LANCZOS)
LM=(0xc6,0xf4,0x32)
def gr(w,h):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);k=((x/w+y/h)/2)[...,None];v=np.array(G)*1.14*(1-k)+np.array(G)*.78*k+np.random.default_rng(2).uniform(-.5,.5,(h,w,1));return Image.fromarray(v.clip(0,255).astype(np.uint8))
def rc(im,r):
    w,h=im.size;q=Image.new('L',(w*2,h*2),0);ImageDraw.Draw(q).rounded_rectangle([0,0,w*2-1,h*2-1],r*2,fill=255);o=im.convert('RGBA');o.putalpha(q.resize((w,h),Image.LANCZOS));return o
# icon, 2048 master
N=2048;I=shadow(gr(N,N),bev(N,N,N*.6/23.6,N/2,N/2,[(P[1],WH),(P[2],WH),(P[4],LM)]),36,32,.32).convert('RGB')
rc(I,N*.21).save(OUT+'/SportXHub-Icon-2048.png')
for s in(1024,512):I.resize((s,s),Image.LANCZOS).save(OUT+f'/SportXHub-GooglePlay-{s}.png')
def word(w,h,S,sh,x):return bev(w,h,S,w/2,h/2,[(P[0],sh),(P[1],x),(P[2],x),(P[3],sh),(P[4],LM)])
# wordmark: S and H are ALWAYS the dark app green; X is white, so it needs a mint plate
def mint(w,h):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);k=((x/w+y/h)/2)[...,None];m=np.array(M);v=m*1.06*(1-k)+m*.88*k+np.random.default_rng(2).uniform(-.5,.5,(h,w,1));return Image.fromarray(v.clip(0,255).astype(np.uint8))
W,H=4000,1760
rc(shadow(mint(W,H),word(W,H,W*.74/80,G,WH),36,34,.42).convert('RGB'),440).save(OUT+'/SXH-Mint-Plate.png')
for n,x in(('WhiteX',WH),('LightBG',G)):
    t=word(4000,1300,4000*.94/80,G,x);t.crop(t.getchannel('A').getbbox()).save(OUT+f'/SXH-Transparent-{n}.png')
# DEFAULT set: white background, green letters, lime dot. X icon + square SXH icon
def white(S,parts):return shadow(Image.new('RGB',(N,N),WH),bev(N,N,S,N/2,N/2,parts),22,26,.2).convert('RGB')
XI=[(P[1],G),(P[2],G),(P[4],LM)]
for n,S,p in(('Icon',N*.6/23.6,XI),('SXH',N*.78/80,[(P[0],G),(P[3],G)]+XI)):
    J=white(S,p);rc(J,N*.21).save(OUT+f'/White-{n}-Rounded-2048.png')
    for s in(2048,1024,512):J.resize((s,s),Image.LANCZOS).save(OUT+f'/White-{n}-{s}.png')
