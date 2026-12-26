import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from cut2 import S
p=Image.open(S+'sr/cal.png').convert('RGB');a=np.asarray(p,float);W,H=p.size
m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon([(80,92),(1274,92),(1275,320),(1297,1400),(41,1400),(77,320)],fill=255);m=np.asarray(m).copy()
r=np.zeros((H,W));g=a.mean(2);r[:130]=np.clip((178-g[:130])/50,0,1)*255;r[60:130][g[60:130]>236]=255   # wire rings above the page
m=Image.fromarray(np.maximum(m,r).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
p.putalpha(m);bb=(36,18,1302,1404);p=p.crop(bb);p.resize((1200,round(1200*p.height/p.width)),1).save(S+'v3/a/cal.png');print(p.size)
