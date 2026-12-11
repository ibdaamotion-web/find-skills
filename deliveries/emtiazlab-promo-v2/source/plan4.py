import json,math,numpy as np
W=json.load(open('vo/words.json'))
x=np.fromfile('vo/vo16.raw',dtype='<i2').astype(float)/32768; SR=16000
starts=[0.0,2.18,4.82,7.64,11.52,13.96,16.34,18.96,23.78,26.9,31.02,35.44,39.18,41.42,45.48,49.86,54.14,56.42,59.52,61.5]
target=[0.1,1.7,3.3,5.3,7.3,9.3,11.0,13.6,19.3,22.9,27.4,30.4,33.3,35.8,39.3,44.3,48.0,50.3,54.6,56.3]
scene_first={3,5,7,8,10,12,14,15,17,18}
bounds=[0.0]
for i in range(1,20):
  prev=[w for w in W if w[0]<starts[i]-0.01][-1]
  lo,hi=prev[1]-0.05,starts[i]+0.03
  if hi<=lo: lo,hi=starts[i]-0.15,starts[i]+0.03
  a,b=int(lo*SR),int(hi*SR); fr=160
  e=[np.sqrt(np.mean(x[k:k+fr]**2)) for k in range(a,max(a+1,b-fr),fr//2)]
  bounds.append((a+int(np.argmin(e))*fr//2+fr//2)/SR)
bounds.append(len(x)/SR)
clips=[];off=0.1
for i in range(20):
  if i in scene_first: off+=0.15
  if i==7: off+=0.3
  # speech start inside clip (first word) for anchor
  ws=starts[i]
  clips.append(dict(i=i+1,a=bounds[i],b=bounds[i+1],s=bounds[i]+off,w=ws+off))
D=math.ceil((clips[-1]['b']+clips[-1]['s']-clips[-1]['a']+0.6)*2)/2
anc=[(0,0)]+[(target[i],clips[i]['w']) for i in range(20)]+[(60,D)]
anc[1]=(0.1,0.1)
print('D',D)
for p,q in zip(anc,anc[1:]): print("%.1f-%.1f -> %.2f-%.2f r=%.2f"%(p[0],q[0],p[1],q[1],(q[1]-p[1])/(q[0]-p[0])))
json.dump(dict(clips=clips,anchors=anc,D=D),open('vo/plan.json','w'))
