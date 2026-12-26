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
def put(n,x,g=0.9,fade=0.012,thr=0.009):
    x=np.asarray(x,float); e=np.abs(x); m=e.max() or 1; last=np.nonzero(e>m*thr)[0]; x=x[:min(len(x),last[-1]+400)]; f=min(len(x),int(fade*SR)); x[-f:]*=np.linspace(1,0,f); O[n]=x/m*g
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
# ── voices of the deep: harmonics shaped by a moving throat ──
def put2(n,x,g=.9): put(n,x,g,.09,.024)
def sing(s,f0,F,br=.12,rough=0,rr=30,tilt=.8,nh=44,vib=(5.4,0),a=.02,r=.3,jit=.006):
    t=T(s); u=t/s; path=lambda P: np.interp(u,[p[0] for p in P],[p[1] for p in P]) if isinstance(P,(list,tuple)) else np.full(len(t),float(P)); w=np.interp(t,np.linspace(0,s,int(s*60)+2),R.standard_normal(int(s*60)+2)); f=path(f0)*(1+jit*w+vib[1]*np.sin(2*np.pi*vib[0]*t)); ph=np.cumsum(f)/SR; o=np.zeros(len(t)); FF=[(path(c),b,g) for c,b,g in F]
    for h in range(1,nh+1):
        q=h*f; k=q<SR*.45
        if not k.any(): break
        A=sum(g/np.sqrt(1+((q-c)/(b*.5))**2)**1.5 for c,b,g in FF)*h**-tilt; o+=A*k*np.sin(2*np.pi*h*ph+h*h*.7)
    n=sum(bp(nz(s),max(60,c.mean()-b*.8),c.mean()+b*.8,1)*g for c,b,g in FF); o=o/(np.abs(o).max()+1e-9)+n/(np.abs(n).max()+1e-9)*br
    if rough: o*=1-rough*(.5+.5*np.tanh(3*np.sin(2*np.pi*rr*t*(1+.15*np.sin(3*t))+1.2*w)))
    return o*np.minimum(1,t/a)*np.minimum(1,(s-t)/r)
for i in range(2): put2(f'vlk{i+1}',room(sat(sing(.5,[(0,78+9*i),(.4,98+9*i),(1,84)],[(420,260,1),(980,420,.8),(2100,900,.45),(3300,1200,.25)],.5,.75,27+5*i,.55,a=.05,r=.2),2.2),.2,.9),.6)
for i in range(2): put2(f'vlks{i+1}',room(sing(.34,[(0,620+80*i),(.25,980),(1,330)],[(900,500,1),(1900,800,.6)],.25,.3,38,.7,a=.008,r=.2),.25,1),.5)
put2('vyti',room(sing(1.9,[(0,300),(.16,560),(.5,585),(.78,520),(1,330)],[(520,420,1),(1150,700,.35)],.06,0,30,1.5,8,(5.2,.007),.22,.6),.7,2.4),.6)
for i in range(2): put2(f'net{i+1}',room(add(*[(sing(.05,[(0,5200+600*i),(1,3600)],[(4500,2600,1)],.3,0,30,1,3,a=.003,r=.03),k*.055,.8-.15*k) for k in range(3)],(np.concatenate([bp(nz(.035),200,1400)*np.hanning(int(.035*SR)) for _ in range(6)]),0,.5)),.2,.8),.34)
for i in range(3): k=R.integers(4,7); put2(f'kos{i+1}',room(add(*[(ring(np.array([880,1420,2350,3600])*R.uniform(.75,1.35),[.03,.024,.016,.01],[1,.8,.5,.3],.09,.03)+hp(nz(.09),2500)*env(int(.09*SR),.0004,.003)*.4,j*R.uniform(.035,.075),R.uniform(.5,1)) for j in range(k)]),.2,.8),.5)
for i in range(2): put2(f'koss{i+1}',room(add((boom(130,60,.2,.05),0,.7),*[(ring(np.array([760,1290,2150,3300])*R.uniform(.6,1.5),[.035,.026,.018,.01],[1,.8,.5,.3],.1,.03),(j/15)**1.5*.62+R.uniform(0,.03),R.uniform(.4,1)*(1-j/24)) for j in range(15)]),.28,1.1),.7)
def tin(f,s,d=1): return ring(np.array([1,1.58,2.24,2.87,3.76,4.9,6.3])*f,np.array([.12,.17,.14,.1,.07,.05,.03])*d,[.5,1,.9,.7,.6,.45,.3],s,.02)
for i in range(3): put2(f'plech{i+1}',room(add((tin(640*R.uniform(.85,1.2),.34),0,1),(tin(910*R.uniform(.9,1.1),.2,.6),R.uniform(.05,.09),.5),(hp(nz(.05),1500)*env(int(.05*SR),.0005,.006),0,.5)),.2,.8),.46)
for i in range(2): put2(f'plechs{i+1}',room(sat(add((tin(420,.7,1.7),0,1),(tin(760,.5,1.2),.07,.8),(tin(1180,.4),.16,.6),(gravel(.3,12,1.2,2.4),.02,.4),(boom(140,60,.2,.05),0,.8)),1.5),.28,1.1),.7)
def drop(f0,f1,s,d): t=T(s); return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**np.minimum(1,t/(s*.7)))/SR)*np.exp(-t/d)*np.minimum(1,t/.004)
for i in range(2): put2(f'kap{i+1}',room(add(*[(drop(R.uniform(180,320),R.uniform(620,1100),.12,.04),j*.07+R.uniform(0,.02),R.uniform(.5,1)) for j in range(4)],(bp(nz(.24),200,900)*np.hanning(int(.24*SR)),0,.25)),.3,.9),.42)
for i in range(2): put2(f'kaps{i+1}',room(add((bp(nz(.22),240,2200)*env(int(.22*SR),.002,.05),0,.9),(boom(190,70,.2,.05),0,.9),*[(drop(R.uniform(260,520),R.uniform(900,1700),.1,.03),.04+j*.045,R.uniform(.3,.7)) for j in range(7)]),.3,1),.6)
for i in range(2): put2(f'duch{i+1}',room(sing(.8,[(0,190),(.4,250+40*i),(1,150)],[([(0,500),(.5,820),(1,420)],260,1),([(0,1300),(.5,1800),(1,1100)],400,.6),(3100,900,.4)],2.2,0,30,1.1,16,(4.1,.02),.25,.35),.8,2),.4)
put2('duchs',room(add((sing(1.1,[(0,330),(.3,410),(1,110)],[([(0,700),(1,350)],300,1),([(0,1600),(1,900)],500,.5)],1.4,0,30,1.1,16,(5,.03),.03,.7),0,1),(sweep(1.0,2600,240,.6,.12),0,.6)),.8,2.2),.5)
for i in range(2): put2(f'zem{i+1}',room(sat(add((bp(nz(.9),45,420)*np.minimum(1,T(.9)/.12)*np.exp(-T(.9)/.4),0,1.3),(gravel(.8,64,.35,1.2),.03,1),(boom(92,36,.6,.18),.1,1)),1.7),.3,1.3),.8)
put2('rev',room(sat(add((sing(1.3,[(0,92),(.2,128),(.6,108),(1,62)],[([(0,420),(.25,680),(1,360)],300,1),(1150,500,.8),(2300,900,.5),(3500,1300,.3)],.7,.7,24,.42,a=.05,r=.6),0,1),(sing(1.2,[(0,46),(.2,64),(1,33)],[(260,200,1),(620,300,.6)],.5,.6,19,.4,a=.06,r=.6),0,.9)),2.4),.45,1.9),.95)
for i in range(2): put2(f'drap{i+1}',room(add((sweep(.2,1800,5200,.45,.3),0,1),(np.concatenate([hp(nz(.02),2600)*env(int(.02*SR),.001,.006) for _ in range(7)]),.04,.7)),.2,.8),.48)
put2('kousl',room(sat(add((clack(1.5,.06),0,1),(clack(1.0,.07),.045,1.2),(gravel(.14,9,1.2,2.2),.05,.6),(boom(150,80,.12,.03),.045,.8)),1.6),.15,.7),.6)
for i in range(2): put2(f'strel{i+1}',room(sat(add((hp(nz(.25),500)*env(int(.25*SR),.0004,.03),0,1.2),(boom(210,60,.3,.06),0,1.1),(bp(nz(.4),150,1400)*env(int(.4*SR),.002,.08),.005,.7)),2.2),.4,1.5),.75)
put2('delo',room(sat(add((hp(nz(.3),300)*env(int(.3*SR),.0004,.045),0,1),(boom(120,28,1.2,.32),0,1.8),(bp(nz(1.3),50,700)*env(int(1.3*SR),.003,.3),.01,1.1)),2.4),.5,2.1),1)
put2('sykot',np.concatenate([hp(nz(.03),2200)*R.uniform(.2,1) for _ in range(20)])*np.linspace(.4,1,20*int(.03*SR)),.32)
put2('buben',room(sat(add((boom(150,58,.4,.11),0,1.3),(bp(nz(.12),300,2600)*env(int(.12*SR),.0006,.018),0,.7),(boom(138,54,.4,.11),.19,1.1),(bp(nz(.12),300,2600)*env(int(.12*SR),.0006,.018),.19,.55)),1.8),.35,1.4),.8)
def horn(f,s,a=.05,r=.25,h=9): t=T(s); return sum(np.sin(2*np.pi*f*k*t*(1+.002*np.sin(5*t)))*k**-(1.0+1.1*np.exp(-t/.09))*(1 if k<6 else .5) for k in range(1,h+8))*np.minimum(1,t/a)*np.minimum(1,(s-t)/r)
put2('trubka',room(sat(add((horn(196,.34,.03,.08),0,.9),(horn(294,.75,.04,.35),.3,1),(horn(147,.75,.05,.35),.3,.6)),1.6),.55,1.9),.62)
for i in range(3): put2(f'cink{i+1}',ring(np.array([2637,4186,5590,7040])*[1,1.12,1.33][i],[.16,.13,.09,.05],[.7,.9,.6,.3],.4),.3)
put2('mince',room(add(*[(ring(np.array([2349,3729,5010,6640])*R.uniform(.85,1.35),[.12,.1,.07,.04],[.7,.9,.6,.3],.26),(j/16)**1.3*.72,R.uniform(.35,1)) for j in range(16)]),.3,1.1),.5)
for i in range(3): put2(f'sklo{i+1}',room(add((hp(nz(.2),2600)*env(int(.2*SR),.0005,.02),0,1),*[(ring(np.array([2700,4100,5900])*R.uniform(.7,1.7),[.09,.06,.04],[.8,.7,.5],.2,.02),(j/12)**1.4*.34,R.uniform(.3,.9)) for j in range(12)]),.28,1.1),.55)
put2('odraz',room(add((ring([1175,2489,3951,5274],[.28,.22,.15,.08],[.8,1,.6,.4],.5),0,1),(sweep(.16,900,3600,.5,.7),0,.5)),.3,1.1),.5)
put2('meteor',sweep(1.05,2600,320,.28,.7)+sweep(1.05,240,70,.5,.85)*1.1,.6)
put2('zkaza',room(sat(add((sweep(1.2,90,900,.6,.9),0,.8),(ring([55,82.5,110,116.5],[1.8,1.6,1.4,1.2],[1,.7,.5,.4],2.6),1.0,1),(boom(100,24,1.6,.5),1.1,1.8),(bp(nz(1.6),60,1500)*env(int(1.6*SR),.003,.35),1.1,1.2),(gravel(1.3,90,.35,1.4),1.15,.8)),2.2),.55,2.4),1)
put2('roste',room(add((sweep(.6,120,620,.5,.7),0,.8),*[(ring(np.array([1,2.02,3.01])*f,[.3,.2,.1],[.8,.4,.2],.45),.07*j,.4) for j,f in enumerate((147,196,220,294,392))],(gravel(.5,18,.5,1.1),.05,.35)),.35,1.3),.6)
for i in range(2): put2(f'koren{i+1}',room(add(*[(ring(np.array([210,390,640,1010])*R.uniform(.8,1.5),[.05,.04,.03,.015],[1,.8,.6,.3],.14,.04),j*.055+R.uniform(0,.02),R.uniform(.5,1)) for j in range(6)],(bp(nz(.45),90,700)*np.hanning(int(.45*SR)),0,.7)),.2,.9),.6)
put2('lepi',room(add((bp(nz(.2),260,1500)*env(int(.2*SR),.012,.05),0,.8),*[(drop(R.uniform(500,700),R.uniform(180,260),.09,.03),.03*j,.7) for j in range(4)]),.15,.7),.42)
t=T(1.2); put2('jicen',room(sum(bp(nz(1.2),60*k,150*k,1)*(.5+.5*np.sin(2*np.pi*(2.5+3.5*t/1.2)*t+k))/k**.5 for k in (1,2,4,7))*np.minimum(1,t/.35)*np.minimum(1,(1.2-t)/.12),.35,1.4),.6)
put2('sklapl',room(sat(add((boom(160,42,.4,.09),0,1.5),(clack(.5,.1),0,1),(clack(.7,.1),.012,1),(gravel(.25,16,.4,1),.01,.6)),2),.35,1.3),.85)
put2('kouzlo',room(add(*[(ring(np.array([1,2.76,5.4])*f,[.35,.2,.1],[.8,.4,.2],.6),.04*j,.5) for j,f in enumerate((880,1109,1319,1661,1976,2217))],(sweep(.5,900,5000,.4,.7),0,.5)),.6,1.8),.42)
put2('leceni',room(add(*[(ring(np.array([1,2,3,4])*f,[.9,.5,.25,.12],[.9,.35,.15,.06],1.1),.075*j,.6) for j,f in enumerate((262,330,392,494,659))]),.55,1.8),.5)
put2('stit',room(add((ring([330,524,832,1240,1870],[.5,.45,.35,.2,.12],[.9,1,.7,.5,.3],.8),0,1),(sweep(.35,260,1500,.5,.35),0,.6)),.4,1.4),.52)
t=T(.9); put2('paprsek',(np.sign(np.sin(2*np.pi*110*t))*.3+(2*((165*t)%1)-1)*.4+hp(nz(.9),2400)*.5)*(.65+.35*np.sin(2*np.pi*31*t))*np.minimum(1,t/.05)*np.minimum(1,(.9-t)/.2),.42)
x=room(add((boom(70,38,1.2,.5),0,1),(ring([146.8,155.6,220,233],[1,1,.9,.9],[.8,.7,.5,.5],1.5),0,.7)),.5,2)[:int(1.6*SR)]; put2('zatmeni',x[::-1]*np.minimum(1,np.arange(len(x))/SR/.2),.7)
put2('cas',room(add(*[(clack(2.3 if j%2 else 1.9,.08),j*(.05+.013*j),.9-.06*j) for j in range(7)],(sweep(.9,3200,300,.35,.2),0,.5)),.5,1.8),.5)
put2('vichr',sweep(1.3,240,900,.7,.45)+sweep(1.3,1400,2600,.3,.5)*.35,.55); put2('sani',sweep(.95,1500,260,.55,.85),.45)
for i in range(2): put2(f'kocour{i+1}',room(sing(.42+.06*i,[(0,480),(.3,760+60*i),(1,430)],[([(0,520),(.35,980),(1,560)],340,1),([(0,1500),(.35,2200),(1,1300)],520,.7),(3600,900,.25)],.1,0,30,.75,24,(6,.006),.03,.18),.2,.9),.4)
put2('prsk',hp(nz(.28),1900)*env(int(.28*SR),.02,.1),.34)
for i in range(2): put2(f'havran{i+1}',room(sing(.36,[(0,360),(.2,420-30*i),(1,310)],[(1250,420,1),(2050,600,.9),(3300,1000,.4)],.5,.8,58,.25,a=.015,r=.12),.3,1.1),.42)
put2('trofej',room(sat(add((horn(220,.22,.02,.06),0,.8),(horn(330,.9,.03,.5),.18,1),(horn(440,.9,.03,.5),.18,.6),*[(ring(np.array([1,2.01,3])*f,[.8,.4,.2],[.7,.3,.15],1.0),.18+.05*j,.4) for j,f in enumerate((660,880,1109,1319,1760))]),1.3),.55,2),.7)
put2('klec',room(add(*[(tin(1250*R.uniform(.8,1.3),.12,.4),j*.05,R.uniform(.3,.8)) for j in range(7)],(sing(.4,[(0,900),(.5,1350),(1,1100)],[(1500,700,1),(3000,900,.7)],.3,.5,40,.6,a=.05,r=.15),.12,.35),(tin(480,.5,1.2),.38,.9)),.3,1.1),.52)
put2('oltar',room(add((sing(1.7,[(0,98),(1,98)],[(420,140,1),(780,160,.5),(2500,400,.12)],.1,0,30,.6,30,(5,.006),.35,.7),0,.9),(sing(1.7,[(0,147),(1,147)],[(420,140,1),(780,160,.5),(2500,400,.12)],.1,0,30,.6,24,(5.4,.006),.35,.7),0,.8),(sing(1.7,[(0,196.5),(1,196)],[(440,150,1),(800,160,.5)],.1,0,30,.6,20,(5.8,.006),.4,.7),0,.6),(boom(80,36,.9,.25),.9,1.2)),.8,2.4),.7)
put2('studna',room(add((bp(nz(1.0),500,3800)*np.minimum(1,T(1.0)/.15)*np.minimum(1,(1.0-T(1.0))/.5)*(.6+.4*np.sin(2*np.pi*7*T(1.0))),0,.5),*[(drop(R.uniform(300,700),R.uniform(900,2000),.1,.03),R.uniform(0,.85),R.uniform(.3,.8)) for _ in range(16)]),.4,1.3),.42)
put2('smich',room(add(*[(sing(.1,[(0,820+70*j),(.4,1040+60*j),(1,760+50*j)],[(1200,600,1),(2600,900,.8)],.3,0,30,.6,12,a=.01,r=.05),j*.115,1-.07*j) for j in range(6)],(ring([3520,5270],[.2,.12],[.6,.4],.4),.62,.5)),.35,1.2),.44)
put2('kolej',room(add((tin(300,.6,1.5),0,1),(tin(520,.4),.09,.8),(boom(120,60,.15,.04),0,.9),(boom(110,58,.15,.04),.09,.8)),.35,1.2),.62)
put2('vlnv',room(add((sweep(1.1,300,1500,.8,.35),0,1),(bp(nz(1.1),900,5000)*np.minimum(1,T(1.1)/.3)*np.exp(-np.maximum(0,T(1.1)-.3)/.25),0,.5),(boom(90,45,.5,.15),.1,.8)),.3,1.2),.65)
for i in range(2): put2(f'led{i+1}',room(add((hp(nz(.1),3000)*env(int(.1*SR),.0004,.008),0,1),*[(ring(np.array([1900,3100,4700,6900])*R.uniform(.7,1.4),[.05,.04,.03,.02],[.8,.7,.5,.3],.14,.03),j*.03+R.uniform(0,.015),R.uniform(.4,1)) for j in range(6)]),.3,1),.5)
put2('hukot',sing(.7,[(0,90),(1,240)],[(300,300,1),(900,500,.5)],.1,0,30,1,20,a=.1,r=.1)*np.linspace(.3,1,int(.7*SR)),.4)
t=T(.6); put2('vrtak',room(sat((2*((95*t+.6*np.sin(2*np.pi*13*t))%1)-1)*.6+bp(nz(.6),900,5200)*(.5+.5*np.sign(np.sin(2*np.pi*47*t))),1.8)*np.minimum(1,t/.05)*np.minimum(1,(.6-t)/.12),.2,.9),.5)
put2('dlato',room(add(*[(add((tin(1500+90*j,.2,.5),0,.7),(clack(1.3,.06),0,.8),(gravel(.1,5,1,2),.01,.4)),j*.17,.9) for j in range(3)]),.3,1.1),.5)
put2('strazce',room(sat(add((horn(110,.9,.09,.4),0,1),(horn(116.5,.9,.09,.4),0,.6),(boom(90,40,.6,.15),0,1)),1.8),.55,2),.7)
n=int(2*SR); w=bp(R.standard_normal(n+SR),70,900)*.7; w[:SR]=w[:SR]*np.linspace(0,1,SR)+w[n:n+SR]*np.linspace(1,0,SR); w=w[:n]; cl=np.zeros(n+SR)
for j in range(8): c=add((tin(R.uniform(300,420),.3,.7),0,.5),(clack(.7,.09),0,1),(boom(120,70,.1,.03),0,.8)); i=int((j*.25+(.06 if j%2 else 0))*SR); cl[i:i+len(c)]+=c*R.uniform(.7,1)
cl[:SR]+=cl[n:]; a=w/np.abs(w).max()*.35+cl[:n]/np.abs(cl).max()*.9; O['vozik']=a/np.abs(a).max()*.6
# interface
put('tuk',add((clack(1.25,.05,.4),0,1)),.4); put('ano',add((clack(.9,.07),0,.8),(ring([660,990],[.1,.07],[.7,.4],.2),.01,.5)),.5); put('ne',add((clack(.5,.08),0,1),(clack(.45,.08),.09,.9)),.45); put('karta',bp(nz(.16),900,5200)*env(int(.16*SR),.02,.045),.4)
put('vyroba',room(sat(add(*[(ring(np.array([520,1240,2110,3380])*(1+.01*i),[.3,.35,.22,.12],[.8,1,.7,.4],.6),i*.26,.8) for i in range(3)],*[(boom(160,70,.12,.03),i*.26,.9) for i in range(3)]),1.3),.3,1.2),.7)
for i,n in enumerate(('raz0','raz1','raz2','raz3','raz4')): put(n,room(add((boom(110-10*i,40,.7,.16+.05*i),0,1.1),*[(ring(np.array([1,2.01,3.0,4.03])*f*[1,1,1.12,1.26,1.5][i],[.6+.2*i,.4+.1*i,.25,.15],[.8,.45,.3,.15],1.2+.35*i),.05*k,.5) for k,f in enumerate((294,440,587,740,880,1175)[:2+i])]),.35+.05*i,1.4+.2*i),.7+.05*i)
# air of the underground: low wind and drops
n=int(12*SR); w=lp(R.standard_normal(n+SR),420)*.5; f=np.fft.rfft(R.standard_normal(n+SR)); w=w*(.55+.45*np.interp(np.arange(n+SR),np.linspace(0,n+SR,26),R.random(26))); w[:SR]=w[:SR]*np.linspace(0,1,SR)+w[-SR:]*np.linspace(1,0,SR); w=w[:n]; dr=np.zeros(n+3*SR)
for _ in range(9): i=R.integers(0,n); d=room(ring([R.uniform(900,1900)],[.03],[1],.1)*np.linspace(1,1,int(.1*SR)),.9,1.8)*R.uniform(.05,.16); dr[i:i+len(d)]+=d[:len(dr)-i]
dr[:3*SR]+=dr[n:]; a=w/np.abs(w).max()*.5+dr[:n]*.8; O['vitr']=a/np.abs(a).max()*.6
# ── voices of the guilds ──
KF=[(980,420,1),(1900,650,.8),(3200,900,.45)]
put2('kokrh',room(add((sing(.12,[(0,500),(.5,700),(1,620)],KF,.2,.35,46,.4,a=.01,r=.04),0,.7),(sing(.12,[(0,620),(1,740)],KF,.2,.35,46,.4,a=.01,r=.04),.15,.8),(sing(.13,[(0,680),(1,820)],KF,.2,.35,46,.4,a=.01,r=.04),.29,.9),(sing(.8,[(0,760),(.14,1010),(.62,960),(1,470)],KF,.22,.4,50,.4,20,(6,.012),.015,.42),.44,1)),.4,1.5),.5)
def whis(s,P,b=.12): t=T(s); f=np.interp(t/s,[q[0] for q in P],[q[1] for q in P])*(1+.004*np.sin(2*np.pi*6*t)); return (np.sin(2*np.pi*np.cumsum(f)/SR)+.12*np.sin(4*np.pi*np.cumsum(f)/SR)+bp(nz(s),1500,5200)*b)*np.minimum(1,t/.012)*np.minimum(1,(s-t)/.06)
put2('hvizd',room(add((whis(.17,[(0,1500),(1,2350)]),0,.9),(whis(.34,[(0,1650),(.35,2700),(1,1750)]),.2,1)),.45,1.4),.4)
def flute(f,s): t=T(s); v=1+.006*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/.15); ph=2*np.pi*np.cumsum(f*v)/SR; return (np.sin(ph)+.34*np.sin(2*ph)+.12*np.sin(3*ph)+.05*np.sin(4*ph)+bp(nz(s),f*.9,min(9000,f*3.2))*.13)*np.minimum(1,t/.03)*np.minimum(1,(s-t)/.07)
put2('fletna',room(add((flute(659,.17),0,.8),(flute(784,.15),.15,.9),(flute(880,.15),.28,1),(flute(659,.5),.41,.95)),.5,1.7),.42)
for i in range(2): put2(f'kvak{i+1}',room(add((sing(.2,[(0,120+14*i),(.5,170+20*i),(1,130)],[([(0,480),(.5,860),(1,520)],220,1),(1700,420,.7)],.15,.95,44+6*i,.35,a=.012,r=.07),0,1),(drop(260,620,.09,.03),.05,.3)),.2,.8),.5)
t=T(1.1); w=np.interp(t,np.linspace(0,1.1,40),R.standard_normal(40)); put2('bzuk',bp(sum((2*(np.cumsum(f*(1+.03*w+.02*np.sin(2*np.pi*r*t)))/SR%1)-1)*(.6+.4*np.sin(2*np.pi*(r*1.7)*t+k)) for k,(f,r) in enumerate(((182,3.1),(214,4.3),(241,2.6),(203,5.2)))),140,2300,1)*np.minimum(1,t/.12)*np.minimum(1,(1.1-t)/.4),.3)
put2('kun',room(sing(1.05,[(0,620),(.12,1220),(.3,1130),(1,380)],[(1050,480,1),(2300,850,.85),(3500,900,.4)],.35,.35,13,.35,22,(12.5,.075),.03,.35),.35,1.4),.46)
put2('cval',room(add(*[(add((boom(150*q,70,.12,.03),0,1),(clack(.62*q,.08),0,.7),(gravel(.06,3,.6,1.3),.01,.35)),j*.33+d,g) for j in range(3) for d,q,g in ((0,1,.8),(.075,1.12,.6),(.16,.9,1))]),.22,.9),.7)
put2('kuse',room(add((clack(.8,.09),0,.9),(ring([132,265,398,531],[.13,.09,.06,.04],[1,.7,.5,.3],.3,.01),.004,.7),(sweep(.18,2600,700,.4,.1),.01,.7)),.22,.9),.6)
t=T(.75); f=430*(6.2**(t/.75)); put2('rachejtle',add(((np.sin(2*np.pi*np.cumsum(f)/SR)*.5+hp(nz(.75),1800)*.35)*np.minimum(1,t/.04)*np.minimum(1,(.75-t)/.05),0,1),(hp(nz(.12),900)*env(int(.12*SR),.0005,.02),.74,.8)),.42)
def reed(f,s,F): return sing(s,[(0,f*.985),(.06,f),(1,f)],F,.05,0,30,.28,30,(0,0),.025,.12,.002)
BF=[(900,700,1),(1900,900,.7),(3300,1200,.35)]
put2('dudy',room(add((reed(110,1.0,[(330,300,1),(880,500,.6)]),0,.8),(reed(165,1.0,[(500,300,1),(990,500,.5)]),0,.45),(reed(440,.16,BF),.0,.7),(reed(494,.14,BF),.15,.7),(reed(554,.16,BF),.28,.75),(reed(659,.55,BF),.43,.8)),.4,1.5),.5)
put2('pivo',add((bp(nz(.8),1600,7000)*np.minimum(1,T(.8)/.1)*np.exp(-T(.8)/.3),0,.8),(tin(980,.25,.7),0,.5),*[(drop(R.uniform(400,800),R.uniform(1000,1900),.07,.02),R.uniform(.08,.6),R.uniform(.2,.5)) for _ in range(12)]),.4)
put2('hromada',room(sat(add((boom(120,40,.6,.14),0,1.4),*[(ring(np.array([360,870,1420,2140,3240])*R.uniform(.96,1.04),[.7,.6,.45,.3,.18],[.7,1,.8,.6,.4],1.0),.002,.8)],(gravel(.35,22,.5,1.3),.01,.6)),1.7),.35,1.4),.85)
put2('kletba',room(add(*[(sing(.13,[(0,430+34*(j%3)),(.4,560+30*(j%2)),(1,380)],[(1100,420,1),(2300,700,.85),(3300,900,.4)],.4,.45,52,.35,18,a=.012,r=.05),j*.125,1-.09*j) for j in range(5)],(sweep(.7,1800,300,.4,.2),0,.35)),.5,1.6),.44)
out=sys.argv[1] if len(sys.argv)>1 else '/tmp'; J={}; L=[np.zeros(int(.2*SR))]; L[0][int(.05*SR)]=.95; p=.2
for k,x in O.items(): J[k]=[round(p,4),round(len(x)/SR,4)]; g=np.zeros(int(.09*SR)+(-len(x))%441); L+= [x,g]; p+=(len(x)+len(g))/SR
x=np.concatenate(L); wv=wave.open(out+'/zvuky.wav','wb'); wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((np.clip(x,-1,1)*32000).astype('<i2').tobytes()); wv.close(); json.dump(J,open(out+'/zvuky.json','w')); print(len(O),'sounds %.1f s'%(len(x)/SR))
