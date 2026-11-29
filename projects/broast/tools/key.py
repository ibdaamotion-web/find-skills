import sys, subprocess, numpy as np
src, dst = sys.argv[1], sys.argv[2]
ss = sys.argv[3] if len(sys.argv)>3 else "0"; dur = sys.argv[4] if len(sys.argv)>4 else "20"
W,H=720,1280
dec=subprocess.Popen(["ffmpeg","-v","error","-ss",ss,"-t",dur,"-i",src,"-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgba","-s",f"{W}x{H}","-r","24","-i","-",
  "-c:v","libvpx-vp9","-pix_fmt","yuva420p","-b:v","6M","-auto-alt-ref","0","-deadline","good","-cpu-used","4","-row-mt","1",dst],stdin=subprocess.PIPE)
n=0
while True:
    b=dec.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    f=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)
    r,g,bb=f[...,0],f[...,1],f[...,2]
    d=g-np.maximum(r,bb)
    a=1-np.clip((d-22)/(60-22),0,1)
    # despill
    m=np.maximum(r,bb); g2=np.where(g>m, m+(g-m)*0.15, g)
    out=np.dstack([r,g2,bb,a*255]).clip(0,255).astype(np.uint8)
    # kill letterbox/edges: nothing
    enc.stdin.write(out.tobytes()); n+=1
enc.stdin.close(); enc.wait(); print(dst,n)
