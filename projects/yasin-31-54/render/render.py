import sys,json,subprocess,numpy as np,cv2
cv2.setNumThreads(1)
p,t0,t1,out=int(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
W,H,FPS=1080,1920,30
C=json.load(open('cues.json'));B=json.load(open('box.json'))
AUD={1:191.27+1.5,2:204.46+1.5}[p]; END=4+{1:191.27,2:204.46}[p]; DUR=END+5.5
sw={1:145.7,2:116.75}[p]
ss=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
items=[('t%d'%p,.4,3.9)]
cs=[(i,c) for i,c in enumerate(C) if c['p']==p]
for k,(i,c) in enumerate(cs):
  nx=cs[k+1][1]['s'] if k+1<len(cs) else END
  items.append(('c%d'%i,c['s']-.25,min(nx-.27,c['e']+1.6)))
items.append(('t%d'%p,END+.5,DUR-.6))
items.append(('h%d'%p,3.9,END+.4))
cache={}
def img(n):
  if n not in cache:
    a=cv2.imread(n+'.png',-1).astype(np.float32);al=a[...,3:]/255
    y0,y1=max(0,int(B[n][0])-70),min(H,int(B[n][1])+70)
    m=np.zeros((H//4,W//4),np.float32);cv2.rectangle(m,(8,int(B[n][0]/4)-8),(W//4-8,int(B[n][1]/4)+8),1,-1)
    m=cv2.resize(cv2.GaussianBlur(m,(0,0),14),(W,H))[...,None]
    if len(cache)>4:cache.pop(next(iter(cache)))
    cache[n]=((a[...,:3]*al)[y0:y1],al[y0:y1],y0,y1,m)
  return cache[n]
S=1.10;bw,bh=int(W*S*1.02),int(H*S*1.02)
bg=[cv2.resize(cv2.imread(f'b{p}{x}.png'),(bw,bh),interpolation=cv2.INTER_LANCZOS4).astype(np.float32) for x in 'ab']
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def base(k,t):
  b=bg[k]
  if p==1: z=1.0+.075*ss(((t/DUR)*2-k*.9)/1.15) if 0 else 1+.075*min(1,max(0,(t-(0 if k==0 else sw-2))/(sw if k==0 else DUR-sw+2)));cx,cy=bw/2,bh/2
  else:
    u=min(1,max(0,(t-(0 if k==0 else sw-2))/(sw if k==0 else DUR-sw+2)));z=1.045;cx,cy=bw/2,bh/2+(28-56*u)
  s=max(W/bw,H/bh)*z
  M=np.float32([[s,0,W/2-s*cx],[0,s,H/2-s*cy]])
  f=cv2.warpAffine(b,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
  if p==1: # water shimmer
    y0=1690 if k==1 else 1750
    Y=yy[y0:];X=xx[y0:];r=np.clip((Y-y0)/60,0,1)
    if k==0:r=r*np.clip((X-400)/80,0,1)*np.clip((860-X)/80,0,1)
    dx=r*3.2*np.sin(Y*.21+t*2.1)+r*1.6*np.sin(Y*.09-t*1.3+X*.01)
    f[y0:]=cv2.remap(f,X+dx,Y+r*1.2*np.sin(X*.03+t*1.7),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
  return f
rng=np.random.default_rng(11+p)
def spr(r):
  n=int(r*4)*2+1;g=np.mgrid[-(n//2):n//2+1,-(n//2):n//2+1].astype(np.float32);d=np.sqrt((g**2).sum(0));return np.exp(-(d/r)**2*1.6)+.22*np.exp(-(d/(r*2))**2)
N=95 if p==1 else 80
P=[dict(x=rng.uniform(0,W),y=rng.uniform(0,H),r=rng.uniform(2,5)+(rng.random()<.14)*rng.uniform(8,17),v=rng.uniform(28,70),ph=rng.uniform(0,6.3),w=rng.uniform(.4,1.1)) for _ in range(N)]
for q in P:q['s']=spr(q['r']);q['o']=(rng.uniform(.35,.9) if q['r']<6 else rng.uniform(.07,.16))
col=np.float32([110,190,255]) if p==1 else np.float32([120,180,245])
# soft light shafts from the light source, quarter res
hy,hx=np.mgrid[0:H//4,0:W//4].astype(np.float32);sx,sy=(W/8*1.0,40) if p==1 else (W/8*1.18,45)
ang=np.arctan2(hx-sx,hy-sy+30);dist=np.hypot(hx-sx,hy-sy)
def shafts(t):
  a=np.zeros_like(ang)
  for c,w,sp,ph in((-.42,.07,.31,0),(-.16,.10,.23,2),(.08,.06,.37,4),(.3,.09,.27,1),(.52,.06,.33,5)):
    a+=np.exp(-((ang-c-.035*np.sin(t*.12+ph))/w)**2)*(.55+.45*np.sin(t*sp*1.6+ph))
  a*=np.exp(-dist/(150 if p==1 else 210))*np.clip(dist/45,0,1)
  return cv2.resize(cv2.GaussianBlur(a,(0,0),3),(W,H))[...,None]
def light(t):
  L=np.zeros((H,W),np.float32)
  for q in P:
    if p==1:y=(q['y']+q['v']*t)%(H+160)-80;x=q['x']+26*np.sin(t*q['w']*.5+q['ph'])
    else:x=(q['x']+q['v']*.55*t)%(W+160)-80;y=q['y']+34*np.sin(t*q['w']*.35+q['ph'])
    o=q['o']*(.62+.38*np.sin(t*q['w']*1.7+q['ph']));s=q['s'];n=s.shape[0]//2
    X,Y=int(np.floor(x)),int(np.floor(y))
    if X<-n or Y<-n or X>=W+n or Y>=H+n:continue
    k=cv2.warpAffine(s,np.float32([[1,0,x-X],[0,1,y-Y]]),(s.shape[1],s.shape[0]))
    a0,a1,b0,b1=max(0,Y-n),min(H,Y+n+1),max(0,X-n),min(W,X+n+1)
    if a1>a0 and b1>b0:L[a0:a1,b0:b1]+=o*k[a0-Y+n:a1-Y+n,b0-X+n:b1-X+n]
  return L[...,None]
gr=[rng.normal(0,1.5,(H,W,1)).astype(np.float32) for _ in range(6)]
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-threads','1','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',out],stdin=subprocess.PIPE)
for i in range(round(t0*FPS),round(min(t1,DUR)*FPS)):
  t=i/FPS;k=ss((t-sw+1.2)/2.4)
  f=base(0,t) if k<=0 else base(1,t) if k>=1 else base(0,t)*(1-k)+base(1,t)*k
  act=[(n,s,e) for n,s,e in items if s<=t<=e]
  mask=0
  for n,s,e in act:mask=np.maximum(mask,img(n)[4]*ss((t-s+.0)/.5)*ss((e-t)/.5))
  f+=col*light(t)*(1-mask)+col*shafts(t)*(.17 if p==1 else .24)*(1-.6*mask)
  for n,s,e in act:
    pm,al,y0,y1,_=img(n);o=ss((e-t)/.35)
    if p==1 or n[0] in 'th':
      w=ss((t-s)/.6)*o;f[y0:y1]=f[y0:y1]*(1-al*w)+pm*w
    else: # right-to-left soft wipe
      e0=(1-ss((t-s)/.9))*(W+240)-240;w=np.clip((xx[y0:y1]-e0)/240,0,1)[...,None]*o
      f[y0:y1]=f[y0:y1]*(1-al*w)+pm*w
  f+=gr[i%6]
  fd=min(ss(t/.6),ss((DUR-t)/.8))
  ff.stdin.write(np.clip(f*fd,0,255).astype(np.uint8).tobytes())
ff.stdin.close();sys.exit(ff.wait())
