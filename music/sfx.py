# All sounds of stone, metal and fire, made from noise and ringing bodies. python3 music/sfx.py outdir -> zvuky.wav + zvuky.json
import json, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; R=np.random.default_rng(7); O={}
T=lambda s: np.arange(int(s*SR))/SR
nz=lambda s: R.standard_normal(int(s*SR))
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo/(SR/2),min(hi,SR*0.49)/(SR/2)],'band',output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f/(SR/2),'low',output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f/(SR/2),'high',output='sos'),x)
def env(n,a,d,p=1): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)**p
def pad(x,s): n=int(s*SR); return np.pad(x,(0,max(0,n-len(x))))[:n] if n>0 else x
def mix(*a): n=max(len(x) for x in a); o=np.zeros(n)
def add(*a):
    n=max(int(t*SR)+len(x) for x,t,g in a); o=np.zeros(n)
    for x,t,g in a: i=int(t*SR); o[i:i+len(x)]+=x*g
    return o
def modal(fr,dc,am,s,jit=0.0): t=T(s); o=np.zeros(len(t)); 
def ring(fr,dc,am,s,jit=0.0):
    t=T(s); o=np.zeros(len(t))
    for f,d,a in zip(fr,dc,am): o+=a*np.sin(2*np.pi*f*(1+R.uniform(-jit,jit))*t+R.uniform(0,6.28))*np.exp(-t/d)
    return o
def boom(f0,f1,s,d,k=9): t=T(s); f=f1+(f0-f1)*np.exp(-t*k*3); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/d)
def sweep(s,f0,f1,bw=0.5,a=0.3):
    n=int(s*SR); x=R.standard_normal(n); o=np.zeros(n); H=512; w=np.hanning(2*H)
    for i in range(0,n-2*H,H):
        u=i/n; f=f0*(f1/f0)**u; o[i:i+2*H]+=bp(x[i:i+2*H],max(40,f*(1-bw)),f*(1+bw),1)*w
    u=np.arange(n)/n; return o*np.sin(np.pi*np.clip(u/ (2*a),0,0.5))*np.where(u>a,((1-u)/(1-a))**1.4,1)
def clack(f=1,s=0.09,h=1): return ring([620*f,1130*f,1790*f,2650*f],[0.018,0.013,0.009,0.006],[1,.8,.55*h,.35*h],s,0.05)+hp(nz(s),1800)*env(int(s*SR),0.0005,0.006)*0.35*h+boom(260*f,150*f,s,0.018)*0.7
def gravel(s,n,lo=0.6,hi=1.6,d=None):
    o=np.zeros(int(s*SR)+4000)
    for _ in range(n): u=R.random()**1.5; i=int(u*s*SR*0.92); c=clack(R.uniform(lo,hi),0.06)*R.uniform(.15,.8)*(1-u*0.75); o[i:i+len(c)]+=c
    return o
IR={}
def room(x,wet=0.25,s=1.1,col=3200):
    k=(s,col)
    if k not in IR: n=int(s*SR); r=lp(R.standard_normal(n),col)*np.exp(-np.arange(n)/SR/(s*0.24)); r[:int(.012*SR)]*=0.15; IR[k]=r/np.sqrt((r**2).sum())
    w=fftconvolve(x,IR[k]); o=np.zeros(len(w)); o[:len(x)]=x; return o+w*wet
def sat(x,k=1.6): return np.tanh(x*k)/np.tanh(k)
def put(n,x,g=0.9,fade=0.012):
    x=np.asarray(x,float); e=np.abs(x); m=e.max() or 1; last=np.nonzero(e>m*0.009)[0]; x=x[:min(len(x),last[-1]+400)]; f=min(len(x),int(fade*SR)); x[-f:]*=np.linspace(1,0,f); O[n]=x/m*g
# steps, swings, fists
for i in range(4): put(f'krok{i+1}',room(add((boom(105*R.uniform(.9,1.1),52,0.2,0.05),0,1),(gravel(0.1,7,.6,1.2),0.004,.35),(bp(nz(.09),300,2400)*env(int(.09*SR),.001,.02),0,.5)),.12,.6),.7)
for i in range(3): put(f'svih{i+1}',sweep(.2,260*R.uniform(.9,1.15),950,.5,.45)+sweep(.2,120,380,.5,.4)*.7,.55)
for i in range(4): put(f'uder{i+1}',room(sat(add((boom(170*R.uniform(.9,1.1),62,.2,.045),0,1.1),(clack(R.uniform(.55,.75),.1),.001,.8),(bp(nz(.12),500,3600)*env(int(.12*SR),.0008,.022),0,.75)),1.8),.12,.6),.85)
for i in range(2): put(f'udert{i+1}',room(sat(add((boom(150,42,.45,.1),0,1.3),(gravel(.22,18,.4,1.1),.004,.5),(bp(nz(.25),200,2600)*env(int(.25*SR),.001,.05),0,.8)),1.9),.25,1.0),.95)
for i in range(2): put(f'kovn{i+1}',room(ring(np.array([410,980,1570,2330,3510,4620])*R.uniform(.92,1.08),[.12,.16,.12,.09,.06,.04],[.7,1,.8,.6,.45,.3],.5)+hp(nz(.5),2500)*env(int(.5*SR),.0005,.01)*.5,.2,.9),.6)
for i in range(6): put(f'klap{i+1}',clack(R.uniform(.72,.95),.08,.8),.6)
# falling apart and together
put('rozpad',room(sat(add((boom(150,34,.9,.2),0,1.5),(bp(nz(.7),90,1500)*env(int(.7*SR),.002,.12),0,1.1),(gravel(.75,64,.35,1.3),.01,.55),(hp(nz(.2),1500)*env(int(.2*SR),.0006,.025),0,.6)),2.1),.32,1.5),1)
put('navrat',sweep(.42,180,2100,.55,.82)+sweep(.42,90,500,.5,.85)*.9,.6)
put('prenos',room(add((sweep(.42,140,900,.6,.35),0,1),(boom(120,50,.4,.12),0,.8),(gravel(.3,22,.5,1.4),.02,.3)),.2,.8),.8)
for i in range(2): put(f'slozil{i+1}',room(sat(add((boom(125,40,.6,.13),0,1.5),(gravel(.3,30,.35,1.0),0,.7),(bp(nz(.35),120,1900)*env(int(.35*SR),.001,.06),0,.9)),2),.28,1.2),.95)
put('nabito',room(add((ring([196,392,588,784],[.5,.35,.2,.14],[.6,.8,.3,.25],.7),0,.8),(sweep(.35,300,1400,.5,.2),0,.5)),.3,1.1),.42)
put('rytmus',room(ring([523,784,1046,1568,2093],[.5,.45,.4,.25,.15],[.6,.8,.9,.5,.3],.8),.35,1.2),.5)
put('prazdno',add((clack(.4,.09),0,.8),(clack(.36,.09),.07,.6)),.45)
# ore, loot
for i in range(3): put(f'ruda{i+1}',room(add((clack(R.uniform(.8,1),.09),0,1),(ring(np.array([1310,1970,2790,4180])*R.uniform(.9,1.1),[.12,.1,.07,.05],[.6,.7,.5,.3],.35),.002,.55),(gravel(.16,9,.7,1.5),.01,.45)),.2,.9),.7)
put('zila',room(sat(add((boom(130,48,.4,.09),0,1),(gravel(.6,46,.4,1.3),0,.9)),1.5),.28,1.2),.85)
for i in range(3): put(f'sebral{i+1}',ring(np.array([1760,2640,3950,5270])*[1,1.12,1.26][i],[.09,.08,.05,.03],[.7,.8,.4,.25],.25),.4)
put('drahokam',room(add(*[(ring(np.array([1,2.01,3.02])*f,[.5,.3,.16],[.8,.4,.2],.8),i*.055,.7) for i,f in enumerate((1046,1318,1568,2093,2637))]),.4,1.5),.6)
for i in range(3): put(f'jiskra{i+1}',ring(np.array([1568,2349,3136])*[1,1.06,.94][i],[.05,.04,.02],[.7,.5,.3],.12),.26)
put('uroven',room(add(*[(ring(np.array([1,2,3,4.02])*f,[1.1,.7,.4,.25],[.8,.45,.22,.12],1.5),i*.07,.6) for i,f in enumerate((294,440,587,880,1175))],(sweep(.8,400,3000,.6,.6),0,.25)),.45,1.9),.75)
put('slovo',room(add((sum(bp(nz(.09),2200,6500)*env(int(.09*SR),.012,.03)*0 for _ in range(1))+0*T(.09),0,0),*[(bp(nz(.1),1800,6000)*env(int(.1*SR),.02,.035),i*.085,.5) for i in range(5)],(ring([98,147,196,294],[1.2,.9,.7,.4],[1,.6,.5,.3],1.6),.42,.8)),.35,1.5),.75)
put('poklad',room(add(*[(ring(np.array([1,2.01,2.99])*f,[.7,.4,.2],[.8,.4,.2],1.1),i*.08,.6) for i,f in enumerate((587,740,880,1175,1480,1760))]),.45,1.7),.65)
# creatures
def voice(f0,f1,s,form,rough=.3,a=.02,br=.25):
    t=T(s); f=np.interp(t,[0,s*.35,s],[f0,max(f0,f1)*1.05,f1]); f=f*(1+.03*np.sin(2*np.pi*23*t)+rough*.08*np.interp(t,np.linspace(0,s,24),R.standard_normal(24))); ph=np.cumsum(f)/SR; src=2*(ph%1)-1+R.standard_normal(len(t))*br; o=sum(bp(src,q*.82,q*1.2,1)*g for q,g in form); return o*np.minimum(1,t/a)*np.minimum(1,(s-t)/(s*.4))
for i in range(3): put(f'krysa{i+1}',voice(1900*R.uniform(.9,1.2),2700,.13,[(2600,1),(4100,.6)],.6,.008,.15),.32)
for i in range(3): put(f'krysas{i+1}',add((voice(2700,1300,.22,[(2400,1),(3900,.7)],.9,.006,.3),0,1),(clack(.9,.07),0,.6)),.4)
for i in range(3): put(f'per{i+1}',voice(150*R.uniform(.85,1.15),112,.24,[(520,1),(1150,.8),(2500,.3)],.6,.02,.3),.45)
for i in range(3): put(f'pers{i+1}',add((voice(210*R.uniform(.9,1.1),88,.42,[(640,1),(1250,.8),(2600,.3)],.8,.015,.35),0,1),(gravel(.18,7,.7,1.3),.05,.4)),.55)
for i in range(2): put(f'zme{i+1}',room(sat(voice(72,54,.6,[(210,1.2),(480,.9),(980,.35)],1.4,.05,.6),2),.25,1),.6)
for i in range(2): put(f'zmes{i+1}',room(add((sat(voice(80,36,.7,[(200,1.2),(420,.9)],1.6,.02,.7),2),0,.8),(gravel(.5,38,.4,1.2),.08,.8)),.25,1),.75)
put('chr',room(voice(620,410,.32,[(900,1),(1900,.8),(3300,.4)],1.6,.02,.7),.25,1),.4)
put('chrs',room(add((voice(700,240,.4,[(900,1),(1800,.8)],1.6,.01,.7),0,.8),(gravel(.45,32,.6,1.5),.05,.7)),.25,1),.6)
put('rozjezd',np.concatenate([clack(1.7,.05)[:int((.075-.05*i/14)*SR)] if (.075-.05*i/14)*SR>0 else [] for i in range(15)])+0,.42)
put('naraz',room(sat(add((boom(150,50,.4,.08),0,1),(ring([310,730,1190,1840,2760,3900],[.3,.35,.25,.18,.1,.06],[.8,1,.8,.6,.4,.3],.7),0,.8),(gravel(.3,18,.6,1.4),.01,.5)),1.6),.3,1.2),.8)
put('vylez',room(add((bp(nz(.5),70,700)*np.hanning(int(.5*SR)),0,1.2),(gravel(.45,26,.45,1.2),.03,.6)),.2,.9),.55)
# harm to the golem
for i in range(3): put(f'auu{i+1}',room(sat(add((boom(120,46,.3,.06),0,1.2),(gravel(.28,20,.55,1.5),0,.9),(ring([830,1430,2210],[.03,.02,.014],[.8,.6,.4],.1),0,.5)),1.8),.2,.9),.85)
put('holy',room(add((boom(90,30,1.2,.4),0,1.4),(gravel(.8,60,.5,1.6),0,.8),(ring([147,220,233],[1.3,1.1,1.0],[.7,.5,.5],1.8),.05,.6)),.4,1.8),.95)
put('srdce',add((boom(70,42,.22,.06),0,1),(boom(62,38,.24,.06),.2,.75)),.8)
put('smrtg',room(sat(add((boom(95,26,2.0,.6),0,1.5),(gravel(1.7,130,.35,1.3),0,.9),(voice(120,40,1.8,[(220,1),(520,.6)],.8,.1,.4),0,.5)),1.7),.45,2.2),1)
# magic
for i in range(2): t=T(.24); put(f'blesk{i+1}',(np.sign(np.sin(2*np.pi*(90+40*i)*t+6*np.interp(t,np.linspace(0,.24,60),R.standard_normal(60))))*.4+hp(nz(.24),1700)*(R.random(len(t))>.55))*env(len(t),.001,.05),.42)
put('hrom',room(sat(add((hp(nz(.3),700)*env(int(.3*SR),.0005,.04),0,1),(boom(110,32,1,.25),.01,1.3),(bp(nz(1.1),60,900)*env(int(1.1*SR),.01,.26),.02,.9)),2),.4,1.8),.9)
put('vybuch',room(sat(add((boom(140,38,.6,.14),0,1.4),(bp(nz(.6),100,2400)*env(int(.6*SR),.001,.1),0,1),(gravel(.4,20,.5,1.4),.03,.4)),2),.3,1.3),.9)
put('ohen',add((bp(nz(.6),180,2600)*np.minimum(1,T(.6)/.05)*np.exp(-T(.6)/.17),0,1),(boom(95,50,.3,.08),0,.6)),.6)
put('mraz',room(ring([2093,2793,3520,4699,6272],[.3,.25,.2,.12,.08],[.5,.7,.6,.4,.3],.6,.02)+hp(nz(.6),4000)*env(int(.6*SR),.002,.06)*.4,.35,1.2),.4)
put('voda',room(add((voice(500,900,.16,[(700,1),(1500,.8)],.8,.01,1.2),0,.7),(bp(nz(.2),500,3000)*env(int(.2*SR),.01,.05),0,.8)),.2,.8),.42)
put('strela',add((bp(nz(.16),700,4200)*env(int(.16*SR),.001,.03),0,1),(ring([900,1500],[.03,.02],[.5,.4],.1),0,.6)),.42)
put('lampa',room(add((ring([2400,3700,5200,6900],[.09,.07,.05,.03],[.7,.7,.5,.4],.3),0,.8),(bp(nz(.6),200,2400)*np.minimum(1,T(.6)/.04)*np.exp(-T(.6)/.16),.02,1)),.2,.9),.65)
def bell(f,s,g=1): return ring(np.array([.5,1,1.19,1.5,2,2.51,2.66,3.01,4.1])*f,np.array([1.6,1.3,.9,.7,.6,.4,.35,.3,.2])*s/2.2,[.6,1,.6,.5,.75,.3,.3,.3,.2],s)*g+hp(nz(s),2000)*env(int(s*SR),.0005,.012)*.25
put('zvon',room(bell(196,2.6),.4,2),.75); put('umiracek',room(bell(147,3.0),.45,2.2),.85); put('vlna',room(add((bell(110,2.4),0,1),(boom(90,42,.6,.16),0,1.2)),.45,2.2),.62)
put('kosa',room(add((sweep(.36,300,2600,.4,.5),0,1),(ring([1870,2950,4410],[.3,.22,.14],[.5,.6,.4],.6),.1,.35)),.25,1),.65)
put('hodiny',room(np.concatenate([clack(2.2 if i%2 else 1.8,.12)*.8 for i in range(8)]),.4,1.5),.5)
put('sachta',room(sat(add((bp(nz(1.4),45,600)*np.minimum(1,T(1.4)/.08)*np.exp(-T(1.4)/.42),0,1.3),(gravel(1.2,80,.35,1.2),0,.9),(boom(80,30,1,.35),0,1)),1.6),.4,1.9),.85)
put('skok',sweep(.95,700,90,.6,.25)+sweep(.95,240,60,.5,.3),.65)
put('volno',room(add(*[(ring(np.array([1,2,3,4])*f,[1.4,.9,.5,.3],[.9,.45,.25,.12],1.8),t,.6) for f,t in ((147,0),(220,.12),(294,.24),(370,.36),(440,.5))]),.45,2),.7)
# interface
put('tuk',add((clack(1.25,.05,.4),0,1)),.4); put('ano',add((clack(.9,.07),0,.8),(ring([660,990],[.1,.07],[.7,.4],.2),.01,.5)),.5); put('ne',add((clack(.5,.08),0,1),(clack(.45,.08),.09,.9)),.45); put('karta',bp(nz(.16),900,5200)*env(int(.16*SR),.02,.045),.4)
put('vyroba',room(sat(add(*[(ring(np.array([520,1240,2110,3380])*(1+.01*i),[.3,.35,.22,.12],[.8,1,.7,.4],.6),i*.26,.8) for i in range(3)],*[(boom(160,70,.12,.03),i*.26,.9) for i in range(3)]),1.3),.3,1.2),.7)
for i,n in enumerate(('raz0','raz1','raz2','raz3','raz4')): put(n,room(add((boom(110-10*i,40,.7,.16+.05*i),0,1.1),*[(ring(np.array([1,2.01,3.0,4.03])*f*[1,1,1.12,1.26,1.5][i],[.6+.2*i,.4+.1*i,.25,.15],[.8,.45,.3,.15],1.2+.35*i),.05*k,.5) for k,f in enumerate((294,440,587,740,880,1175)[:2+i])]),.35+.05*i,1.4+.2*i),.7+.05*i)
# air of the underground: low wind and drops
n=int(12*SR); w=lp(R.standard_normal(n+SR),420)*.5; f=np.fft.rfft(R.standard_normal(n+SR)); w=w*(.55+.45*np.interp(np.arange(n+SR),np.linspace(0,n+SR,26),R.random(26))); w[:SR]=w[:SR]*np.linspace(0,1,SR)+w[-SR:]*np.linspace(1,0,SR); w=w[:n]; dr=np.zeros(n+3*SR)
for _ in range(9): i=R.integers(0,n); d=room(ring([R.uniform(900,1900)],[.03],[1],.1)*np.linspace(1,1,int(.1*SR)),.9,1.8)*R.uniform(.05,.16); dr[i:i+len(d)]+=d[:len(dr)-i]
dr[:3*SR]+=dr[n:]; a=w/np.abs(w).max()*.5+dr[:n]*.8; O['vitr']=a/np.abs(a).max()*.6
out=sys.argv[1] if len(sys.argv)>1 else '/tmp'; J={}; L=[np.zeros(int(.2*SR))]; p=.2
for k,x in O.items(): J[k]=[round(p,4),round(len(x)/SR,4)]; g=np.zeros(int(.09*SR)+(-len(x))%441); L+= [x,g]; p+=(len(x)+len(g))/SR
x=np.concatenate(L); wv=wave.open(out+'/zvuky.wav','wb'); wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((np.clip(x,-1,1)*32000).astype('<i2').tobytes()); wv.close(); json.dump(J,open(out+'/zvuky.json','w')); print(len(O),'sounds %.1f s'%(len(x)/SR))
