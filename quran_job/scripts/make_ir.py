# Synthetic stereo impulse response of a large stone mosque hall (RT60 ~3.2s)
import numpy as np, wave, sys
sr=48000; rt=float(sys.argv[2]) if len(sys.argv)>2 else 3.2; n=int(sr*rt*1.1); rng=np.random.default_rng(7)
t=np.arange(n)/sr; env=np.exp(-6.91*t/rt)
out=[]
for ch in range(2):
    x=rng.standard_normal(n)*env
    # darker tail: progressive lowpass (stone + air absorption)
    y=np.zeros(n); a=0.0
    for i in range(n):
        k=0.55+0.4*min(t[i]/rt,1.0); a=k*a+(1-k)*x[i]; y[i]=a
    y[:int(0.045*sr)]=0                      # pre-delay 45 ms
    for d,g in [(0.021,.5),(0.033,.42),(0.047,.36),(0.061,.3),(0.083,.25),(0.11,.2)]:
        j=int((d+0.004*ch)*sr); y[j]+=g*(1 if ch==0 else -1)**int(d*1000)   # early reflections
    out.append(y)
ir=np.stack(out,1); ir/=np.abs(ir).max(); ir=(ir*32767*0.9).astype('<i2')
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(ir.tobytes()); w.close()
