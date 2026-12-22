"""All collage sheets -> transparent objects (+ small height maps for the inflated 3D bodies) and full-bleed scenes.
usage: python3 tools/cutall.py [sheet numbers]   (falls back to plain resize while out/up/NN.png is missing)"""
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
N={'01':['shoe','shoe2','pizza','heartsteth','watch','hand'],'02':['box','boxopen','hp','hpx','coffee','chicken'],'03':['meteor','shopR','shopC','shopD','shopS','shopX'],
'04':['rocket','tower','crane','villa','plate','bags'],'05':['ball','domino','pencil','speaker','donuts','cart'],'06':['eye','door','noodles','latte','maglove','trophy'],
'10':['heart','play','chat','mega','bell','wa'],'11':['bulb','clapper','camera','bars','donut','page'],'00':[None,None,None,None,'perfume',None]}
S={'07':['s_pizza','s_clinic','s_shoes','s_perfume','s_milk','s_hp'],'08':['s_kabsa','s_latte','s_shelf',None,'s_villa','s_lamb'],'09':['s_domino','s_donuts','s_cream','s_tunnel','s_vortex',None]}
TOL={'03':15,'10':9,'11':9,'00':13}
def load(n,K):
    src=Image.open(f'assets/sheets/{n}.png').convert('RGB'); up=f'out/up/{n}.png'; sz=(src.width*K,src.height*K)
    return (Image.open(up).convert('RGB') if os.path.exists(up) else src).resize(sz,Image.LANCZOS)
def cells(im,W0,big):
    k=im.width/W0; b=[(0,628),(652,1280)] if big else [(4,505),(520,1021)]; r=[(0,628),(646,1273),(1292,1918)] if big else [(4,504),(518,1018),(1032,1532)]
    return [np.asarray(im.crop([round(v*k) for v in (x0,y0,x1,y1)])).astype(np.float32) for y0,y1 in r for x0,x1 in b]
def bleed(rgb,a):
    core=nd.binary_erosion(a>.97,iterations=3); core=core if core.any() else a>.9; i=nd.distance_transform_edt(~core,return_distances=False,return_indices=True); return np.where(core[...,None],rgb,rgb[i[0],i[1]])
def height(a,p):
    s=140/max(a.shape); im=Image.fromarray((a*255).astype(np.uint8)).resize((max(8,round(a.shape[1]*s)),max(8,round(a.shape[0]*s))),Image.LANCZOS)
    m=np.pad(np.asarray(im)>128,2); d=nd.distance_transform_edt(m)[2:-2,2:-2]; R=max(4,min(d.max(),26)); q=np.clip(d/R,0,1); h=(1-(1-q)**2)**.85; h=nd.gaussian_filter(h,1.2)*np.clip((d-.5)/2.5,0,1)
    Image.fromarray((h*255).astype(np.uint8)).save(p)
META={}
if os.path.exists('assets/obj/meta.json'): META=json.load(open('assets/obj/meta.json'))
def save(rgb,a,name,cell,mx=1300):
    ys,xs=np.where(a>.05); p=3; y0,y1,x0,x1=max(ys.min()-p,0),ys.max()+1+p,max(xs.min()-p,0),xs.max()+1+p
    im=Image.fromarray(np.dstack([bleed(rgb,a)[y0:y1,x0:x1],a[y0:y1,x0:x1,None]*255]).clip(0,255).astype(np.uint8),'RGBA'); f=min(1,mx/max(im.size)); y1=min(y1,a.shape[0]); x1=min(x1,a.shape[1])
    META[name]=[round(v/cell,4) for v in (x0,y0,x1,y1)]
    if f<1: im=im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS)
    im.save(f'assets/obj/{name}.png'); height(a[y0:y1,x0:x1],f'assets/obj/{name}.h.png'); print(name,im.size,META[name])
def matte(c,tol,name):
    h,w,_=c.shape; e=8; b=np.median(np.concatenate([c[e:40].reshape(-1,3),c[-40:-e].reshape(-1,3),c[:,e:40].reshape(-1,3),c[:,-40:-e].reshape(-1,3)]),0); d=np.abs(c-b).max(2); ds=nd.gaussian_filter(d,1)
    T=np.full((h,1),float(tol)); 
    if name.startswith('shop'): T[:int(h*.78)]=5
    if name in('rocket','eye','plate','noodles','page','tooth'): T[:]=5
    bgm=ds<T; bgm[:e]=bgm[-e:]=True; bgm[:,:e]=bgm[:,-e:]=True
    l,n=nd.label(bgm); bg=l==l[0,0]
    # enclosed gaps showing the backdrop
    z=nd.sum(bgm,l,range(1,n+1)); mean=nd.mean(d,l,range(1,n+1)); rough=nd.standard_deviation(c.mean(2),l,range(1,n+1)); lim={'crane':25,'cart':60,'pizza':250,'bags':60}.get(name,900)
    keep={'tooth','eye','page','shopR','shopC','shopD','shopS','shopX','plate','rocket','villa','bars','clapper','perfume','coffee','noodles','tower','box','boxopen','heart','play','mega','shoe','shoe2','trophy','latte','bell','wa','chat','watch','ball','speaker','chicken','villa','clapper','maglove'}
    for i in range(n):
        if i+1!=l[0,0] and z[i]>lim and rough[i]<4 and name not in keep: bg|=l==i+1
    if name in('latte','trophy','shopS'):  # one big hole: the handle
        for i in range(n):
            if i+1!=l[0,0] and z[i]>1500 and mean[i]<tol*.8 and rough[i]<3.5 and (name!='shopS' or nd.center_of_mass(l==i+1)[0]<h*.16): bg|=l==i+1
    if name=='heartsteth':
        g=nd.binary_opening(np.abs(nd.gaussian_filter(c,(1,1,0))-b).max(2)<24,iterations=3); l2,k2=nd.label(g); z2=nd.sum(g,l2,range(1,k2+1)); bg|=nd.binary_dilation(np.isin(l2,[i+1 for i,q in enumerate(z2) if q>h*w*.0015]),iterations=2)&(np.abs(c-b).max(2)<60)
    if name=='door': bg|=nd.binary_opening((c.min(2)>246),iterations=3)
    if name in('pizza','hp','donut'): bg|=nd.binary_opening((c.min(2)>250),iterations=2)
    s=~bg; s=nd.binary_opening(s,iterations=1 if name in('crane','cart','bags','villa','tower','noodles') else 2); l,n=nd.label(s); z=nd.sum(s,l,range(1,n+1)); s=np.isin(l,[i+1 for i,q in enumerate(z) if q>max(z)*(.004 if name in('hpx','shopR','shopC') else .06)])
    if name in('eye','plate'):
        from scipy.spatial import ConvexHull; from PIL import ImageDraw
        s=nd.binary_opening(s,iterations=6); q=np.argwhere(s)[:,::-1]; q=q[ConvexHull(q).vertices]; m=Image.new('L',(w,h),0); (ImageDraw.Draw(m).ellipse([int(q[:,0].min())+1,int(q[:,1].min())+1,int(q[:,0].max())-1,int(q[:,1].max())-1],fill=1) if name=='eye' else ImageDraw.Draw(m).polygon([tuple(map(int,p)) for p in q],fill=1)); s=np.asarray(m)>0
    if name=='rocket': f=nd.binary_fill_holes(nd.binary_closing(np.pad(s,40),iterations=14))[40:-40,40:-40]; s[:int(h*.6)]=f[:int(h*.6)]
    if name=='noodles': f=nd.binary_closing(np.pad(s,40),iterations=12)[40:-40,40:-40]; s[int(h*.42):]=f[int(h*.42):]
    B={'shopR':(107,517,582),'shopC':(108,517,579),'shopD':(107,525,579),'shopS':(104,520,572),'shopX':(104,531,563)}.get(name)
    if B: k=h/628; s[:,:int(B[0]*k)]=s[:,int(B[1]*k):]=False; s[int(B[2]*k):]=False
    if name=='shopD':
        from scipy.spatial import ConvexHull; from PIL import ImageDraw
        k=h/628; q=np.argwhere(nd.binary_opening(s[:int(186*k)],iterations=4))[:,::-1]; q=q[ConvexHull(q).vertices]; m=Image.new('L',(w,h),0); (ImageDraw.Draw(m).ellipse([int(q[:,0].min())+1,int(q[:,1].min())+1,int(q[:,0].max())-1,int(q[:,1].max())-1],fill=1) if name=='eye' else ImageDraw.Draw(m).polygon([tuple(map(int,p)) for p in q],fill=1)); s|=(np.asarray(m)>0)
        s[:int(172*k),:int(224*k)]=False; s[:int(172*k),int(409*k):]=False
    for x,y in {'shopC':[(438/628,159/628)],'shopS':[(318/628,80/628)],'latte':[(513/628,414/628)],'bell':[(255/500,55/500)]}.get(name,[]):
        l,_=nd.label(np.abs(nd.gaussian_filter(c,(1,1,0))-c[int(y*h),int(x*w)]).max(2)<12); q=l==l[int(y*h),int(x*w)]; print(name,'hole',q.mean()); s&=~q if q.mean()<.05 else True
    if name=='perfume': s[:,:int(w*.277)]=False; s[int(h*.918):]=False; s[:,int(w*.772):]=False
    if name=='tooth': s[int(h*.86):,:int(w*.40)]=False; s[int(h*.86):,int(w*.70):]=False
    it=2 if name in('crane','cart','bags','tower','hpx') else 3
    return np.clip(nd.gaussian_filter(nd.binary_erosion(s,iterations=it).astype(np.float32),1.1)*1.15,0,1)
def poly(shape,pts,cell):
    from PIL import ImageDraw
    m=Image.new('L',(shape[1],shape[0]),0); ImageDraw.Draw(m).polygon([(x*cell,y*cell) for x,y in pts],fill=255); return nd.gaussian_filter(np.asarray(m)/255.,.8)
def main(todo):
    for n in todo:
        if n in S:
            im=load(n,2)
            for c,nm in zip(cells(im,1024,False),S[n]):
                if nm: Image.fromarray(c.astype(np.uint8)).save(f'assets/scn/{nm}.jpg',quality=93)
            continue
        big=n in('01','02','03','04','05','06'); im=load(n,2)
        for c,nm in zip(cells(im,1280 if big else 1024,big),N[n]):
            if not nm: continue
            a=matte(c,TOL.get(n,8),nm); cell=c.shape[0]; h=a.shape
            U=lambda pts:[(x/628,y/628) for x,y in pts]
            if nm=='hpx':
                cuts=[(0,776),(780,813),(813,872),(872,960),(960,1059),(1059,1116),(1120,1154),(1154,1280)]
                top=poly(h,U([(200,150),(430,150),(430,308),(385,314),(330,314),(262,314),(200,314)]),cell); save(c,a*top,'hpx0',cell,700)
                for q,(x0,x1) in enumerate(cuts):
                    m=np.zeros(h,np.float32); m[:,round((x0-652)/628*cell) if x0 else 0:round((x1-652)/628*cell)]=1; sub=a*(1-top)*m; l,k=nd.label(sub>.3); z=nd.sum(sub,l,range(1,k+1)); save(c,sub*nd.binary_dilation(l==1+np.argmax(z),iterations=2),f'hpx{q+1}',cell,700)
                continue
            save(c,a,nm,cell)
            if nm=='box':
                lid=poly(h,U([(0,0),(628,0),(628,268),(594,283),(289,441),(42,275),(0,250)]),cell); save(c,a*lid,'boxlid',cell); save(c,a*(1-lid),'boxbody',cell)
            if nm=='boxopen': fr=poly(h,U([(38-3,221),(292,408),(592+3,219),(600,628),(0,628)]),cell); save(c,a*fr,'boxfront',cell)
            if nm=='rocket': fl=poly(h,U([(0,443),(628,443),(628,628),(0,628)]),cell)*poly(h,U([(286,443),(344,443),(368,476),(368,628),(262,628),(262,476)]),cell); save(c,a*(1-fl),'rocketbody',cell); save(c,a*fl,'flame',cell,500)
            if nm=='clapper':
                q=lambda p:[(x/501,y/501) for x,y in p]; up=poly(h,q([(50,125),(400,0),(480,20),(480,95),(130,180),(95,181),(60,181)]),cell)
                save(c,a*up,'claptop',cell); save(c,a*(1-up),'clapbase',cell)
    json.dump(META,open('assets/obj/meta.json','w'))
if __name__=='__main__': main(sys.argv[1:] or list(N)+list(S))
