import cv2,numpy as np,json,sys
from concurrent.futures import ProcessPoolExecutor
IMG="lib/x_three-globe-2.45.7/package/example/img/"
def noise(h,w,s,seed):
    r=np.random.default_rng(seed); n=r.random((int(h/s)+3,int(w/s)+3)).astype(np.float32)
    return cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC)
def fbm(h,w,s,seed): return sum(noise(h,w,max(2,s/2**i),seed+i)/2**i for i in range(4))/1.875-.5
def hexc(x): return np.float32([int(x[4:6],16),int(x[2:4],16),int(x[0:2],16)])
def rings(j,geomtypes=("Polygon","MultiPolygon")):
    for f in j["features"]:
        g=f["geometry"]
        if g["type"]=="Polygon": yield g["coordinates"],f["properties"]
        elif g["type"]=="MultiPolygon":
            for p in g["coordinates"]: yield p,f["properties"]
T=(18,2,-14,-32)
def build(lon0,lon1,lat0,lat1,ppd,name):
    W,H=int((lon1-lon0)*ppd),int((lat1-lat0)*ppd); k=ppd/40
    P=lambda c:np.round(np.stack([(np.array(c)[:,0]-lon0)*ppd,(lat1-np.array(c)[:,1])*ppd],1)*16).astype(np.int32)
    land=np.zeros((H,W),np.uint8)
    for p,_ in rings(json.load(open("geo/ne_10m_land.json"))):
        cv2.fillPoly(land,[P(r) for r in p],255,cv2.LINE_AA,4)
    lakes=np.zeros((H,W),np.uint8)
    for p,_ in rings(json.load(open("geo/ne_50m_lakes.json"))): cv2.fillPoly(lakes,[P(r) for r in p],255,cv2.LINE_AA,4)
    n_,lb_,st_,_c=cv2.connectedComponentsWithStats((land>127).astype(np.uint8)); keep=st_[:,4]>.12*ppd*ppd; land=np.where(cv2.dilate(keep[lb_].astype(np.uint8)*(lb_>0).astype(np.uint8),np.ones((3,3)))>0,land,0).astype(np.uint8)
    L=land.astype(np.float32)/255
    def crop(f):
        im=cv2.imread(f).astype(np.float32); h,w=im.shape[:2]
        mx=(np.linspace(lon0,lon1,W,False)+180)/360*w; my=(90-np.linspace(lat1,lat0,H,False))/180*h
        X,Y=np.meshgrid(mx.astype(np.float32),my.astype(np.float32)); return cv2.remap(im,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    bm=crop(IMG+"earth-blue-marble.jpg"); el=crop(IMG+"earth-topology.png")[...,0].clip(0,255)
    if name=="map":
        np.save("tex/el.npy",cv2.resize(el*L,(W//4,H//4),interpolation=cv2.INTER_AREA)); cv2.imwrite("tex/height.png",cv2.resize(cv2.GaussianBlur(el*L,(0,0),14*k),(636,468)))
    # vegetation index from satellite colour
    b,g,r=[cv2.GaussianBlur(bm[...,i],(0,0),9*k) for i in range(3)]
    dry=((r-g)*1.2+(r+g)*.22); dry=cv2.GaussianBlur(dry,(0,0),7*k)+fbm(H,W,60*k,3)*22
    lat=np.linspace(lat1,lat0,H)[:,None].astype(np.float32); al_=np.abs(lat+0)
    wet=np.exp(-(lat/9.5)**2)*60+np.clip((al_-31)/9,0,1)*34+np.where(lat<0,np.exp(-((lat+16)/9)**2)*22,0)
    dry=(r-b)*.0+cv2.GaussianBlur((r-g)*1.5+(r+g+b)*.12,(0,0),10*k)+fbm(H,W,70*k,3)*20-wet
    print(name,[round(float(np.percentile(dry[L>.5],q))) for q in(10,25,40,55,70,85)],flush=True)
    grain=fbm(H,W,5*k,11)*9+(np.random.default_rng(1).random((H,W)).astype(np.float32)-.5)*9+fbm(H,W,400*k,5)*16
    def layer(base,mask,col,sh=9,op=.42,edge=True):
        d=max(1,int(5*k)); M=np.float32([[1,0,d],[0,1,d*1.5]]); s=cv2.GaussianBlur(cv2.warpAffine(mask,M,(W,H)),(0,0),sh*k)
        base=base*(1-op*s[...,None]*(1-mask[...,None]))
        c=col+grain[...,None]
        if edge:
            hi=cv2.warpAffine(mask,np.float32([[1,0,2*k],[0,1,2.6*k]]),(W,H)); c=c+np.clip(mask-hi,0,1)[...,None]*34
        return base*(1-mask[...,None])+c*mask[...,None]
    dist=cv2.distanceTransform((land<128).astype(np.uint8),cv2.DIST_L2,5)/ppd+fbm(H,W,90*k,8)*.9
    img=np.ones((H,W,3),np.float32)*hexc("0b4f6c")+grain[...,None]
    ss=lambda x,w:np.clip(x/w+.5,0,1).astype(np.float32)
    for t,c in((6.2,"0f6684"),(3.4,"15809c"),(1.55,"2a9db4"),(.62,"63c1c9")): img=layer(img,ss(t-dist,.05),hexc(c),8,.35)
    img=layer(img,L,hexc("f3d08a"),14,.55)
    for t,c in((T[0],"e3c987"),(T[1],"cfc97f"),(T[2],"b4c274"),(T[3],"97b567")):
        m=ss(t-dry,2.2*1.0)*L
        img=layer(img,cv2.GaussianBlur(m,(0,0),1.2*k),hexc(c),7,.28)
    # hillshade
    e=cv2.GaussianBlur(el,(0,0),5*k); gx=cv2.Sobel(e,cv2.CV_32F,1,0); gy=cv2.Sobel(e,cv2.CV_32F,0,1)
    hs=np.clip((gx+gy)*-.045*(1/k),-.2,.14)*L; img*=1+hs[...,None]
    img=layer(img,lakes.astype(np.float32)/255,hexc("2a9db4"),2,.1,False)
    riv=np.zeros((H,W),np.uint8)
    for f in json.load(open("geo/ne_50m_rivers_lake_centerlines.json"))["features"]:
        g=f["geometry"]
        if not g or f["properties"].get("scalerank",9)>4: continue
        for ls in ([g["coordinates"]] if g["type"]=="LineString" else g["coordinates"]):
            cv2.polylines(riv,[P(ls)],False,255,max(1,int(3.4*k)),cv2.LINE_AA,4)
    m=(riv/255.*L*.75).astype(np.float32)[...,None]; img=img*(1-m)+hexc("3aa3b8")*m
    cv2.imwrite(f"tex/{name}.jpg",img.clip(0,255).astype(np.uint8),[1,93])
    if name!="map": return
    R={"r":[[(-13.5,9.5),(-13.5,7.5),(-9,3.5),(-7.5,3.5),(-4,4),(-2,4),(.9,5),(.7,7),(-2.5,7.4),(-6,7.1),(-8.5,8.1),(-10.5,9)],
      [(4,6.4),(4,4),(8,3),(9,2),(8,-1),(11,-5.2),(13,-5),(16,-4),(20,-5),(24,-5.2),(27,-4),(29,-1.5),(29.5,1.5),(28,3.5),(24,4.2),(19,4),(15,4.5),(11,6),(8,6.8)],
      [(49.3,-11.5),(51.5,-15.5),(50.5,-18),(49.2,-21.5),(47.8,-25.5),(46.4,-24.8),(47.2,-21.5),(48.1,-18),(48.4,-15)]],
     "m":[[(-10.5,30.3),(-7,36.5),(-2,36),(3,38),(11.5,38),(11,35.6),(8,35.3),(3,35),(-2,33.8),(-5,32.3),(-8,30.6)],[(19.8,33),(23.4,33.3),(22.7,32.1),(20.2,31.4)],[(17,-31.8),(17.8,-35),(20,-35.5),(26,-34.6),(25.2,-33.4),(20.5,-33),(19,-31.6)]]}
    seeds={"r":[(-8,6),(20,0),(49,-17)],"m":[(-5,33.5),(21.5,32.5),(19,-34)]}
    rng=np.random.default_rng(4); fw,fh=W,H
    col=img*0; al=np.zeros((H,W),np.float32); order=np.zeros((H,W,3),np.uint8); X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); trees={}
    for key,c0 in(("r","1f6b34"),("m","8fae2e")):
        m=np.zeros((H,W),np.float32); o=np.full((H,W),1e9,np.float32); trees[key]=[]
        for q,(poly,s) in enumerate(zip(R[key],seeds[key])):
            pm=np.zeros((H,W),np.uint8); cv2.fillPoly(pm,[P(poly)],255,cv2.LINE_AA,4)
            soft=cv2.GaussianBlur(pm.astype(np.float32)/255,(0,0),12)+fbm(H,W,40,20+q)*.75
            pm=ss(soft-.5,.06)*L; pm=cv2.GaussianBlur(pm,(0,0),1); m=np.maximum(m,pm)
            sx,sy=(s[0]-lon0)*ppd,(lat1-s[1])*ppd; d=np.hypot(X-sx,Y-sy); d/=d[pm>.5].max(); o=np.where(pm>.02,np.minimum(o,d+fbm(H,W,30,9)*.25),o)
            ys,xs=np.where(pm>.9); n={"r":[34,110,26],"m":[44,8,20]}[key][q]; idx=rng.permutation(len(ys)); pts=[]
            md={"r":44,"m":34}[key]
            for i in idx:
                if all((xs[i]-a)**2+(ys[i]-b)**2>md*md for a,b in pts): pts.append((int(xs[i]),int(ys[i])))
                if len(pts)>=n: break
            trees[key]+=[[x/ppd+lon0,lat1-y/ppd,float(d[y,x]),q] for x,y in pts]
        c=hexc(c0)+grain[...,None]*1.2; hi=cv2.warpAffine(m,np.float32([[1,0,2.5],[0,1,3.2]]),(W,H)); c=c+np.clip(m-hi,0,1)[...,None]*60
        # canopy dabs
        can=np.zeros((H,W),np.float32)
        ys,xs=np.where(m>.8)
        for i in rng.integers(0,len(ys),len(ys)//45): cv2.circle(can,(int(xs[i]),int(ys[i])),int(rng.integers(4,9)),float(rng.random()),-1,cv2.LINE_AA)
        c=c*(.82+.36*can[...,None]); col=col*(1-m[...,None])+c*m[...,None]; al=np.maximum(al,m)
        order[...,0 if key=="r" else 1]=np.where(m>.02,(o.clip(0,1.2)/1.2*250),255)
    cv2.imwrite("tex/forest.png",np.dstack([col,al*255]).clip(0,255).astype(np.uint8)); cv2.imwrite("tex/order.png",cv2.resize(order,(3180,2340))[...,::-1])
    json.dump(trees,open("tex/trees.json","w"))
if __name__=="__main__":
    a=[(-62,97,-55,62,40,"map"),(-180,180,-90,90,16,"world")]
    with ProcessPoolExecutor(2) as e: list(e.map(build,*zip(*a)))
