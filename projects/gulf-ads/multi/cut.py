# object sheets -> transparent cut-outs, phones -> transparent screens
import json,sys,numpy as np,onnxruntime as o,os
from PIL import Image
from scipy import ndimage as nd
os.makedirs('multi/cut',exist_ok=True); s=o.InferenceSession('/tmp/claude-0/s/710578207388/scratchpad/mod/isnet.onnx'); n=s.get_inputs()[0].name
S={4:['plate','tooth','gavel','keys','shoe','toolbox'],8:['coffee','aligner','fish','carkey','doorkey','balance']}
for k,N in S.items():
    if str(k) not in sys.argv[1:]: continue
    im=Image.open(f'out/mu/{k}.png').convert('RGB'); K=im.width/1024
    for i,nm in enumerate(N):
        x0=[8,519][i%2]; y0=[8,520,1032][i//3 if 0 else i//2]; c=im.crop([round(v*K) for v in (x0,y0,x0+496,y0+494)]); a=np.asarray(c.resize((1024,1024),3)).astype(np.float32)/255-.5; m=s.run(None,{n:a.transpose(2,0,1)[None]})[0][0,0]; m=(m-m.min())/(m.max()-m.min()); al=np.asarray(Image.fromarray(m).resize(c.size,2)); rgb=np.asarray(c).astype(np.float32)
        bg=np.median(np.concatenate([rgb[:20].reshape(-1,3),rgb[:,:20].reshape(-1,3)]),0); d=np.abs(rgb-bg).max(2); al=np.clip((al-.1)/.8,0,1)
        if nm=='doorkey': al=al*np.clip((nd.gaussian_filter(d,.8)-9)/14,0,1)
        if nm in('keys','balance','carkey'):   # only real, smooth, backdrop-coloured gaps become transparent
            sm=nd.gaussian_filter(rgb,(1,1,0)); yy,xx=np.mgrid[:al.shape[0],:al.shape[1]]; sat=sm.max(2)-sm.min(2); dd=np.abs(sm-bg).max(2); tex=nd.generic_gradient_magnitude(sm.mean(2),nd.sobel); g=nd.binary_opening((dd<13)&(tex<14),iterations=3 if nm!='balance' else 1); lb,q=nd.label(g); z=nd.sum(g,lb,range(1,q+1)); t=nd.mean(dd,lb,range(1,q+1)); lim={'keys':2600,'balance':250}.get(nm,900)
            hole=np.isin(lb,[j+1 for j in range(q) if z[j]>lim and t[j]<(7 if nm=='keys' else 10)])
            if nm in('doorkey','carkey'):
                h2=(sat<16)&(sm.mean(2)>(120 if nm=='doorkey' else 165))&(tex<60)&(yy<al.shape[0]*(.45 if nm=='doorkey' else .24)); 
                if nm=='carkey': h2&=xx>al.shape[1]*.70
                h2=nd.binary_opening(h2,iterations=3); l2,q2=nd.label(h2); hole=np.isin(l2,[j+1 for j in range(q2) if (l2==j+1).sum()>500])
            al=np.maximum(al,nd.gaussian_filter(nd.binary_fill_holes(nd.binary_closing(np.pad(al>.5,30),iterations=9 if nm in('keys','carkey','doorkey') else 1))[30:-30,30:-30].astype(np.float32),.8)*(al<.9)*((dd>9)|(nm in('carkey','doorkey')))) if nm!='balance' else al; yy,xx=np.mgrid[:al.shape[0],:al.shape[1]]; sat=sm.max(2)-sm.min(2); al=al*(1-nd.gaussian_filter(nd.binary_dilation(hole,iterations=2).astype(np.float32),.9))
        if nm=='fish':   # white plate on light grey: follow the real rim around a fitted ellipse, then add the tail that hangs over it
            G=nd.gaussian_filter(rgb.mean(2),1.6); th=np.linspace(0,2*np.pi,720,endpoint=False); kk=al.shape[1]/496; cx,cy,ea,eb,er=251*kk,228.2*kk,234.1*kk,207*kk,.031; e=np.arange(-26,27); X=(ea+e[:,None])*np.cos(th); Yy=(eb+e[:,None])*np.sin(th); U=cx+X*np.cos(er)-Yy*np.sin(er); V=cy+X*np.sin(er)+Yy*np.cos(er)
            v=nd.map_coordinates(G,[V,U],order=1,mode='nearest'); dr=np.clip(v[:-6]-v[6:],-3,16); dr=nd.gaussian_filter(dr,(1,10),mode=('nearest','wrap')); off=e[3:-3][dr.argmax(0)].astype(float); off=nd.gaussian_filter1d(nd.median_filter(off,61,mode='wrap'),16,mode='wrap')-1.5
            X=(ea+off)*np.cos(th); Yy=(eb+off)*np.sin(th); from PIL import ImageDraw
            M=Image.new('L',(al.shape[1]*2,al.shape[0]*2),0); ImageDraw.Draw(M).polygon([(2*a_,2*b_) for a_,b_ in zip(cx+X*np.cos(er)-Yy*np.sin(er),cy+X*np.sin(er)+Yy*np.cos(er))],fill=255); M=np.asarray(M.resize((al.shape[1],al.shape[0]),Image.LANCZOS)).astype(np.float32)/255
            dark=np.clip((bg.mean()-22-nd.gaussian_filter(rgb,(.7,.7,0)).mean(2))/18,0,1)*(np.mgrid[:al.shape[0],:al.shape[1]][0]<al.shape[0]*.4)*(np.mgrid[:al.shape[0],:al.shape[1]][1]>al.shape[1]*.6); al=np.maximum(M,dark*np.clip(al*1.3,0,1))
        if nm=='plate':   # the whole plate: ellipse through its real rim
            from scipy.spatial import ConvexHull
            sm=nd.gaussian_filter(rgb,(2,2,0)); m0=(al>.6)|((sm.min(2)>bg.min()+9)) if nm=='fish' else (al>.6); m0=nd.binary_opening(m0,iterations=5); lb,q=nd.label(m0); z=nd.sum(m0,lb,range(1,q+1)); P=np.argwhere(lb==np.argmax(z)+1)[:,::-1].astype(float); H=P[ConvexHull(P).vertices]; c0=H.mean(0); sc=H.std()
            for _ in range(4):
                U=(H-c0)/sc; D=np.c_[U[:,0]**2,U[:,0]*U[:,1],U[:,1]**2,U]; w=np.linalg.lstsq(D,np.ones(len(U)),rcond=None)[0]; r=np.abs(D@w-1); H=H[r<max(np.percentile(r,88),.02)]
            yy,xx=np.mgrid[:al.shape[0],:al.shape[1]]; u=(xx-c0[0])/sc; v=(yy-c0[1])/sc; E=w[0]*u*u+w[1]*u*v+w[2]*v*v+w[3]*u+w[4]*v; gr=np.hypot(2*w[0]*u+w[1]*v+w[3],w[1]*u+2*w[2]*v+w[4])/sc; al=np.clip((1-E)/(gr+1e-6)-1.5+.5,0,1); al=nd.gaussian_filter(al.astype(np.float32),.8)
        if nm=='aligner': al=al*np.clip(.55+d/60,0,1)
        lb,q=nd.label(al>.5); z=nd.sum(al>.5,lb,range(1,q+1)); al=al*nd.binary_dilation(np.isin(lb,[j+1 for j,v in enumerate(z) if v>max(z)*.01]),iterations=3)
        if nm=='gavel': xx=np.arange(al.shape[1]); al=al*np.clip((al.shape[1]-6-xx)/2,0,1)
        solid=nd.binary_erosion(nd.binary_fill_holes(al>.4),iterations=9); core=nd.binary_erosion(al>.95,iterations=2); ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True); rgb=np.where(((al>.95)|solid)[...,None],rgb,rgb[ix[0],ix[1]]) if nm not in('aligner','balance') else rgb
        r=Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8)); r=r.crop(Image.fromarray(((al>.1)*255).astype(np.uint8)).getbbox()); r.save(f'multi/cut/{nm}.webp',quality=93); print(nm,r.size)
if 'phones' in sys.argv:
    Qd={}
    for f,nm in(('kp','k_phone'),('up','u_phone')):
        p=f'out/mu/{f}.png'; im=(Image.open(p) if os.path.exists(p) else Image.open(f'out/cr/{f}.png')).convert('RGB'); im=im.crop((2,2,im.width-2,im.height-2)).resize((1080,1920),Image.LANCZOS); a=np.asarray(im).astype(np.float32)
        g=a[...,1]-np.maximum(a[...,0],a[...,2]); k=np.clip((g-30)/70,0,1); lb,q=nd.label(k>.3); z=nd.sum(k>.3,lb,range(1,q+1)); b=lb==np.argmax(z)+1; k=k*nd.binary_dilation(b,iterations=4); near=nd.binary_dilation(b,iterations=12); a[...,1]=np.where(near,np.minimum(a[...,1],np.maximum(a[...,0],a[...,2])+4),a[...,1])
        ys,xs=np.where(b); Qd[nm]=[int(xs.min()),int(ys.min()),int(xs.max()-xs.min()),int(ys.max()-ys.min())]; Image.fromarray(np.dstack([a,(1-k)*255]).clip(0,255).astype(np.uint8)).save(f'multi/cut/{nm}.webp',quality=94)
    json.dump(Qd,open('multi/cut/quad.json','w')); print(Qd)
