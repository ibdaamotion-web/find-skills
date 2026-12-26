import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
S='/tmp/claude-0/s/322451977111/scratchpad/';OUT=S+'v4/a/'
def poly(size,pts,inset=0,blur=1.1):
    k=3;m=Image.new('L',(size[0]*k,size[1]*k));ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in pts],fill=255);m=m.resize(size,1)
    if inset:m=m.filter(ImageFilter.MinFilter(2*inset+1))
    return m.filter(ImageFilter.GaussianBlur(blur))
def bleed(rgb,core):            # pull clean inside colour out over the edge, no background fringe
    i=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);return rgb[i[0],i[1]]
def save(rgb,m,name,w,core_e=5):
    A=np.asarray(m);rgb=bleed(np.asarray(rgb.convert('RGB')),nd.binary_erosion(A>250,iterations=core_e));o=Image.fromarray(np.dstack([rgb,A]).astype('uint8'),'RGBA');bb=o.getchannel('A').point(lambda v:255*(v>20)).getbbox();o=o.crop(bb)
    if w:o=o.resize((w,round(o.height*w/o.width)),1)
    o.save(OUT+name+'.png');print(name,bb,o.size);return bb
def big(m):
    l,n=nd.label(m);return l==1+np.argmax(nd.sum(m,l,range(1,n+1)))
# ---- gift: separate lid and two box faces
g=Image.open(S+'sr/gift.png').convert('RGB');a=np.asarray(g,float);yy=np.mgrid[:a.shape[0],:a.shape[1]][0]
red=(a[...,0]-a[...,1]>46)&(yy<345);bow=nd.binary_erosion(big(nd.binary_opening(nd.binary_fill_holes(nd.binary_closing(red,iterations=3)),iterations=3)),iterations=2);bow=Image.fromarray((bow*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)).point(lambda v:max(0,min(255,int((v-100)*3.2))))
LT=[(47,352),(58,341),(215,311),(290,304),(1060,310),(1118,322),(1286,365),(1299,378),(1301,602)]
LB=[(1190,626),(1140,645),(1062,684),(1052,689),(1040,664),(880,697),(570,752),(290,661),(152,611),(56,577),(49,568)]
lid=np.maximum(np.asarray(poly(g.size,LT+LB,1)),np.asarray(bow))
LF=[(75,560),(290,620),(570,710),(584,1364),(352,1270),(330,1268),(200,1206),(185,1196),(95,1153)];RF=[(568,710),(880,650),(1282,575),(1277,1186),(1048,1251),(862,1301),(583,1364)]
lidI=Image.fromarray(lid);le=np.asarray(poly(g.size,[(152,611),(290,661),(570,752),(880,697),(1052,689),(1062,684),(1140,645),(1301,602),(1301,300),(47,300),(49,568)],0,.8))
full=Image.new('RGBA',g.size)
for n,p in(('giftA',LF),('giftB',RF)):
    m=np.minimum(np.asarray(poly(g.size,p,1)),255-le);q=Image.fromarray(np.dstack([bleed(a.astype('uint8'),nd.binary_erosion(m>250,iterations=5)),m]),'RGBA');q.save(OUT+n+'.png');full.alpha_composite(q)
q=Image.fromarray(np.dstack([bleed(a.astype('uint8'),nd.binary_erosion(lid>250,iterations=4)),lid]),'RGBA');q.save(OUT+'giftL.png')
# closed box: body slightly under the lid so there is no seam
m=np.maximum(np.maximum(np.asarray(poly(g.size,LF,1)),np.asarray(poly(g.size,RF,1))),lid);inner=np.asarray(poly(g.size,[(570,720),(590,720),(590,1358),(572,1355)],0,.5));m=np.maximum(m,inner)
Image.fromarray(np.dstack([bleed(a.astype('uint8'),nd.binary_erosion(m>250,iterations=5)),m]),'RGBA').save(OUT+'gift.png');print('gift',g.size)
# ---- drop + heart: colour mask, crisp edge
for n,w in(('drop',640),('heart',1000)):
    p=Image.open(S+f'sr/{n}.png').convert('RGB');a=np.asarray(p,float);m=nd.binary_fill_holes(nd.binary_closing(np.pad(big((a[...,0]-a[...,1])>58),40),iterations=14 if n=='heart' else 5))[40:-40,40:-40]
    m=nd.binary_erosion(nd.binary_opening(m,iterations=2),iterations=4);m=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(5)).point(lambda v:max(0,min(255,int((v-96)*4))));save(p,m,n,w,3)
# ---- tubes: symmetric silhouette from measured edges
def edges(a,bg,y0,y1,x0,x1,th):
    d=np.abs(a-bg).max(2);L=[];R=[]
    for y in range(y0,y1):
        z=np.where(d[y,x0:x1]>th)[0];L.append(x0+z[0] if len(z) else np.nan);R.append(x0+z[-1] if len(z) else np.nan)
    return np.array(L,float),np.array(R,float)

def tubemask(im,ax,capL,neck,body,bot,y1):   # left-side profile mirrored on the axis
    k=4;W,H=im.size;m=Image.new('L',(W*k,H*k));d=ImageDraw.Draw(m);P=[(x,y) for x,y in capL];P=P+[(2*ax-x,y) for x,y in P[::-1]];d.polygon([(x*k,y*k) for x,y in P],fill=255)
    r=ax-body;ry=r*1.09;cy=bot-ry;d.polygon([(neck*k,(y1-3)*k),((2*ax-neck)*k,(y1-3)*k),((2*ax-body)*k,cy*k),(body*k,cy*k)],fill=255);d.ellipse((body*k,(cy-ry)*k,(2*ax-body)*k,bot*k),fill=255);return m.resize((W,H),1).filter(ImageFilter.GaussianBlur(.7))
t=Image.open('/root/.claude/uploads/d6f52020-1f34-5129-b95d-9ddcff11c1e4/992ad52e-image.png').convert('RGB')
off=[(33,1),(19,5),(10,16),(7,44),(4,216),(1,225),(1,236),(6,240)]
m=tubemask(t,470.8,[(321.5+o,156+y) for o,y in off],357.5,361.8,1542,396);m.save(S+'sr/tube_a.png')
# empty tube: clean see-through glass, crisp label from the big photo
e=Image.open(S+'sr/empty.png').convert('RGB');a=np.asarray(e,float);H,W=a.shape[:2];yy,xx=np.mgrid[:H,:W]
M=np.asarray(tubemask(e,199,[(74,35),(60,37),(50,42),(46,56),(43,120),(42,262),(40,268),(40,288),(46,296)],69,79,1440,296),float)
v=a.mean(2);bg=212.;hl=np.clip((v-bg-6)/36,0,1);dk=np.clip((bg-8-v)/120,0,1);glass=nd.gaussian_filter(((yy>297)).astype(float),1.2)
al=np.clip(.10+hl*.9+dk*1.0,0,1);cap=bleed(a.astype('uint8'),nd.binary_erosion((M>250)&(yy<294),iterations=4)).astype(float)
col=np.where((hl>dk)[...,None],252.,np.array([58.,70,96]));rim=np.clip(1-nd.distance_transform_edt(M>128)/9,0,1)*(yy>297);al=np.maximum(al,rim*.62);col=col*(1-rim[...,None]*.8)+np.array([92.,108,140])*rim[...,None]*.8
G=glass[...,None];rgb=np.where(yy[...,None]<296,cap,col);A=M/255*np.where(yy<297,1,al)*255
E=Image.fromarray(np.dstack([rgb,A]).clip(0,255).astype('uint8'),'RGBA').crop((36,30,362,1444));E.save(S+'sr/emptyC.png');print('empty',E.size)
