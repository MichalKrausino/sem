# Recorded instruments from two free libraries (CC0): VCSL and VSCO 2 CE by Versilian Studios. Loads a file, finds where it starts and which note it really plays.
import os, re
import numpy as np
from scipy.signal import resample_poly
SR=44100; R={'c':'/home/claude/sgossner/vcsl/','v':'/home/claude/sgossner/vsco-2-ce/'}; PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def load(p):
    b=open(p,'rb').read(); i=12; fmt=d=None
    while i+8<=len(b):
        k=b[i:i+4]; n=int.from_bytes(b[i+4:i+8],'little')
        if k==b'fmt ': fmt=b[i+8:i+8+n]
        if k==b'data': d=b[i+8:i+8+n]
        i+=8+n+(n&1)
    tag=int.from_bytes(fmt[0:2],'little'); ch=int.from_bytes(fmt[2:4],'little'); sr=int.from_bytes(fmt[4:8],'little'); bits=int.from_bytes(fmt[14:16],'little')
    if tag==0xFFFE: tag=int.from_bytes(fmt[24:26],'little')
    if bits==16: a=np.frombuffer(d[:len(d)//2*2],'<i2').astype(np.float64)/32768
    elif bits==24: q=np.frombuffer(d[:len(d)//3*3],np.uint8).reshape(-1,3); a=((q[:,0].astype(np.int32)<<8)|(q[:,1].astype(np.int32)<<16)|(q[:,2].astype(np.int32)<<24)).astype(np.float64)/2147483648
    elif tag==3: a=np.frombuffer(d,'<f4').astype(np.float64)
    else: a=np.frombuffer(d,'<i4').astype(np.float64)/2147483648
    a=a[:len(a)//ch*ch].reshape(-1,ch)
    if sr!=SR: g=np.gcd(sr,SR); a=resample_poly(a,SR//g,sr//g,axis=0)
    return a
def name(p):
    q=re.findall(r'(?:^|[_ ])([A-G])(#?)(\d)(?=[_. ])',os.path.basename(p))
    return None if not q else PC[q[-1][0]]+(1 if q[-1][1] else 0)+12*int(q[-1][2])
def pitch(m,guess):
    n=min(len(m),int(SR*1.2)); s=m[int(n*0.25):n]; s=s-s.mean(); N=1<<int(np.ceil(np.log2(len(s)*2))); w=np.hanning(len(s)); ac=np.fft.irfft(np.abs(np.fft.rfft(s*w,N))**2); S=np.abs(np.fft.rfft(s*w,N*2)); fr=lambda f:int(round(f*N*2/SR)); best=None
    for g in guess:
        f0=440*2**((g-69)/12); a,b=int(SR/(f0*2**(0.7/12))),int(SR/(f0*2**(-0.7/12)))+2
        if b>=len(ac)//2 or a<4: continue
        k=a+int(np.argmax(ac[a:b])); v=ac[k]/ac[0]
        if 0<k<len(ac)-1: y0,y1,y2=ac[k-1],ac[k],ac[k+1]; k=k+0.5*(y0-y2)/(y0-2*y1+y2+1e-12)
        f=SR/k; e=sum(S[max(0,fr(f*h)-3):fr(f*h)+4].max() for h in (1,2,3)); o=sum(S[max(0,fr(f*h)-3):fr(f*h)+4].max() for h in (0.5,1.5) if fr(f*h)>3); q=v-0.6*o/(e+1e-9)
        if best is None or q>best[0]: best=(q,69+12*np.log2(f/440))
    return best
class Smp:
    def __init__(s,root,p,oct=(12,24,0)):
        a=load(R[root]+p); m=a.mean(1); s.p=p; pk=np.abs(m).max() or 1e-9; on=int(np.argmax(np.abs(m)>pk*0.03)); s.on=max(0,on-int(SR*0.004)); s.x=m[s.on:]; s.pk=pk; b=name(p); s.m=None
        if b is not None: q=pitch(s.x,[b+o for o in oct]); s.m=None if q is None else float(q[1]); s.q=q[0] if q else 0
if __name__=='__main__':
    for root,f in (('c','/tmp/vcsl_sel.txt'),('v','/tmp/vsco_sel.txt')):
        last=''
        for p in open(f).read().split('\n'):
            if not p: continue
            d=os.path.dirname(p)
            if d!=last: print('\n== '+d); last=d
            s=Smp(root,p); e=np.maximum.accumulate(np.abs(s.x[::-1]))[::-1]; end=int(np.argmax(e<s.pk*0.02)) if (e<s.pk*0.02).any() else len(s.x); S=np.abs(np.fft.rfft(s.x[:SR//2])); c=(S*np.arange(len(S))).sum()/S.sum()*SR/min(len(s.x),SR//2); print(f"{os.path.basename(p)[:34]:34s} len {end/SR:4.1f} pk {s.pk:.2f} cen {c:5.0f}"+(f" m {s.m:6.2f} q {s.q:.2f}" if s.m else ''))
