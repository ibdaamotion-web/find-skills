import json,bisect
Q=1.12
CH=[(.22,1.68,.50),(2.02,3.34,2.02),(3.6,4.62,3.88),(4.86,7.04,5.36),(7.28,9.17,8.48),(9.36,11.92,10.40),(12.0,14.02,13.24),(14.25,15.0,15.72),(15.31,16.13,16.48),(16.15,17.05,17.31),(17.28,18.49,19.30),(18.69,20.14,20.61),(20.42,21.75,22.52),(21.95,22.92,24.01),(23.2,24.85,25.42),(25.06,27.47,27.12),(27.8,28.42,29.88)]
GAP=[.05,.10,.18,.32,.04,.10,.14,.02,.02,.34,.08,.22,.08,.2,.05,.08]
SH=4/24;HIT=1.83;RIP=2.30+SH;n=2.44+SH;K=[[RIP,.34]];NV=[]
for i,(a,b,t) in enumerate(CH):
    d=(b-a)/Q;K+=[[n,t],[n+d,t+b-a]];NV.append(n);n+=d+(GAP[i] if i<len(GAP) else 0)
D=round((n+1.75)*24)/24;K.append([D,K[-1][1]+1.75])
def m(x):                                   # new time -> old scene time
    for (a,p),(b,q) in zip(K,K[1:]):
        if x<=b:return p+(q-p)*(x-a)/(b-a)
    return K[-1][1]
def inv(T):
    for (a,p),(b,q) in zip(K,K[1:]):
        if T<=q:return a+(b-a)*(T-p)/(q-p)
    return K[-1][0]
json.dump({'K':K,'D':D,'HIT':HIT,'RIP':RIP},open('tm.json','w'))
if __name__=='__main__':print(D,[(round(a,2),round(b,2)) for a,b in K])
