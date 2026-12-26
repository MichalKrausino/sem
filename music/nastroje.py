# The band under the ground: bagpipes, hurdy-gurdy, hammered dulcimer and monks are built from strings, reeds and throats; drums, brass, recorders and bows are recorded (CC0).
# python3 music/nastroje.py -> assets/kapela.m4a + src/audio/kapela.ts
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, resample
from vzorky import SR, Smp, load, R as ROOT, name
G=np.random.default_rng(11); HERE=os.path.dirname(os.path.abspath(__file__)); TAU=2*np.pi; hz=lambda m: 440*2**((m-69)/12)
def lp(x,f,o=2): return sosfilt(butter(o,min(.99,f/(SR/2)),'low',output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f/(SR/2),'high',output='sos'),x)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a/(SR/2),min(.99,b/(SR/2))],'band',output='sos'),x)
def peak(x,f,q,db):
    a=10**(db/40); w=TAU*f/SR; al=np.sin(w)/(2*q); b0,b1,b2,a0,a1,a2=1+al*a,-2*np.cos(w),1-al*a,1+al/a,-2*np.cos(w),1-al/a; return sosfilt(np.array([[b0/a0,b1/a0,b2/a0,1,a1/a0,a2/a0]]),x)
def shelf(x,f,db):
    a=10**(db/40); w=TAU*f/SR; c=np.cos(w); al=np.sin(w)/2*np.sqrt(2); s=2*np.sqrt(a)*al; b=[a*((a+1)+(a-1)*c+s),-2*a*((a-1)+(a+1)*c),a*((a+1)+(a-1)*c-s)]; d=[(a+1)-(a-1)*c+s,2*((a-1)-(a+1)*c),(a+1)-(a-1)*c-s]; return sosfilt(np.array([[b[0]/d[0],b[1]/d[0],b[2]/d[0],1,d[1]/d[0],d[2]/d[0]]]),x)
def loud(x,win=None):
    y=shelf(hp(x,70),1500,4); 
    if win is None: return np.sqrt((y**2).mean())+1e-12
    n=int(win*SR); c=np.cumsum(np.concatenate([[0],y**2])); return np.sqrt((c[n:]-c[:-n]).max()/n)+1e-12 if len(y)>n else np.sqrt((y**2).sum()/n)+1e-12
def sat(x,k): return np.tanh(x*k)/np.tanh(k)
def fade(x,a=.001,b=.02): n,m=int(a*SR),int(b*SR); x=x.copy(); x[:n]*=np.linspace(0,1,n) if n else 1; x[-m:]*=np.linspace(1,0,m)**1.5; return x
def soft(n,lo,hi,amp):
    # smooth random curve that closes on itself after n samples; energy between lo and hi Hz
    F=np.zeros(n//2+1,complex); f=np.arange(len(F))*SR/n; k=(f>=lo)&(f<=hi); F[k]=G.standard_normal(k.sum())+1j*G.standard_normal(k.sum()); F[k]/=np.sqrt(np.maximum(1,f[k])); x=np.fft.irfft(F,n); return x/(x.std()+1e-12)*amp
def noisy(n,shape):
    # noise that closes on itself, coloured by shape(f)
    F=np.zeros(n//2+1,complex); f=np.arange(len(F))*SR/n; F[1:]=(G.standard_normal(len(F)-1)+1j*G.standard_normal(len(F)-1))*shape(f[1:]); x=np.fft.irfft(F,n); return x/(x.std()+1e-12)
def bumps(f,P): return sum(g/(1+((f-c)/(w/2))**2) for c,w,g in P)
O=[]
def put(ins,x,m=0,loop=None,lv=.12,win=None):
    x=np.asarray(x,float); x=x/loud(x if loop is None else x[int(loop[0]*SR):int(loop[1]*SR)],win)*lv; pk=np.abs(x).max(); 
    if pk>.97: x=np.tanh(x/pk*1.25)/np.tanh(1.25)*.97 if win else x/pk*.97
    O.append((ins,m,x.astype(np.float32),loop))
# ── sounds that hold ──
def held(m,L,shape,jit=2.2,slow=1.5,flut=.05,att=.03,noise=0,nshape=None,det=(0,),top=11500,trem=None,n0=.0,am=None):
    # a tone whose every wobble repeats after L seconds, so that it can go on for ever; att seconds of it come before the loop
    n=int(round(L*SR)); out=np.zeros(n); t=np.arange(n)/SR
    for d in det:
        f0=round(hz(m)*2**(d/1200)*L)/L; c=soft(n,.3,3,slow)+soft(n,4,34,jit); ph=np.cumsum(f0*2**(c/1200))/SR; ph+=(round(ph[-1])-ph[-1])*np.arange(1,n+1)/n; y=np.zeros(n)
        for h in range(1,int(top/f0)+1): y+=shape(h*f0,h)*(1+soft(n,1,16,flut))*np.sin(TAU*h*ph+G.uniform(0,TAU))
        if am is not None: y*=am(ph)
        out+=y
    if noise: out+=noisy(n,nshape or (lambda f:1/(1+(f/3000)**2)))*noise*out.std()
    if trem is not None: out*=trem(t)
    k=int(att*SR); x=np.concatenate([out[-k:],out]); a=int(min(att,.7*att+.004)*SR); x[:a]*=.5-.5*np.cos(np.pi*np.arange(a)/a); return x,(att,att+L)
def chanter(f,h):
    db=-3.2*np.log2(max(1,f/500))-(9*np.log2(f/2600) if f>2600 else 0)+bumps(f,[(980,420,6),(1750,640,8),(3050,900,7),(5200,1600,5)])+2.4*np.sin(f*.0113)+1.4*np.sin(f*.0291+1); return 10**(db/20)
def drone(f,h):
    db=-2.6*np.log2(max(1,f/180))-(8*np.log2(f/2000) if f>2000 else 0)+bumps(f,[(330,200,4),(780,320,6),(1500,600,5),(2700,900,3)])+(1.6 if h%2 else -1.6)+2*np.sin(f*.017); return 10**(db/20)
def gurdy(f,h):
    db=-6.0*np.log2(max(1,h))-(9*np.log2(f/5200) if f>5200 else 0)+bumps(f,[(260,120,4),(490,170,5),(820,260,4),(1250,340,8),(1900,480,9),(2750,700,10),(3900,1100,8),(5600,1500,4)])+20*np.log10(abs(np.sin(np.pi*h*.093))+.12); return 10**(db/20)
def oboe(m):
    f=[p for p in open('/tmp/vsco_sel.txt').read().split('\n') if 'Oboe/Sus/' in p]; p=min(f,key=lambda p:abs(name(p)+24-m)); s=Smp('v',p,(24,)); return s.x,s.m
def tune(x,m,to): r=2**((to-m)/12); return resample(x,int(len(x)/r)) if abs(to-m)>.004 else x
def ringed(x,ls,L,xf=.11,near=.09):
    # finds a place where the sound looks the same L seconds later, and folds the end into the beginning
    a=int(ls*SR); w=int(xf*SR); ref=x[a-w:a]; best=(-9,0)
    for b in range(a+int((L-near)*SR),a+int((L+near)*SR),3 if near>.02 else 1):
        if b>=len(x): break
        s=x[b-w:b]; c=(ref*s).sum()/np.sqrt((ref**2).sum()*(s**2).sum()+1e-12)
        if c>best[0]: best=(c,b)
    b=best[1]; y=x[:b].copy(); u=np.linspace(0,1,w); k=1-best[0]*0; g1,g2=np.cos(u*np.pi/2)**(1 if best[0]<.6 else 2),np.sin(u*np.pi/2)**(1 if best[0]<.6 else 2); y[b-w:b]=x[b-w:b]*g1+ref*g2; return y,(a/SR,b/SR),best[0]
def even(x,t0,t1,to=None):
    # takes out slow swelling
    e=np.sqrt(sosfiltfilt(butter(2,4/(SR/2),'low',output='sos'),x**2).clip(1e-12)); r=np.median(e[int(t0*SR):int(t1*SR)]); g=np.clip(r/np.maximum(e,1e-9),.4,2.6); k=np.clip((np.arange(len(x))/SR-t0*.5)/(t0*.5),0,1); return x*(1+(g-1)*k)
def rec(root,file,oct,to=None,skip=0,ls=.35,L=1.2,eq=None,att=.004,lv=.12,ins='',flat=True):
    s=Smp(root,file,(oct,)); x=s.x[int(skip*SR):int((skip+ls+L+.6)*SR)]; m=s.m; t=round(m) if to is None else to; x=tune(x,m,t)
    if flat: x=even(x,ls,ls+L)
    if eq: x=eq(x)
    x,loop,c=ringed(x,ls,L); x=fade(x,att,.0005) if att else x; put(ins,x,t,loop,lv); print(f'  {ins:8s} {t} loop {loop[0]:.2f}-{loop[1]:.2f} shoda {c:.2f}')
S=lambda f,pat: next(p for p in open(f).read().split('\n') if pat in p); C=lambda pat:S('/tmp/vcsl_sel.txt',pat); V=lambda pat:S('/tmp/vsco_sel.txt',pat)
# ── bagpipes: a real reed inside a loud pipe ──
for m in (67,70,73,76,79,82):
    a,loop=held(m,1.25,chanter,jit=1.9,slow=1.2,flut=.06,att=.05,noise=.035,nshape=lambda f: bumps(f,[(1750,900,1),(3200,1600,1.2),(5600,2500,.8)]))
    q,om=oboe(m); q=tune(q,om,m); q=even(q[int(.7*SR):int(3.2*SR)],.2,2); q=sat(q/np.abs(q).max(),2.6); q=peak(peak(hp(q,350),1750,1.1,7),3100,1.3,8); n=int(round(1.25*SR)); y,ql,c=ringed(q,.3,1.25,.11,1.1/hz(m)); r=resample(y[int(round(ql[0]*SR)):int(round(ql[1]*SR))],n); k=len(a)-n; r=np.concatenate([r[-k:],r])*np.concatenate([a[:k]*0+np.minimum(1,np.arange(k)/k/.6),np.ones(n)])
    x=a/loud(a)+.62*r/loud(r); put('dudy',x,m,loop,.12); print(f'  dudy {m} shoda {c:.2f}')
for m in (45,57): x,l=held(m,3.0,drone,jit=1.0,slow=1.6,flut=.05,att=.12,noise=.02,det=(0,) if m==45 else (-3.2,3.4),top=6500); put('huk',x,m,l,.12)
# ── hurdy-gurdy: a wheel instead of a bow ──
crank=lambda ph:1; 
for m in (55,60,65,70,75,80):
    w=lambda t: 1+.045*np.sin(TAU*t*(2/1.5))+.02*np.sin(TAU*t*(4/1.5)+1); x,l=held(m,1.5,gurdy,jit=2.6,slow=2.2,flut=.07,att=.045,noise=.075,nshape=lambda f: bumps(f,[(2600,1800,1),(5200,3000,.8)]),det=(-3.5,4.2),trem=w); k=int(.05*SR); x[:k]+=bp(G.standard_normal(k),900,4200)*np.exp(-np.arange(k)/SR/.006)*x.std()*1.1; put('nin',x,m,l,.12)
for m in (45,52): w=lambda t: 1+.06*np.sin(TAU*t*(3/2.5))+.03*np.sin(TAU*t*(6/2.5)+.7); x,l=held(m,2.5,gurdy,jit=1.8,slow=2.0,flut=.06,att=.10,noise=.05,det=(-2,2.6),trem=w,top=8000); put('ninb',x,m,l,.12)
def buzz(m,s,hard,seed):
    # the loose foot of the bridge rattles when the wheel is jerked
    n=int(s*SR); t=np.arange(n)/SR; f=hz(m)*(1+.012*np.exp(-t/.03)); ph=np.cumsum(f)/SR; e=np.minimum(1,t/.007)*np.where(t<.05,1,np.exp(-(t-.05)/(.045+.05*hard))); saw=2*(ph%1)-1; th=.55-.35*hard; rg=np.random.default_rng(seed); imp=np.zeros(n); k=np.nonzero(np.diff(np.floor(ph*2))>0)[0]
    for i,q in enumerate(k): a=e[q]-th*rg.uniform(.8,1.2)*(1 if i%2 else .7); imp[q]=max(0,a)*rg.uniform(.75,1.2)
    r=np.zeros(n)
    for fr,bw,g in ((780,160,.6),(1350,220,1),(2150,320,1.3),(3300,480,1.2),(4700,800,.8),(7000,1500,.4)): 
        w=TAU*fr/SR; rr=np.exp(-np.pi*bw/SR); r+=g*sosfilt(np.array([[1-rr,0,0,1,-2*rr*np.cos(w),rr*rr]]),imp)
    y,_=held(m,1.0,gurdy,jit=1.8,slow=1,att=.01,noise=.04,det=(0,),top=8000); y=y[:n] if len(y)>=n else np.pad(y,(0,n-len(y))); r=r/(np.abs(r).max()+1e-9); return fade(sat(1.15*r+.55*e*y/np.abs(y).max(),1.7),.001,.02)
for i,h in enumerate((.95,.8,.6)): put('chro',buzz(45,.34,h,20+i),45,None,.16,.08)
# ── hammered dulcimer: four strings to a note, a wooden hammer, a big soundboard ──
def dulcimer(m,s):
    n=int(s*SR); t=np.arange(n)/SR; x=np.zeros(n); f0=hz(m); B=1.1e-4*2**((m-57)/14)
    for q in range(4):
        d=G.normal(0,1.5)+(q-1.5)*.7; f1=f0*2**(d/1200); on=G.uniform(0,.0006); 
        for h in range(1,60):
            f=h*f1*np.sqrt(1+B*h*h)
            if f>13000: break
            a=abs(np.sin(np.pi*h*.118))*(.35+.65*abs(np.sin(np.pi*h*.031+.6)))/h**.72/(1+(f/4300)**2.2); td=(2.6*2**(-(m-57)/19))/(1+(f/2300)**1.25); a2=.16*a; x+=(a*np.exp(-t/td)+a2*np.exp(-t/(td*2.8)))*np.sin(TAU*f*(t-on)+G.uniform(-.4,.4)+np.pi/2)
    k=np.zeros(n)
    for f,d,g in ((118,.055,.9),(205,.045,1),(330,.035,.8),(560,.022,.6),(900,.014,.5),(1500,.008,.35)): k+=g*np.sin(TAU*f*t+G.uniform(0,6))*np.exp(-t/d)
    c=bp(G.standard_normal(n),1800,8500)*np.exp(-t/.0032); x=x/np.abs(x).max()+.20*k/np.abs(k).max()+.16*c/np.abs(c).max()
    halo=np.zeros(n)
    for o in (-12,-5,0,7,12,19,24): f=hz(m+o)*2**(G.normal(0,3)/1200); halo+=np.sin(TAU*f*t+G.uniform(0,6))*np.exp(-t/1.9)*(1-np.exp(-t/.12))/(1+(f/900)**1.2)
    return fade(x+.035*halo,.0004,.25)
for m,s in ((40,2.6),(45,2.5),(50,2.4),(55,2.3),(60,2.1),(64,2.0),(69,1.8),(74,1.6),(79,1.4),(84,1.2)): put('cim',dulcimer(m,s),m,None,.13,.25)
# ── monks ──
def monks(m,vow,L=2.8,N=11):
    F={'o':[(400,70,0),(750,95,-9),(2350,130,-20),(2700,150,-21),(3100,190,-29)],'a':[(610,80,0),(1040,100,-6),(2250,140,-17),(2550,150,-19),(2900,190,-27)],'u':[(330,60,0),(620,90,-15),(2300,130,-29),(2650,150,-29),(3000,190,-36)]}[vow]
    n=int(L*SR); t=np.arange(n)/SR; o=np.zeros(n)
    for q in range(N):
        k=round(G.uniform(4.6,5.9)*L)/L; dep=G.uniform(9,24); c=dep*np.sin(TAU*k*t+G.uniform(0,TAU))*(1+soft(n,.3,1.2,.2))+soft(n,.3,3,5)+soft(n,5,30,2.5)+G.normal(0,6); c-=np.mean(c)-G.normal(0,5); f0=hz(m); ph=np.cumsum(f0*2**(c/1200))/SR; ph+=(round(ph[-1])-ph[-1])*np.arange(1,n+1)/n; sh=2**(G.normal(0,.055)); y=np.zeros(n)
        for h in range(1,int(4300/f0)+1): f=h*f0; a=sum(10**(g/20)/np.sqrt(1+((f-c0*sh)/(w*.62))**2)**1.7 for c0,w,g in F)/h**.55; y+=a*np.sin(TAU*h*ph+G.uniform(0,TAU))
        o+=y*(1+soft(n,.4,2,.12))*G.uniform(.75,1.2)
    o+=noisy(n,lambda f:bumps(f,[(750,400,.5),(2500,1400,1)]))*.02*o.std(); att=.16; k=int(att*SR); x=np.concatenate([o[-k:],o]); x[:k]*=np.sin(np.linspace(0,np.pi/2,k))**2; return x,(att,att+L)
for m,v in ((43,'o'),(48,'o'),(53,'a'),(58,'a')): x,l=monks(m,v); put('sbor',x,m,l,.12)
# ── recorded voices ──
sh=lambda x: peak(peak(hp(sat(x/np.abs(x).max(),2.1),220),1350,1.2,6),2900,1.3,7)
for f in ('Oboe_Sus_D3_v3','Oboe_Sus_F3_v3','Oboe_Sus_A#3_v3','Oboe_Sus_D4_v3','Oboe_Sus_F4_v3'): rec('v',V(f),24,eq=sh,ins='salm',ls=.45,L=1.0)
for f in ('AltRecorder_Sus_F3','AltRecorder_Sus_A#3','AltRecorder_Sus_D4','AltRecorder_Sus_F#4','AltRecorder_Sus_A#4','AltRecorder_Sus_D5'): rec('c',C(f),24,ins='flet',ls=.4,L=1.1,eq=lambda x: hp(x,250))
for f in ('ArcoVib_G3','ArcoVib_C4','ArcoVib_E4','ArcoVib_A4','ArcoVib_C5','ArcoVib_E5'): rec('v',V(f+'_f'),12,ins='hou',ls=.5,L=1.35,eq=lambda x: peak(hp(x,170),2600,1.2,3))
for f in ('Trombone_Sustain_F1_v4','Trombone_Sustain_A#1_v5','Trombone_Sustain_D2_v5','Trombone_Sustain_G2_v5','Trombone_Sustain_C3_v5','Trombone_Sustain_F3_v5'): rec('v',V(f),24,ins='poz',ls=.4,L=.9,eq=lambda x: peak(x,1900,1,3))
for f in ('RenOrgan_Full_Room_D1','RenOrgan_Full_Room_A#1','RenOrgan_Full_Room_F#2','RenOrgan_Full_Room_D3'): rec('c',C(f),24,ins='varh',ls=.5,L=1.5)
for f in ('SusNV_E0','SusNV_A#0','SusNV_E1'): rec('v',V('BKCtbss_'+f),24,ins='bas',ls=.5,L=1.3,eq=lambda x: peak(peak(x,700,1,4),1600,1,4))
def shot(root,p,oct,s,to=None,eq=None,ins='',lv=.13,win=.12,b=.06):
    q=Smp(root,p,(oct,)); t=round(q.m) if to is None else to; x=tune(q.x[:int((s+.4)*SR)],q.m,t)[:int(s*SR)]; x=fade(x,.0006,b); put(ins,eq(x) if eq else x,t,None,lv,win)
low=lambda x: sat(peak(peak(x/np.abs(x).max(),240,.9,3),1500,.9,6),1.7)
for a,b in (('BKCtbss_Spic_E0_v3_rr1','spic_C1_v2_RR1'),('BKCtbss_Spic_A#0_v3_rr1','spic_E1_v2_RR1'),('BKCtbss_Spic_D1_v3_rr1','spic_G1_v2_RR2'),('BKCtbss_Spic_G#1_v1_rr2','spic_B1_v2_RR1')):
    p=Smp('v',V(a),(24,)); q=Smp('v',V(b),(24,)); t=round(p.m); n=int(.55*SR); x=tune(p.x[:int(1.2*SR)],p.m,t)[:n]; y=tune(q.x[:int(1.4*SR)],q.m,t+(12 if q.m-t>6 else 0))[:n]; k=min(len(x),len(y)); put('sek',fade(low(x[:k]/loud(x[:k],.1)+.8*y[:k]/loud(y[:k],.1)),.0006,.12),t,None,.14,.12)
for f in ('Trombone_Short_F1_v3_1','Trombone_Short_A#1_v3_1','Trombone_Short_D#2_v3_1','Trombone_Short_G2_v3_1','Trombone_Short_C3_v3_2'): shot('v',V(f),24,.42,ins='pozs',eq=lambda x: lp(x,6500))
for f in ('EWHarp_Normal_D1_v3','EWHarp_Normal_A#1_v3','EWHarp_Normal_F#2_v3','EWHarp_Normal_D3_v3','EWHarp_Normal_A#3_v3'): shot('c',C(f),24,2.0,ins='harf',win=.25,b=.5)
for f in ('BowedPsaltery_A#3_Main_Pluck','BowedPsaltery_D4_Main_Pluck','BowedPsaltery_F#4_Main_Pluck','BowedPsaltery_C5_Main_Pluck'): shot('c',C(f),24,1.7,ins='zalt',win=.25,b=.4)
# ── drums ──
def raw(root,p,s): a=load(ROOT[root]+p).mean(1); pk=np.abs(a).max(); on=max(0,int(np.argmax(np.abs(a)>pk*.04))-int(.002*SR)); x=a[on:on+int(s*SR)]; return np.pad(x,(0,max(0,int(s*SR)-len(x))))/pk
def pit(x,st): r=2**(st/12); return resample(x,int(len(x)/r))
def lay(*a): n=max(len(x) for x,g in a); o=np.zeros(n); [o.__setitem__(slice(0,len(x)),o[:len(x)]+x*g) for x,g in a]; return o
def sub(f0,f1,s,d): t=np.arange(int(s*SR))/SR; f=f1+(f0-f1)*np.exp(-t*26); return np.sin(TAU*np.cumsum(f)/SR)*np.exp(-t/d)
for i in (1,2): x=lay((pit(raw('v',V(f'EthnicLargeMallet_hit_ff_{i}'),.34),-2),1),(lp(raw('c',C(f'BDrumNew_hit_v7_rr{i}'),.9),900),.75),(sub(135,52,.6,.13),.7),(bp(raw('v',V('EthnicLargeSticks_hit_fff_1'),.3),900,5200),.35)); put('kop',fade(peak(sat(x,2.0),2400,.9,3),.0004,.2),0,None,.30,.10)
for i in (1,2): x=lay((pit(raw('v',V(f'EthnicLargeHand_hit_ff_{i}'),.36),-1),1),(sub(120,60,.4,.08),.4)); put('kopm',fade(sat(x,1.5),.0004,.08),0,None,.22,.08)
for i in (1,2,3): x=lay((pit(raw('v',V(f'tenor_fff_{i}'),.5),-4),1),(sub(150,82,.4,.09),.4)); put('tum',fade(sat(x,1.7),.0004,.12),0,None,.24,.08)
for i in (1,2,3): put('tam',fade(sat(pit(raw('v',V(f'tenorH_fff_{i}'),.45),-1),1.6),.0004,.1),0,None,.22,.07)
for i,(a,b,c) in enumerate(((1,1,2),(3,4,5))): x=lay((raw('c',C(f'RopeSnare_low_sn_Main_vl3_rr{a}'),.5),1),(pit(raw('v',V(f'tenor_fff_{b}'),.4),-2),.85),(hp(raw('c',C(f'Clap_rr{c}'),.22),900),.5),(sub(210,120,.25,.05),.4)); put('rana',fade(peak(sat(x,2.1),3300,.9,3),.0004,.15),0,None,.30,.08)
for a,l in (('low_sn_Main_vl3_rr1',.24),('low_sn_Main_vl3_rr3',.24)): put('vir',fade(sat(raw('c',C('RopeSnare_'+a),.36),1.5),.0004,.1),0,None,l,.06)
for a in ('low_sn_Main_vl2_rr1','low_sn_Main_vl2_rr2'): put('virt',fade(hp(raw('c',C('RopeSnare_'+a),.26),180),.0004,.08),0,None,.12,.05)
for a in ('hi_sn_Main_vl4_rr1','hi_sn_Main_vl4_rr2'): put('virh',fade(sat(raw('c',C('RopeSnare_'+a),.3),1.4),.0004,.08),0,None,.22,.05)
for a in ('HDrumL_Hit_v3_rr1','HDrumL_Hit_v3_rr2'): put('ram',fade(sat(raw('c',C(a),.7),1.3),.0004,.2),0,None,.20,.08)
for a in ('HDrumL_HitMuted_v3_rr1','HDrumL_HitMuted_v3_rr2'): put('ramt',fade(raw('c',C(a),.28),.0004,.08),0,None,.16,.05)
for a in ('HDrumS_Hit_v3_rr1','HDrumS_Hit_v3_rr2'): put('rams',fade(raw('c',C(a),.5),.0004,.15),0,None,.15,.06)
put('dum',fade(sat(raw('c',C('Darbuka_1_hit_vl2_rr2'),.5),1.4),.0004,.15),0,None,.22,.08); put('tek',fade(raw('c',C('Darbuka_4_hit_vl2_rr1'),.24),.0004,.06),0,None,.16,.04); put('tek',fade(raw('c',C('Darbuka_4_hit_vl2_rr2'),.24),.0004,.06),0,None,.16,.04); put('ka',fade(raw('c',C('Darbuka_2_hit_vl2_rr1'),.16),.0004,.05),0,None,.15,.04)
for a,b,c in ((1,2,3),(4,5,6)): d=lambda k:int(k*SR); x=np.zeros(d(.3)); [x.__setitem__(slice(d(o),d(o)+d(.22)),x[d(o):d(o)+d(.22)]+pit(raw('c',C(f'Clap_rr{k}'),.26),s)[:d(.22)]*g) for k,o,s,g in ((a,0,-1,1),(b,.009,1.5,.8),(c,.021,-2.5,.7))]; put('tles',fade(x,.0004,.08),0,None,.20,.05)
for a in ('Anvil_Hit1_v3','Anvil_Hit2_v3'): put('kov',fade(pit(raw('c',C(a),.9),-3),.0003,.3),0,None,.16,.05)
for a in ('Sleighbells_Hit_rr1','Sleighbells_Hit_rr2'): put('rol',fade(hp(raw('c',C(a),.34),1500),.0005,.12),0,None,.11,.05)
put('tamb',fade(raw('c',C('Tamb1_Hit_v2'),.3),.0004,.1),0,None,.15,.05)
for a in ('Tamb1_Shake_rr1','Tamb1_Shake_rr2'): put('shak',fade(raw('c',C(a),.22),.001,.08),0,None,.10,.05)
x=lay((pit(raw('c',C('LogDrumHi_MedM_v3'),.34),5),1),(raw('c',C('RopeSnare_sidestick_Main_vl2_rr1'),.2),.7),(raw('c',C('Claves1_Hit_v2'),.2),.3)); put('kost',fade(x,.0004,.1),0,None,.17,.04); x=lay((pit(raw('c',C('LogDrumLo_MedM_v3'),.36),3),1),(raw('c',C('RopeSnare_sidestick_Main_vl2_rr2'),.2),.6)); put('kost',fade(x,.0004,.1),0,None,.17,.04)
put('reh',fade(raw('c',C('Ratchet1_Crank_rr1'),.36),.002,.05),0,None,.12,.06); put('cin',fade(raw('v',V('susp_hit_hardmall_f'),2.6),.0005,1.4),0,None,.17,.12); y=raw('v',V('susp_hit_softmall_roll2_cresc'),4.2); e=np.argmax(np.abs(lp(np.abs(y),12))); y=y[max(0,e-int(2.0*SR)):e+int(.5*SR)]; put('cinr',fade(y,.3,.4),0,None,.17,.2); put('gong',fade(pit(raw('c',C('gong_f.wav'),3.4),-2),.0006,2.2),0,None,.20,.2)
b=Smp('c',C('chimes_G#3_ff'),(24,)); put('zvon',fade(tune(b.x[:int(3.8*SR)],b.m,68)[:int(3.6*SR)],.0006,2.2),68,None,.18,.2)
# ── the tape ──
gap=int(.05*SR); T={}; parts=[np.zeros(int(.1*SR))]; parts[0][int(.05*SR)]=.95; pos=len(parts[0])
for ins,m,x,loop in O: T.setdefault(ins,[]).append([round(pos/SR,5),round(len(x)/SR,5),m]+([round(loop[0],5),round(loop[1],5)] if loop else [])); parts+=[x,np.zeros(gap)]; pos+=len(x)+gap
z=np.concatenate(parts).astype(np.float32); W='/tmp/kapela.wav'; n=len(z)*4; open(W,'wb').write(b'RIFF'+(36+n).to_bytes(4,'little')+b'WAVEfmt '+(16).to_bytes(4,'little')+(3).to_bytes(2,'little')+(1).to_bytes(2,'little')+SR.to_bytes(4,'little')+(SR*4).to_bytes(4,'little')+(4).to_bytes(2,'little')+(32).to_bytes(2,'little')+b'data'+n.to_bytes(4,'little')+z.tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',W,'-c:a','aac','-b:a','96k','-ar','44100','-ac','1','-movflags','+faststart',HERE+'/../assets/kapela.m4a'],check=True)
open(HERE+'/../src/audio/kapela.ts','w').write('// Written by music/nastroje.py: where every note of the band lies in kapela.m4a: start, length, note, and the part that can go round for ever.\nexport const BAND: Record<string, number[][]> = '+json.dumps(T,separators=(',',':'))+';\n')
print(f'{len(z)/SR:.1f} s, {len(O)} samples,',os.path.getsize(HERE+'/../assets/kapela.m4a')//1024,'kB, spicka %.2f'%np.abs(z).max())
