# slice the photo sheets, fill every blank screen/box, save full cells -> multi/img ; screen corners -> multi/img/quads.json
import numpy as np, json, os
from PIL import Image
from scipy import ndimage as nd
N={1:['k_scroll','k_happy','k_papers','k_phone'],2:['k_dish','k_rider','k_clinic','k_law'],3:['k_villa','k_shoe','k_ac','k_studio'],5:['u_walk','u_sofa','u_board','u_phone'],6:['u_coffee','u_dentist','u_fish','u_car'],7:['u_garage','u_flat','u_law','u_city']}
K=2; X=[(1,464),(478,940)]; Y=[(1,829),(843,1671)]
# (cell, texture, corners TL TR BR BL in sheet px, mode, opacity)
Q=[('k_rider','box',[(682.8,468.2),(884.5,469.4),(889.1,635.9),(683.6,635.9)],'over',.95),
('k_studio','monL',[(479.2,1087.6),(727.5,1109.4),(727.5,1287.7),(480,1296)],'over',1),('k_studio','monR',[(742.2,1112.8),(921.7,1127.5),(921.7,1285.1),(742.2,1286.8)],'over',1),
('u_board','tab',[(1.7,1088.9),(234.7,1015.7),(340.1,1142.4),(94.1,1229.5)],'glass',.97),
('k_clinic','xray',[(387.2,1016.8),(537,1012),(537,1133),(387.2,1133)],'dark',1),('u_dentist','xray',[(870,381),(952,376),(952,470),(870,470)],'dark',1),('u_dentist','xray',[(514,366),(590,366),(590,430),(514,430)],'dark',1),
('u_law','book',[(69.8,1389),(265,1362.6),(502,1405),(315,1450.6)],'over',.8),('k_phone','phoneK',[(620,964),(828,964),(828,1417),(619,1417)],'key',1),('u_phone','phoneU',[(641,1003),(819,1003),(819,1418),(642,1418)],'key',1)]
def coeffs(dst,w,h):
    s=[(0,0),(w,0),(w,h),(0,h)]; A=[];B=[]
    for (x,y),(u,v) in zip(dst,s): A+= [[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; B+=[u,v]
    return np.linalg.solve(np.array(A,float),np.array(B,float))
quads={}
for n,names in N.items():
    im=Image.open(f'out/mu/{n}.png').convert('RGB')
    for i,nm in enumerate(names):
        x0,x1=X[i%2]; y0,y1=Y[i//2]; a=np.asarray(im.crop((x0*K,y0*K,x1*K,y1*K))).astype(np.float32); H,W,_=a.shape
        for c,t,q,mode,op in Q:
            if c!=nm: continue
            d=[((x-x0)*K,(y-y0)*K) for x,y in q]; tx=Image.open(f'multi/tex/{t}.png').convert('RGBA')
            f=max(tx.width/max(abs(d[1][0]-d[0][0]),abs(d[2][0]-d[3][0])),1); S=3  # supersample for clean edges
            p=tx.transform((W*S,H*S),Image.PERSPECTIVE,coeffs([(x*S,y*S) for x,y in d],tx.width,tx.height),Image.BICUBIC).resize((W,H),Image.LANCZOS)
            p=np.asarray(p).astype(np.float32); al=p[...,3:]/255*op; col=p[...,:3]; L=nd.gaussian_filter(a.mean(2),(5,5))[...,None]
            if mode=='key':
                g=a[...,1]-np.maximum(a[...,0],a[...,2]); k=np.clip((g-25)/70,0,1); k=nd.gaussian_filter(k,.7)[...,None]
                sp=np.minimum(a[...,1],np.maximum(a[...,0],a[...,2])+6); near=nd.binary_dilation(k[...,0]>.05,iterations=8); a[...,1]=np.where(near,sp,a[...,1]); a=a*(1-k)+(col*al+8*(1-al))*k*.97
                quads[nm]=dict(quad=[[round(x/W,4),round(y/H,4)] for x,y in d],size=[W,H])
            elif mode=='dark': 
                th=125 if nm=='u_dentist' else 78; m=np.clip((th-a.max(2))/30,0,1); m=nd.gaussian_filter(m,1.2)[...,None]; col=nd.gaussian_filter(col,(2.2,2.2,0)) if nm=='u_dentist' else nd.gaussian_filter(col,(.9,.9,0)); a=255-(255-a)*(255-col*al*m*.8)/255
            elif mode=='glass': a=a*(1-al)+np.clip(col*.9+a*.35,0,255)*al  # keeps the reflections
            elif t=='box': sh=np.clip(L/np.percentile(L[al[...,0]>.1],60),.7,1.12); a=a*(1-al)+np.clip(col*.93*sh,0,255)*al
            elif t=='book': a=a*(1-al)+np.clip(col*(L/150+.35),0,255)*al
            else: a=a*(1-al)+col*.94*al
        Image.fromarray(a.clip(0,255).astype(np.uint8)).save(f'multi/img/{nm}.jpg',quality=94)
json.dump(quads,open('multi/img/quads.json','w'))
