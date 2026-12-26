export const srand=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lin=(v,a,b)=>cl((v-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
export const E={l:x=>x,o2:x=>1-(1-x)**2,o3:x=>1-(1-x)**3,o5:x=>1-(1-x)**5,i2:x=>x*x,i3:x=>x*x*x,io:x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,
bk:x=>x<=0?0:1+2.7*(x-1)**3+1.7*(x-1)**2,bk2:x=>x<=0?0:1+3.6*(x-1)**3+2.6*(x-1)**2,el:x=>x<=0?0:x>=1?1:Math.pow(2,-9*x)*Math.sin((x*9-.75)*2*Math.PI/3)+1};
export const tw=(v,a,b,e='o3')=>E[e](lin(v,a,b));
export const trk=K=>v=>{if(v<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(v<=K[i][0]){const[a,p]=K[i-1],[b,q,e]=K[i],u=E[e||'io'](lin(v,a,b));return p.map((x,j)=>mix(x,q[j],u))}return K[K.length-1][1]};
