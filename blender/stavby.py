# Pieces of walls for all regions. x along the wall, front +Z, foot at y 0; the back is never seen.
#   zN_a zN_b plain, zN_c for bends, zN_n the rich one, zN_p pillar, zN_o low rim of the deep
from soch import *
from podlahy import lebka, soften, rect
import random
MODELY={}
def mod(reg,tris=1500,N=250,px=100,**k):
    def w(f):
        def g():
            s=Soch(f.__name__,N,tris); s.px=px; s.skup='kraj%d'%reg; s.under=True; s.back=True; s.R=random.Random(f.__name__); s.geo=(.09,.62,.024,.09); s.lo=-.4; s.hi=3.2
            for a,b in k.items(): setattr(s,a,b)
            f(s); return s
        MODELY[f.__name__]=g; return f
    return w
def pick(R,L,v=.06): c=rgb(R.choice(L)); k=1+R.uniform(-v,v)*2; c=np.clip(c*k,0,1); return int(c[0]*255)<<16|int(c[1]*255)<<8|int(c[2]*255)
def back(s,m,w=2.4,h=2.9,z=-.45): s.mat(*m); s.group(0); s.box((0,h/2-.1,z),w/2,h/2+.05,.25,.04)
def blocks(s,m,cols,x0,x1,y0,y1,z=0.,rh=.36,bw=(.45,.95),d=.3,r=.035,jit=.035,miss=.0,top=0.,rot_=1.6,bump=.8):
    """Courses of cut stone; top = how ragged the upper edge is."""
    R=s.R; n=max(1,int(round((y1-y0)/rh))); H=(y1-y0)/n
    if m==BRICK: s.rough().mode=2; s.mat(m,cols[0],.1,0); s.group(0); s.box(((x0+x1)/2,(y0+y1)/2,z-d),(x1-x0)/2,(y1-y0)/2,d,.012); s.mode=1
    for j in range(n):
        x=x0-R.uniform(0,.3)*(j%2); y=y0+(j+.5)*H
        while x<x1-.05:
            w=R.uniform(*bw); e=min(x1,x+w); a=max(x0,x); 
            if x1-e<.22: e=x1
            if e-a>.1 and not (R.random()<miss) and not (top and y>y1-top and R.random()<(y-y1+top)/top*.9): s.mat(m,pick(R,cols),.13,bump); s.group(0); s.box(((a+e)/2,y,z-d+R.uniform(-jit,jit)),(e-a)/2-.011,H/2-.011,d,r).rot(R.uniform(-rot_,rot_),R.uniform(-rot_,rot_),R.uniform(-rot_,rot_)*.4)
            x=e
    s.mode=0
def rocks(s,cols,L,kind=STONE,soft=.09,bump=1.,var=.14,chis=1.):
    """L: x y z r sx sy sz."""
    R=s.R
    for q in L: x,y,z,r=q[:4]; sc=q[4:7] if len(q)>4 else (1,1,1); s.mat(kind,pick(R,cols),var,bump); s.group(0); s.rok((x,y,z),r,R.randint(12,17),soft,R.random()).rot(R.uniform(-14,14),R.uniform(0,360),R.uniform(-10,10)).scale(*sc).chisel(chis)
def heap(s,cols,w,h,z,n,r=(.14,.34),**k):
    R=s.R; rocks(s,cols,[(R.uniform(-w,w)*(1-.5*i/n),h*i/n+.05,z+R.uniform(-.12,.12),R.uniform(*r)*(1-.35*i/n),1.15,.8,1.) for i in range(n)],**k)
def beam(s,a,b,w,c,d=None,var=.14,bump=1.2): a,b=np.array(a,float),np.array(b,float); s.mat(WOOD,c,var,bump); s.group(0); return s.box((a+b)/2,w,np.linalg.norm(b-a)/2,d or w,.02).turn(along(b-a)).axis(b-a)
def bolts(s,P,r=.03,c=0x8e98aa): s.mat(METAL,c,.05,.3); s.group(0); [s.sph(p,r) for p in P]
def voussoirs(s,m,cols,cx,y0,r,z,n=9,t=.17,d=.26,point=0.,legs=0.,bump=.7):
    """Stones of an arch; point > 0 makes it gothic."""
    R=s.R
    for side in (-1,1):
        c=np.array([cx-side*point*r,y0]); q=r*(1+point); a1=math.acos(min(1,point*r/q)); k=max(3,n//2)
        for i in range(k):
            a=(i+.5)/k*(pi/2 if point==0 else a1); L=q*(pi/2 if point==0 else a1)/k/2; p=c+np.array([side*cos(a),sin(a)])*(q+t); s.mat(m,pick(R,cols),.12,bump); s.group(0); s.box((p[0],p[1],z+R.uniform(-.015,.015)),t,L*(1+t/q)-.008,d,.025).rot(0,0,side*math.degrees(a))
        if legs: y=y0; [ (s.mat(m,pick(R,cols),.12,bump),s.group(0),s.box((cx+side*(r+t),y0-(i+.5)*legs/max(1,round(legs/.4)),z+R.uniform(-.015,.015)),t+.02*(i%2),legs/max(1,round(legs/.4))/2-.008,d+.02*(i%2),.025)) for i in range(max(1,round(legs/.4)))]
def ivy(s,pts,n=14,cols=(0x5f8a34,0x4c7230,0x79a340),r=.1,z=.06):
    R=s.R
    for x,y,l in pts:
        for i in range(n): a=i/n; s.mat(LEAF,pick(R,cols),.2,.6); s.group(.02); q=r*R.uniform(.6,1.2)*(1-.4*a); s.ell((x+R.uniform(-.14,.14)*(1+a),y-l*a,z+R.uniform(-.03,.05)),q,q*.8,q*.45)
def tuft(s,x,y,z,h,n=7,cols=(0x7fae3e,0x5f8f34,0x9cc552),sp=.5,w=.018):
    R=s.R
    for i in range(n): a=i*2.4+R.uniform(-.4,.4); q=R.uniform(.4,1)*sp*h; k=h*R.uniform(.7,1.1); s.mat(LEAF,pick(R,cols),.15,.2); s.group(0); s.tub([(x,y,z,w),(x+cos(a)*q*.4,y+k*.6,z+sin(a)*q*.4,w*.85),(x+cos(a)*q,y+k,z+sin(a)*q,.003)],3)
def shroom(s,x,y,z,h,r,c=0xc83c2c,g=0.,dots=True):
    s.mat(BONE,0xe8dcc0,.08,.4); s.group(.01); s.tub([(x,y,z,r*.34),(x+.02,y+h*.5,z,r*.26),(x,y+h,z,r*.3)],3); (s.mat(GLOW,c,.1,.2,g) if g else s.mat(CLAY,c,.1,.3)); s.group(.0); s.ell((x,y+h,z),r,r*.62,r).cut((0,-1,0),.0)
    if dots: s.mat(BONE,0xf6efdc,.02,.2); s.group(0); [s.sph((x+r*.72*cos(a)*sin(b),y+h+r*.6*cos(b),z+r*.72*sin(a)*sin(b)*1.),r*.13) for a,b in ((0,.3),(1.2,.9),(2.6,.8),(4,.95),(5.2,.7))]
def candle(s,x,y,z,h,r=.035,c=0xf2e6c4): s.mat(CLAY,c,.06,.4); s.group(.01); s.cyl((x,y,z),(x,y+h,z),r,r*.86,.008); s.tub([(x+r*.8,y+h*.9,z,r*.3),(x+r*1.05,y+h*.4,z,r*.36)],2); s.mat(GLOW,0xffc46a,.05,0,1.); s.group(0); s.tub([(x,y+h,z,r*.4),(x,y+h+r*1.2,z,r*.62),(x,y+h+r*3.4,z,.003)],3)
def bones_(s,x,y,z,l,a,r=.03,c=0xe0d3b2,tilt=0): d=np.array([cos(a)*cos(tilt),sin(tilt),sin(a)*cos(tilt)]); o=np.array([x,y,z]); s.mat(BONE,c,.1,.5); s.group(.01); s.cap(o-d*l,o+d*l,r,r); m=np.array([-sin(a),0,cos(a)]); [s.sph(o+d*l*e+m*r*.8*q,r*1.3) for e in (-1,1) for q in (-1,1)]
def crystals(s,c,L,kind=CRYSTAL,g=0.):
    for p,d,r,h in L: s.mat(kind,c,.1,.3,g); s.group(0); s.cry(p,r,h,r*1.8).turn(along(d))
PI_=(0xb99e78,0xa68c69,0xc6ad88,0x948270); BRI=(0xa6583c,0x92482f,0xb86c4a,0x86402e)
# ── 0 Prague: gothic cellars ──
@mod(0,1700)
def z0_a(s): R=s.R; back(s,(STONE,0x7a6852),2.4,2.8); blocks(s,STONE,PI_,-1.2,1.2,.36,2.95,.12,.37,top=.45,miss=.03); blocks(s,STONE,(0x9a8670,0x877464),-1.25,1.25,-.05,.38,.24,.42,(.6,1.1),.34,.05); ivy(s,[(-.8,2.7,1.1),(.95,2.2,.7)],10,z=.16); heap(s,PI_,1.,.12,.4,5,(.09,.17))
@mod(0,1900)
def z0_b(s): back(s,(STONE,0x7c5c48),2.4,2.8,-.36); blocks(s,BRICK,BRI,-1.02,1.02,.36,2.84,.05,.135,(.24,.34),.2,.016,.018,miss=.04,rot_=1.); blocks(s,STONE,(0xb79c76,0xa28a68,0xc4ac86),-1.0,1.0,2.78,2.99,.12,.21,(.42,.75),.36,.035,.03,rot_=2.); blocks(s,STONE,PI_,-1.22,-.92,.36,3.0,.17,.42,(.3,.4),.32,.04); blocks(s,STONE,PI_,.92,1.22,.36,2.8,.17,.42,(.3,.4),.32,.04); blocks(s,STONE,(0x9a8670,0x877464),-1.25,1.25,-.05,.38,.24,.42,(.6,1.1),.34,.05); s.mat(METAL,0x5a6070); s.group(0); s.tor((.1,1.5,.12),.12,.02).rot(80,0,0); s.sph((.1,1.63,.1),.045)
@mod(0,1500)
def z0_c(s): back(s,(STONE,0x7a6852),1.7,2.6,-.5); blocks(s,STONE,PI_,-.95,.95,.0,2.75,.06,.38,(.45,.8),.3,.05,.06,miss=.12,top=1.3,rot_=3.); heap(s,PI_,.75,.55,.34,11,(.14,.32)); ivy(s,[(.3,1.9,.9)],9,z=.14)
@mod(0,2300,270)
def z0_n(s): # pointed arch, grate and light behind it
    back(s,(CLAY,0x2a211c),2.8,3.0,-.62); s.mat(GLOW,0xff9a3c,.2,.2,.42); s.group(0); s.box((0,1.1,-.36),.62,1.1,.02,.01); blocks(s,STONE,PI_,-1.45,-.86,.0,3.05,.1,.4,(.4,.6),.34,.04,top=.3); blocks(s,STONE,PI_,.86,1.45,.0,3.05,.1,.4,(.4,.6),.34,.04,top=.3); blocks(s,STONE,PI_,-.9,.9,2.3,3.05,.02,.37,(.4,.7),.3,.04,top=.3); voussoirs(s,STONE,(0xd0b890,0xc2a880,0xb79c76),0,1.25,.66,.18,10,.15,.24,.55,1.25)
    s.mat(METAL,0x4c5260,.08,.7); [ (s.group(0),s.cap((x,.0,-.12),(x,2.05-abs(x)*.9,-.12),.028,.028)) for x in (-.5,-.3,-.1,.1,.3,.5)]; [ (s.group(0),s.box((0,y,-.12),.62,.03,.022,.006)) for y in (.35,.95,1.5)]; blocks(s,STONE,(0x9a8670,0x877464),-1.45,1.45,-.1,.1,.42,.2,(.6,1.1),.5,.04); candle(s,-.98,.1,.5,.2,.045); candle(s,-1.12,.1,.42,.13,.04); candle(s,1.02,.1,.48,.16,.045)
@mod(0,1500,250)
def z0_p(s): C=(0xcbb28c,0xbda27c); s.mat(STONE,0xa8906e,.12,.7); s.group(0); s.box((0,.16,.0),.52,.2,.5,.05); s.group(0); s.box((0,.42,.02),.44,.08,.42,.04); [ (s.mat(STONE,pick(s.R,PI_),.12,.7),s.group(0),s.cyl((x*.2,.5+.55*j,.06+.1*(x==0)),(x*.2,1.04+.55*j,.06+.1*(x==0)),.16,.16,.02)) for j in range(4) for x in (-1,0,1)]; s.mat(STONE,0xcbb28c,.1,.6); s.group(0); s.lat((0,2.7,.06),[(.3,0),(.36,.03),(.33,.08),(.4,.2),(.5,.3),(.52,.42),(.4,.46)]).scale(1,1,.9); [s.sph((.4*sin(a),2.88,.06+.36*cos(a)),.07) for a in (-1.2,-.4,.4,1.2)]; s.group(0); s.tub([(0,3.1,.0,.16),(.05,3.4,-.1,.14)],2); back(s,(STONE,0x7a6852),.9,3.0,-.45)
@mod(0,900,200,back=False)
def z0_o(s): R=s.R; blocks(s,STONE,PI_,-1.05,1.05,-.25,.16,.2,.4,(.4,.7),.24,.05,.03); blocks(s,STONE,PI_,-1.05,1.05,.16,.5,.16,.3,(.3,.55),.2,.05,.05,miss=.38,rot_=4.); heap(s,PI_,.9,.1,.42,5,(.07,.14)); ivy(s,[(-.5,.45,.5),(.6,.2,.4)],7,z=-.26,r=.09)
# ── 1 Kutná Hora: ossuary ──
LI=(0xd8d0bc,0xc8bfa8,0xe4dcc8,0xb4aca0); LB=(0x8389a4,0x767c98,0x989db4)
def skullrow(s,y,z,x0=-1.1,x1=1.1,r=.17,cols=(0xe6dabc,0xd4c6a4,0xc8ba98)):
    n=int((x1-x0)/(r*1.86)); [lebka(s,x0+(i+.5)*(x1-x0)/n,y+s.R.uniform(-.015,.015),z+s.R.uniform(-.03,.03),r*s.R.uniform(.94,1.04),s.R.uniform(-14,14),pick(s.R,cols),False) for i in range(n)]
def longbones(s,y,z,x0=-1.1,x1=1.1,h=.2,cols=(0xdccfae,0xc6b896)):
    n=int((x1-x0)/.1); [ (s.mat(BONE,pick(s.R,cols),.1,.4),s.group(.01),s.sph((x0+(i+.5)*(x1-x0)/n-.02,y+(j-.5)*h*.5,z),.05),s.sph((x0+(i+.5)*(x1-x0)/n+.025,y+(j-.5)*h*.5+.01,z-.01),.045)) for i in range(n) for j in range(2)]
@mod(1,2400,280)
def z1_a(s): back(s,(BONE,0x5c4e62),2.4,2.9,-.3); blocks(s,STONE,LB,-1.22,1.22,-.05,.4,.24,.44,(.6,1.1),.34,.05); [skullrow(s,.62+i*.86,.08) for i in range(3)]; [skullrow(s,.94+i*.86,.05,r=.16) for i in range(3)]; [longbones(s,1.2+i*.86,.1) for i in range(2)]; blocks(s,STONE,LI,-1.22,1.22,2.86,3.08,.2,.22,(.5,.9),.34,.04)
@mod(1,1700)
def z1_b(s): back(s,(STONE,0x646078),2.4,2.8); blocks(s,STONE,LI,-1.2,1.2,.36,2.95,.1,.42,(.5,1.),top=.4); blocks(s,STONE,LB,-1.25,1.25,-.05,.38,.22,.42,(.6,1.1),.34,.05); s.mat(STONE,0x6a6880,.08,.4); s.group(.004); s.box((0,1.75,.15),.07,.55,.05,.02); s.box((0,1.98,.15),.32,.07,.05,.02); [bones_(s,x,.1+.07*i,.5,.26,a) for i,(x,a) in enumerate(((-.7,.3),(-.5,-.5),(-.75,.1)))]; [lebka(s,x,.16,.5,.15,y,up=False) for x,y in ((.6,20),(.92,-10))]
@mod(1,1900,260)
def z1_c(s): back(s,(BONE,0x5c4e62),1.6,2.4,-.5); blocks(s,STONE,LB,-.9,.9,.6,2.7,.0,.42,(.4,.8),.3,.05,.05,miss=.1,top=.9); R=s.R; [ (bones_(s,R.uniform(-.7,.7),.1+.6*R.random()**1.5,.2+R.uniform(-.1,.25),R.uniform(.18,.3),R.uniform(0,3),.032,tilt=R.uniform(-.5,.5))) for _ in range(16)]; [lebka(s,x,y,z,.16,a,up=False) for x,y,z,a in ((-.55,.28,.42,20),(.1,.5,.4,-12),(.6,.25,.45,-26),(-.2,.86,.22,8),(.36,.95,.18,-6))]
@mod(1,2500,290)
def z1_n(s): # altar of skulls under a pointed arch
    back(s,(CLAY,0x38344a),2.9,3.1,-.62); blocks(s,STONE,LI,-1.48,-.92,.0,3.1,.1,.42,(.4,.6),.34,.04,top=.3); blocks(s,STONE,LI,.92,1.48,.0,3.1,.1,.42,(.4,.6),.34,.04,top=.3); blocks(s,STONE,LI,-.95,.95,2.45,3.1,.04,.36,(.4,.7),.3,.04,top=.3); voussoirs(s,STONE,LB,0,1.35,.72,.18,10,.14,.24,.5,1.35); blocks(s,STONE,LB,-.8,.8,-.05,.5,.16,.55,(.7,.9),.42,.04); s.mat(CLOTH,0x4a5ab4,.1,1.); s.group(0); s.prs((0,.4,.2),[(-.5,.13),(.5,.13),(.5,-.2),(.25,-.36),(0,-.22),(-.25,-.36),(-.5,-.2)],.025,.012)
    [lebka(s,x,.66,.0,.16,x*-20,up=False) for x in (-.36,0,.36)]; [lebka(s,x,.93,-.05,.155,x*-20,up=False) for x in (-.18,.18)]; lebka(s,0,1.2,-.08,.17,0,up=False); [candle(s,x,.5,.12,h,.04) for x,h in ((-.68,.3),(-.56,.18),(.6,.26),(.72,.14))]; s.mat(GLOW,0x9cc8ff,.1,.1,.5); s.group(0); s.prs((0,1.95,-.36),star(8,.24,.1),.02,.006)
@mod(1,2100,270)
def z1_p(s): back(s,(STONE,0x646078),.8,3.,-.45); s.mat(STONE,0x8389a4,.12,.7); s.group(0); s.box((0,.14,0),.5,.2,.48,.05); s.mat(BONE,0x6a5c60,.1,.4); s.group(0); s.cyl((0,.3,0),(0,2.8,0),.24,.24,.03); [ (lebka(s,.28*sin(a),.52+.38*j,.28*cos(a),.15,math.degrees(a),pick(s.R,(0xe6dabc,0xd4c6a4)),False)) for j in range(6) for a in [(-1.15+.77*i+(j%2)*.38) for i in range(4-(j%2))]]; s.mat(STONE,0xd8d0bc,.1,.6); s.group(0); s.lat((0,2.72,0),[(.28,0),(.36,.04),(.34,.12),(.48,.3),(.5,.4),(.4,.42)])
@mod(1,1100,220,back=False)
def z1_o(s): blocks(s,STONE,LB,-1.05,1.05,-.25,.12,.2,.4,(.5,.8),.24,.05,.03); [ (s.mat(BONE,0xd8caa8,.1,.5),s.group(.01),s.cap((x,.1,.0),(x+.02,.52,.0),.035,.03),s.sph((x+.03,.55,.03),.05),s.sph((x,.55,-.03),.05)) for x in (-.62,-.3,.32,.64)]; bones_(s,.0,.42,.04,.9,0.,.03); [lebka(s,x,.68 if abs(x)<.9 else .3,.02,.14,a,up=False) for x,a in ((-.95,10),(.0,0),(.95,-14))]; s.cap((0,.1,0),(0,.56,0),.04,.04)
# ── 2 Giant Mine: boulders, roots, trees ──
BO=(0x8c958c,0x7c8682,0xa0a898,0x6f7a78); GR=(0x6f9c3a,0x86b048,0x55802f); WO=(0x7e5c3a,0x6a4b30,0x8f6a44)
def grasscap(s,L):
    for x,y,z,r in L: s.mat(LEAF,pick(s.R,GR),.2,.8); s.group(.05); s.ell((x,y,z),r,r*.34,r*.8); s.ell((x+r*.5,y-.05,z+r*.35),r*.55,r*.3,r*.45); s.ell((x-r*.6,y-.04,z+r*.2),r*.5,r*.26,r*.45)
@mod(2,1700)
def z2_a(s): back(s,(EARTH,0x3c3222),2.3,2.7,-.55); rocks(s,BO,[(-.7,.5,-.1,.75,1.,.95,.8),(.62,.55,-.12,.8,1.05,1.,.75),(-.35,1.45,-.22,.72,1.15,.85,.75),(.75,1.75,-.25,.68,1.,.9,.75),(-.85,2.3,-.3,.6,1.,.85,.75),(.15,2.55,-.35,.62,1.2,.7,.7),(.0,.2,.22,.36,1.2,.8,.9)]); grasscap(s,[(-.4,2.05,-.02,.34),(.72,2.36,-.1,.36),(-.85,2.8,-.25,.42),(.2,2.98,-.3,.5),(-.72,1.16,.18,.26)]); [tuft(s,x,y,z,h) for x,y,z,h in ((-.4,2.12,.1,.28),(.8,2.45,0,.3),(-.9,.1,.5,.34),(.9,.05,.5,.3),(.1,3.1,-.1,.3))]
@mod(2,2000,270)
def z2_b(s): back(s,(EARTH,0x3c3222),2.3,2.7,-.55); rocks(s,BO,[(-.75,.6,-.2,.82,1.,1.,.75),(.7,.5,-.15,.74,1.1,.9,.8),(.05,1.6,-.32,.85,1.25,.9,.7),(-.9,2.2,-.35,.6,1,.9,.7),(.9,2.3,-.35,.62,1,.9,.7)]); R=s.R; [ (s.mat(WOOD,pick(R,WO),.14,1.3),s.group(.03),s.tub(P,5)) for P in ([(-.3,3.1,-.1,.17),(-.15,2.3,.12,.15),(-.45,1.5,.2,.13),(-.2,.7,.34,.11),(-.6,.05,.5,.07)],[(.1,3.1,-.1,.15),(.35,2.4,.1,.13),(.2,1.6,.3,.11),(.62,.9,.36,.09),(.55,.0,.56,.06)],[(-.15,2.2,.15,.08),(.05,1.6,.3,.07),(-.05,1.,.42,.06),(.15,.3,.5,.05)],[(-.45,1.5,.2,.08),(-.85,1.,.34,.06),(-1.05,.4,.42,.04)])]; grasscap(s,[(-.9,2.76,-.3,.4),(.9,2.86,-.3,.42),(.7,1.18,.12,.28)]); shroom(s,-.85,1.38,.32,.12,.13,0xd06a34); shroom(s,-.98,1.24,.34,.08,.09,0xd06a34); tuft(s,.95,.0,.5,.34)
@mod(2,1500)
def z2_c(s): back(s,(EARTH,0x3c3222),1.5,2.3,-.6); rocks(s,BO,[(-.3,.75,-.15,.85,.9,1.2,.8),(.5,.45,.05,.6,1,.9,.9),(.2,1.75,-.3,.66,1.,1.,.75),(-.75,.25,.3,.36),(.1,.15,.45,.28)]); grasscap(s,[(.2,2.35,-.25,.42),(-.4,1.7,.0,.3),(.55,.98,.12,.3)]); shroom(s,.75,.05,.48,.2,.17); shroom(s,.95,.0,.36,.13,.12); shroom(s,.6,.0,.62,.1,.09); tuft(s,-.8,.4,.42,.3); tuft(s,-.35,1.85,.1,.26)
@mod(2,2300,280)
def z2_n(s): # old adit between boulders, lantern over the lintel
    back(s,(EARTH,0x14110c),2.7,2.8,-.7); rocks(s,BO,[(-1.25,.7,-.15,.62,.8,1.3,.9),(1.25,.65,-.15,.62,.8,1.25,.9),(-1.05,1.9,-.3,.62,1,1,.8),(1.1,1.85,-.3,.6,1,1,.8),(0,2.75,-.4,.72,1.7,.62,.75)]); [beam(s,(x*1.05,-.05,.12),(x*.92,2.08,.0),.13,0x7e5c3a) for x in (-1,1)]; beam(s,(-1.2,2.18,.05),(1.2,2.12,.05),.14,0x8f6a44); [beam(s,(-.85+.34*i,-.02,-.6),(-.85+.34*i,2.05,-.6),.03,0x4a3524,.02) for i in range(6)]; grasscap(s,[(0,3.12,-.3,.62),(-1.1,2.46,-.2,.36),(1.15,2.42,-.2,.36)]); s.mat(METAL,0xc9793f); s.group(0); s.cyl((.0,1.72,.2),(.0,1.76,.2),.09,.09,.01); s.cyl((0,1.96,.2),(0,2.02,.2),.1,.03,.01); s.mat(GLOW,0xffb44e,.05,.1,1.); s.group(0); s.cyl((0,1.76,.2),(0,1.95,.2),.065,.065,.02); ivy(s,[(-.7,2.35,.7),(.6,2.4,.9)],9,(0x5f8a34,0x79a340),.09,.16); tuft(s,-.7,0,.45,.3); tuft(s,.85,0,.42,.36)
@mod(2,1900,260)
def z2_p(s): # trunk of a giant tree
    s.mat(WOOD,0x7a583a,.16,1.6); s.group(.08); s.tub([(0,-.1,-.1,.5),(.02,.8,-.12,.36),(-.04,1.9,-.16,.33),(.03,3.2,-.2,.36)],5); [s.tub([(.2*sin(a),.55,-.1+.2*cos(a),.2),(.48*sin(a),.18,-.08+.46*cos(a),.15),(.82*sin(a),-.02,-.02+.72*cos(a),.07)],4) for a in (-1.9,-1.1,-.35,.45,1.2,2.)]; s.mat(LEAF,0x6f9c3a,.2,.8); s.group(.03); [s.ell((.3*sin(a),y,-.1+.3*cos(a)),.13,.2,.08) for a,y in ((.5,.5),(-.6,1.1),(.2,1.9),(-1.,.35))]; [shroom(s,x,y,z,.03,r,0xd98a44,0,False) for x,y,z,r in ((.32,1.35,.14,.16),(.36,1.15,.08,.12),(-.3,2.2,.16,.13))]
@mod(2,1000,210,back=False)
def z2_o(s): rocks(s,BO,[(-.75,.0,.0,.36,1.1,.8,.9),(-.1,-.05,.03,.42,1.2,.75,.9),(.62,.0,.0,.38,1.1,.85,.9)]); grasscap(s,[(-.7,.24,.05,.28),(.0,.24,.1,.32),(.68,.27,.03,.28)]); [tuft(s,x,.28,z,h) for x,z,h in ((-.8,.1,.26),(-.2,0,.3),(.35,.1,.24),(.8,.05,.28))]; ivy(s,[(-.4,.2,.6),(.5,.2,.5)],7,GR,.1,-.3)
# ── 3 Cínovec: armoury in the ore mountains ──
TI=(0x9aa2b2,0x868fa2,0xaab2c0,0x747d90); PL=(0x8a6844,0x7a5a3a,0x9a7850); SN=(CLAY,0xe8f0fa)
def snow(s,L):
    R=s.R
    for x,y,z,rx,rz in L:
        s.mat(PLAIN,0xe6eefa,.03,0); s.group(.09); n=max(4,int(rx*9)); [s.ell((x+rx*R.uniform(-.85,.85),y+R.uniform(-.03,.03),z+rz*R.uniform(-.7,.7)),rx*R.uniform(.22,.42)+.05,.06+.05*R.random()+rx*.03,rz*R.uniform(.4,.75)+.03) for _ in range(n)]
def boards(s,x0,x1,y0,y1,z,w=.24,cols=PL,br=.18):
    n=int(round((x1-x0)/w)); w=(x1-x0)/n; R=s.R; [beam(s,(x0+(i+.5)*w,y0,z+R.uniform(-.02,.02)),(x0+(i+.5)*w+R.uniform(-.01,.01),y1-R.uniform(0,br),z+R.uniform(-.02,.02)),w/2-.01,pick(R,cols),.05) for i in range(n)]
@mod(3,1900,260)
def z3_a(s): back(s,(EARTH,0x221c1a),2.4,2.8,-.4); boards(s,-1.15,1.15,.0,2.9,-.05); [beam(s,(-1.22,y,.08),(1.22,y,.08),.11,0x6a4c32,.08) for y in (.35,2.3)]; [bolts(s,[(x,y,.17) for x in (-1,-.35,.35,1)]) for y in (.35,2.3)]; s.mat(METAL,0x9fb0cc,.08,.6); s.group(0); s.prs((0,1.4,.12),spline([(-.38,.42),(0,.5),(.38,.42),(.4,0),(.22,-.36),(0,-.54),(-.22,-.36),(-.4,0)],3),.03,.014).bend(-.7,-.4); s.mat(METAL,0xd8b45a,.06,.5); s.group(0); s.prs((0,1.4,.14),spline([(-.4,.44),(0,.52),(.4,.44),(.42,0),(.23,-.38),(0,-.57),(-.23,-.38),(-.42,0)],3),.035,.012).bend(-.7,-.4).rim(.05); s.prs((0,1.42,.16),star(8,.2,.09),.025,.006); [ (beam(s,(-.95*m,.55,.2),(.95*m,2.35,.2),.028,0x8a6844),s.mat(METAL,0xc4cedc,.06,.5),s.group(0),s.prs((.98*m,2.42,.2),shift([(-.05,-.2),(.05,-.2),(.2,.02),(.05,.06),(0,.34),(-.05,.06),(-.16,.0)],a=-46*m),.018,.005)) for m in (-1,1)]; snow(s,[(0,2.95,-.1,1.2,.3),(.7,2.42,.14,.4,.1)])
@mod(3,1900,260)
def z3_b(s): back(s,(EARTH,0x221c1a),2.4,2.8,-.4); boards(s,-1.15,1.15,.0,2.85,-.1); [beam(s,(x,-.05,.1),(x,3.0,.06),.11,0x6a4c32) for x in (-1.1,1.1)]; [beam(s,(-1.05,y,.16),(1.05,y,.16),.22,0x7a5a3a,.035) for y in (.9,1.65)]; [beam(s,(x,y-.35,.0),(x,y-.04,.3),.04,0x5a4028) for y in (.9,1.65) for x in (-.6,.6)]; s.mat(METAL,0x6d7688,.08,.6); s.group(0); [s.sph((-.85+.21*i,1.04,.16),.1) for i in range(5)]; [s.sph((-.75+.21*i,1.21,.14),.1) for i in range(4)]; [ (s.mat(CLOTH,c,.05,.3),s.group(.01),s.cyl((x,1.7,.16),(x,1.95,.16),.075,.06,.02),s.mat(METAL,0xc4cedc,.05,.3),s.group(.01),s.sph((x,2.02,.16),.055),s.mat(LEATHER,0x2a2226),s.group(.0),s.cyl((x,2.05,.16),(x,2.2,.16),.05,.056,.01),s.mat(METAL,0xe0bc5a),s.group(0),s.sph((x,2.12,.21),.018)) for x,c in ((-.7,0xb83a36),(-.42,0x3c5fa8),(-.14,0xb83a36),(.2,0x3c5fa8),(.48,0xb83a36))]; s.mat(WOOD,0x8a6844,.1,.8); s.group(0); s.cyl((.7,.95,.16),(.7,1.3,.16),.12,.12,.02); s.mat(METAL,0x7f8898); s.group(0); [s.tor((.7,y,.16),.125,.014) for y in (1.02,1.23)]; snow(s,[(0,2.92,-.1,1.2,.3)])
@mod(3,1500)
def z3_c(s): back(s,(EARTH,0x2a2624),1.5,2.4,-.6); rocks(s,TI,[(-.45,.7,-.2,.75,.9,1.15,.8),(.5,.5,-.05,.66,1,1,.9),(.1,1.8,-.35,.68,1.1,1,.75),(-.8,.2,.25,.3),(.2,.12,.42,.24)]); snow(s,[(.1,2.42,-.25,.55,.35),(-.45,1.5,.05,.4,.25),(.55,1.12,.1,.42,.3),(0,.06,.5,.8,.2)])
@mod(3,2100,280)
def z3_n(s): # gate of the armoury with banners
    back(s,(EARTH,0x1c1816),2.9,3.0,-.62); blocks(s,STONE,TI,-1.46,-.88,-.05,2.95,.12,.4,(.4,.6),.34,.05); blocks(s,STONE,TI,.88,1.46,-.05,2.95,.12,.4,(.4,.6),.34,.05); blocks(s,STONE,TI,-.92,.92,2.25,2.95,.06,.36,(.4,.7),.3,.04); voussoirs(s,STONE,(0xb8c0ce,0xa4adbe),0,1.35,.72,.2,11,.15,.24,0,1.35); boards(s,-.7,.7,-.05,2.05,-.3,.2,(0x6a4c32,0x5c4029),.02); s.mat(METAL,0x7f8a9e,.1,.8); [ (s.group(0),s.box((0,y,-.22),.7,.05,.02,.008)) for y in (.45,1.45)]; bolts(s,[(x,y,-.19) for x in (-.55,-.2,.2,.55) for y in (.45,1.45)],.03,0xb8c2d2); [ (beam(s,(x*1.18-.26,2.6,.36),(x*1.18+.26,2.6,.36),.025,0x8a6844),s.mat(CLOTH,0xb42e30,.1,1.2),s.group(0),s.prs((x*1.18,1.85,.36),[(-.22,.72),(.22,.72),(.23,-.6),(0,-.42),(-.23,-.6)],.018,.008),s.mat(METAL,0xf0c860,.05,.3),s.group(0),s.prs((x*1.18,2.0,.385),star(6,.13,.055),.01,.003),s.prs((x*1.18,1.85,.366),[(-.22,.72),(.22,.72),(.23,-.6),(0,-.42),(-.23,-.6)],.02,.006).rim(.03)) for x in (-1,1)]; snow(s,[(0,3.0,-.15,1.4,.3)])
@mod(3,1400,250)
def z3_p(s): beam(s,(0,-.1,.05),(0,3.1,.0),.2,0x7a5a3a); beam(s,(-.75,2.78,.05),(.75,2.78,.05),.16,0x6a4c32); [beam(s,(x*.12,1.95,.05),(x*.66,2.66,.05),.09,0x8a6844) for x in (-1,1)]; s.mat(METAL,0x8c96a8,.08,.6); [ (s.group(0),s.box((0,y,.05),.225,.06,.225,.012)) for y in (.3,2.0)]; bolts(s,[(x,y,.29) for x in (-.13,.13) for y in (.3,2.)]); s.mat(METAL,0x3c4250); s.group(0); s.tub([(0,2.3,.24,.014),(0,2.36,.42,.014),(0,2.25,.5,.012)],3); s.cyl((0,1.92,.5),(0,1.96,.5),.09,.09,.01); s.cyl((0,2.16,.5),(0,2.24,.5),.1,.02,.01); s.mat(GLOW,0xffb858,.05,.1,1.); s.group(0); s.cyl((0,1.96,.5),(0,2.15,.5),.065,.06,.02); snow(s,[(0,2.98,.05,.7,.16)]); rocks(s,TI,[(-.3,.0,.2,.24),(.32,-.02,.12,.28)])
@mod(3,1000,210,back=False)
def z3_o(s): R=s.R; [beam(s,(-.95+.27*i,-.3,R.uniform(-.03,.03)),(-.95+.27*i+R.uniform(-.03,.03),.42+R.uniform(-.12,.14),0),.1,pick(R,PL),.06) for i in range(8)]; [beam(s,(-1.05,y,.09),(1.05,y+.03,.09),.05,0x6a4c32,.035) for y in (.05,.3)]; bolts(s,[(-.95+.27*i,.3,.14) for i in range(0,8,2)],.022); snow(s,[(-.5,.02,.18,.5,.16),(.6,.0,.16,.45,.16)])
# ── 4 Poison Mountain: cinnabar and quicksilver ──
RU=(0xa83c38,0x8f303c,0xbc5042,0x702a40); ME=(METAL,0xdce2f2,.04,0)
def flow(s,P): s.mat(METAL,0xdfe5f4,.04,0); s.group(.03); s.tub(P,5)
@mod(4,1700)
def z4_a(s): back(s,(EARTH,0x3a1a24),2.3,2.7,-.55); rocks(s,RU,[(-.7,.55,-.1,.8,.9,1.1,.75),(.6,.5,-.1,.8,1.05,1.,.75),(0,1.5,-.25,.8,1.15,.95,.7),(-.9,2.2,-.3,.66,.95,1.,.7),(.85,2.05,-.3,.7,.95,1.05,.7),(.05,2.7,-.4,.6,1.3,.7,.7)],soft=.04,bump=1.2); flow(s,[(-.15,2.7,-.0,.05),(-.05,2.2,.18,.07),(-.2,1.6,.3,.08),(.0,1.,.42,.09),(-.1,.4,.5,.11),(.05,.02,.55,.16)]); s.ell((.05,.0,.62),.36,.05,.22); flow(s,[(.7,2.,.2,.03),(.62,1.4,.42,.05),(.75,.8,.5,.05),(.66,.5,.56,.02)]); crystals(s,0xc07aff,[((-.95,.9,.35),(-.4,1,.5),.08,.34),((-.82,.8,.4),(.1,1,.6),.055,.24),((-1.05,.75,.36),(-.8,.8,.5),.05,.2)])
@mod(4,1800)
def z4_b(s): back(s,(EARTH,0x3a1a24),2.3,2.7,-.55); rocks(s,RU,[(-.6,.7,-.15,.85,1.,1.1,.75),(.75,.55,-.1,.72,1.,1.05,.8),(.35,1.75,-.3,.8,1.1,1.,.7),(-.75,2.1,-.3,.7,1,1,.7),(.2,2.75,-.4,.6,1.4,.7,.7)],soft=.04,bump=1.2); R=s.R; crystals(s,0xb46cff,[((x,y,z),(R.uniform(-.7,.7),1,R.uniform(.2,.9)),R.uniform(.05,.11),R.uniform(.24,.56)) for x,y,z in ((.0,.1,.42),(.18,.05,.48),(-.2,.06,.45),(.34,.02,.44),(-.36,.04,.4),(.06,.02,.6))]); crystals(s,0xd39cff,[((-.65,1.55,.25),(-.2,.6,1),.09,.36),((-.5,1.48,.26),(.4,.7,1),.06,.26),((.6,2.35,.05),(.2,.8,1),.08,.32)])
@mod(4,1300)
def z4_c(s): back(s,(EARTH,0x3a1a24),1.4,2.3,-.6); rocks(s,RU,[(-.35,.8,-.1,.8,.75,1.4,.75),(.45,.6,.0,.62,.8,1.3,.8),(.1,1.9,-.3,.62,.9,1.2,.7),(-.8,.25,.25,.34),(.75,.2,.3,.3),(.05,.12,.45,.26)],soft=.03,bump=1.2); crystals(s,0xc07aff,[((.62,1.25,.2),(.4,1,.4),.07,.3),((-.7,.5,.4),(-.4,1,.4),.05,.2)])
@mod(4,2300,280)
def z4_n(s): # quicksilver runs from an alembic built into the rock
    back(s,(EARTH,0x2a121c),2.8,3.0,-.62); rocks(s,RU,[(-1.2,.7,-.1,.66,.8,1.3,.9),(1.2,.7,-.1,.66,.8,1.3,.9),(-1.05,2.,-.3,.7,1,1.1,.75),(1.1,2.,-.3,.68,1,1.1,.75),(0,2.95,-.42,.7,1.7,.6,.7)],soft=.04,bump=1.2); s.mat(METAL,0xc87a44,.08,.8); s.group(.02); s.lat((0,1.35,-.1),[(.2,-.02),(.52,.12),(.6,.45),(.48,.78),(.2,.95),(.16,1.2)]).scale(1,1,.8); s.mat(METAL,0xe8a868,.06,.4); s.group(0); [s.tor((0,y,-.1),r,.035).scale(1,1,.8) for y,r in ((1.5,.54),(2.02,.55),(2.4,.2))]; s.group(.0); s.lat((0,1.72,.33),[(.0,-.1),(.13,-.09),(.15,0),(.13,.03)]).rot(80,0,0); s.mat(GLOW,0xc884ff,.1,.1,.8); s.group(0); s.sph((0,1.86,.38),.15); flow(s,[(0,1.42,.42,.07),(.02,1.1,.5,.08),(-.03,.7,.52,.09),(.02,.35,.52,.12)]); s.mat(STONE,0x8f303c,.12,1.); s.group(0); s.lat((0,-.05,.4),[(.42,0),(.56,.05),(.6,.34),(.5,.36),(.44,.22)]).scale(1.2,1,.7); s.mat(*ME); s.group(0); s.cyl((0,.18,.4),(0,.27,.4),.5,.5,.02).scale(1.15,1,.66)
    s.mat(METAL,0xc87a44,.08,.6); s.group(.01); s.tub([(.5,1.8,-.05,.07),(.9,1.95,.1,.07),(1.05,1.5,.3,.07),(1.0,.6,.42,.07),(1.02,.0,.42,.07)],5)
@mod(4,1500,250)
def z4_p(s): R=s.R; s.mat(CLAY,0xa04048,.16,1.); s.group(.07); s.tub([(0,-.1,-.05,.52),(.03,.5,-.06,.3),(-.02,1.3,-.1,.19),(.02,2.,-.12,.22),(0,2.8,-.16,.42),(0,3.2,-.2,.55)],5); [s.tub([(.34*sin(a),-.05,.3*cos(a),.2),(.3*sin(a),h,.24*cos(a),.03)],2) for a,h in ((-1.3,.5),(-.5,.8),(.4,.6),(1.2,.9))]; [s.tub([(.36*sin(a),3.0,-.1+.3*cos(a),.16),(.34*sin(a),3.0-h,-.08+.3*cos(a),.015)],2) for a,h in ((-1.2,.8),(-.4,.5),(.5,.9),(1.3,.6))]; flow(s,[(.05,2.1,.1,.03),(.08,1.5,.14,.045),(.02,.9,.2,.05),(.1,.3,.36,.06),(.06,.0,.46,.1)])
@mod(4,900,200,back=False)
def z4_o(s): R=s.R; rocks(s,RU,[(-.8,-.05,.0,.36,.7,1.3,.8),(-.35,-.1,.05,.34,.9,1.,.9),(.12,-.05,.0,.38,.7,1.5,.8),(.55,-.1,.05,.32,.9,1.,.9),(.9,-.05,.0,.32,.7,1.3,.8)],soft=.03,bump=1.2); crystals(s,0xb46cff,[((-.12,.1,.2),(-.2,1,.2),.05,.26),((-.02,.08,.24),(.3,1,.3),.035,.17)])
# ── 5 Birch Hills: deep mine ──
SL=(0x5f6b7c,0x505b6b,0x707c8e,0x434d5b); TB=(0x7e6044,0x6b503a,0x8e6e4e)
def slates(s,x0,x1,y0,y1,z,n,cols=SL):
    R=s.R
    for i in range(n): y=y0+(y1-y0)*(i+.5)/n; w=(x1-x0)/2*R.uniform(.5,.95); s.mat(STONE,pick(R,cols),.13,1.1); s.group(0); s.box(((x0+x1)/2+R.uniform(-1,1)*((x1-x0)/2-w),y,z-.35+R.uniform(-.07,.07)),w,(y1-y0)/n*R.uniform(.55,.85),.42,.03).rot(R.uniform(-4,4),R.uniform(-9,9),R.uniform(-7,7))
@mod(5,1700,260)
def z5_a(s): back(s,(EARTH,0x1a1c22),2.4,2.8,-.5); slates(s,-1.2,1.2,0,2.95,.0,26); [beam(s,(x,-.1,.22),(x*.94,2.35,.14),.13,pick(s.R,TB)) for x in (-.98,.98)]; beam(s,(-1.2,2.46,.16),(1.2,2.5,.16),.13,0x7e6044); [beam(s,(x*.9,1.85,.18),(x*.5,2.36,.16),.06,0x6b503a) for x in (-1,1)]; s.mat(METAL,0xb8c8e4,.08,.7); s.group(.02); [s.tub(P,4) for P in ([(-.6,1.9,.1,.02),(-.3,1.5,.16,.05),(.0,1.55,.14,.04),(.3,1.1,.17,.05),(.6,.9,.12,.015)],[(-.3,1.5,.16,.03),(-.4,1.,.18,.04),(-.2,.6,.18,.015)])]; heap(s,SL,1.,.15,.42,6,(.09,.2))
@mod(5,1800,260)
def z5_b(s): back(s,(EARTH,0x1a1c22),2.4,2.8,-.5); slates(s,-1.2,1.2,0,2.95,.02,24); [beam(s,(-.62+x,-.05,.42),(-.62+x,2.75,.1),.045,0x8e6e4e) for x in (-.22,.22)]; [beam(s,(-.86,.2+.3*i,.41-.034*i),(-.38,.2+.3*i,.41-.034*i),.03,0x7e6044) for i in range(9)]; s.mat(METAL,0x6f7c92,.1,.8); s.group(0); s.tub([(.55,3.,.1,.09),(.55,.9,.16,.09),(.75,.6,.2,.09),(1.2,.55,.18,.09)],4); s.group(0); [s.tor((.55,y,.13),.1,.03) for y in (1.3,2.2)]; s.mat(METAL,0xc84a3a,.05,.4); s.group(0); s.tor((.55,1.75,.3),.12,.02).rot(90,0,0); [s.cap((.55-.12*cos(a),1.75-.12*sin(a),.3),(.55+.12*cos(a),1.75+.12*sin(a),.3),.014,.014) for a in (0,pi/3,2*pi/3)]
@mod(5,1300)
def z5_c(s): back(s,(EARTH,0x1a1c22),1.5,2.4,-.6); slates(s,-.9,.9,.3,2.7,-.08,17); slates(s,-.8,.8,.0,.7,.3,7); heap(s,SL,.7,.2,.45,6,(.1,.22)); s.mat(METAL,0xb8c8e4,.08,.7); s.group(0); [s.rok((x,y,z),r,11,.05,.3+x) for x,y,z,r in ((.5,1.2,.3,.12),(.34,1.06,.33,.08),(-.4,.5,.6,.1))]
@mod(5,2100,280)
def z5_n(s): # mouth of a gallery with light far inside
    back(s,(EARTH,0x0a0b0e),2.8,3.,-.75); s.mat(GLOW,0xffa648,.1,.1,.5); s.group(0); s.sph((.12,1.25,-.5),.1); slates(s,-1.5,-.85,0,3.,.08,20); slates(s,.85,1.5,0,3.,.08,20); slates(s,-1.2,1.2,2.4,3.1,-.02,8); [beam(s,(x*.92,-.1,.16),(x*.78,2.12,.08),.14,0x7e6044) for x in (-1,1)]; beam(s,(-1.12,2.26,.12),(1.12,2.26,.12),.15,0x8e6e4e); [beam(s,(x*.66,-.05,-.34),(x*.58,1.9,-.38),.09,0x4a382a) for x in (-1,1)]; beam(s,(-.75,1.98,-.36),(.75,1.98,-.36),.09,0x4a382a); s.mat(METAL,0x98a4b8,.08,.6); [ (s.group(0),s.box((x,.06,.1),.03,.04,.62,.01)) for x in (-.3,.3)]; [beam(s,(-.5,.0,z),(.5,.0,z),.07,0x6b503a,.035) for z in (.55,.2,-.15)]; s.mat(METAL,0x3c4250); s.group(0); s.cyl((-.0,1.72,.26),(0,1.76,.26),.09,.09,.01); s.cyl((0,1.96,.26),(0,2.04,.26),.1,.02,.01); s.mat(GLOW,0xffb858,.05,.1,1.); s.group(0); s.cyl((0,1.76,.26),(0,1.95,.26),.066,.06,.02); s.mat(WOOD,0xb08a5a,.1,.6); s.group(0); s.box((0,2.62,.22),.42,.13,.03,.01)
@mod(5,1700,260)
def z5_p(s): R=s.R; [ (s.mat(WOOD,pick(R,TB),.16,1.1),s.group(0),(s.cyl((-.5,.12+.23*j,z),(.5,.12+.23*j,z),.115,.11,.015) if j%2 else s.cyl((z,.12+.23*j,-.42),(z,.12+.23*j,.42),.115,.11,.015))) for j in range(13) for z in (-.28,.28)]; back(s,(EARTH,0x16181d),.4,3.,-.1); s.mat(STONE,0x505b6b,.1,1.); s.group(0); s.box((0,3.14,-.05),.62,.12,.5,.05)
@mod(5,1000,210,back=False)
def z5_o(s): slates(s,-1.05,1.05,-.4,.1,.2,7); [beam(s,(x,-.1,.05),(x+.02,.62,.03),.055,0x7e6044) for x in (-.9,0,.9)]; [beam(s,(-1.05,y,.1),(1.05,y+d,.1),.05,0x8e6e4e,.025) for y,d in ((.28,.04),(.52,-.05))]; bolts(s,[(x,y,.14) for x in (-.9,0,.9) for y in (.29,.5)],.02)
# ── 6 Jílové: golden halls of the emperor ──
MA=(0x2f6670,0x2a5a66,0x3a7684); CR=(0xeae0ca,0xdcd0b6,0xf2ead6); GO=(METAL,0xf2c04c,.06,.5); GB=(METAL,0xffe08c,.05,.3)
def gold(s): return s.mat(*GO).group(.004)
@mod(6,1900,270)
def z6_a(s): back(s,(CLAY,0x1c3038),2.4,3.,-.4); s.mat(STONE,0x2f6670,.18,.3); s.group(0); s.box((0,1.6,-.12),1.15,1.15,.12,.02); gold(s); s.prs((0,1.6,.02),rect(1.0,.98),.035,.012).rim(.08); s.group(.0); s.mat(STONE,0x9c3038,.14,.3); s.group(0); s.box((0,1.6,-.02),.84,.82,.05,.015); gold(s); s.prs((0,1.6,.05),star(8,.46,.24),.03,.008); s.mat(*GB); s.group(0); s.sph((0,1.6,.08),.13); gold(s); [s.prs((x*.66,1.6+y*.64,.05),star(4,.13,.05),.02,.006) for x in (-1,1) for y in (-1,1)]; s.mat(STONE,0xeae0ca,.1,.4); s.group(0); s.box((0,.2,.0),1.22,.24,.28,.03); s.box((0,2.92,-.02),1.22,.14,.3,.03); gold(s); s.box((0,.44,.02),1.22,.03,.27,.012); s.box((0,2.76,.0),1.22,.035,.27,.012); [ (s.mat(STONE,0xdcd0b6,.1,.4),s.group(0),s.box((x,1.6,.06),.13,1.18,.13,.02),gold(s),s.box((x,2.62,.07),.16,.08,.16,.02),s.box((x,.6,.07),.16,.07,.16,.02)) for x in (-1.08,1.08)]
@mod(6,2300,280)
def z6_b(s): # shelves with treasure
    back(s,(WOOD,0x3a2018),2.4,3.,-.42); s.mat(WOOD,0x7a3c26,.1,.5); [ (s.group(0),s.box((x,1.5,-.02),.07,1.5,.2,.015).axis((0,1,0))) for x in (-1.14,0,1.14)]; [ (s.mat(WOOD,0x8a482c,.1,.5),s.group(0),s.box((0,y,-.02),1.16,.045,.2,.012).axis((1,0,0)),s.mat(*GO),s.group(0),s.box((0,y,.185),1.16,.03,.015,.006)) for y in (.45,1.1,1.75,2.4)]; s.mat(STONE,0xeae0ca,.1,.4); s.group(0); s.box((0,.12,.0),1.22,.2,.3,.03); s.mat(WOOD,0x8a482c,.1,.5); s.group(0); s.box((0,3.0,.0),1.24,.12,.26,.02); gold(s); s.prs((0,3.05,.2),spline([(-.5,-.06),(-.3,.12),(0,.24),(.3,.12),(.5,-.06),(0,-.1)],3),.04,.012); R=s.R
    for y in (.5,1.15,1.8):
        x=-1.0
        while x<1.0:
            if abs(x)<.12: x=.14
            k=R.randrange(4)
            if k<2: w=R.uniform(.04,.07); h=R.uniform(.32,.48); s.mat(LEATHER,pick(R,(0x9c3038,0x2f6670,0x6a4a8a,0x7a5a2a,0x3a6a3a)),.1,.4); s.group(0); s.box((x+w/2,y+h/2,.02),w/2-.004,h/2,.13,.01); s.mat(*GO); s.group(0); s.box((x+w/2,y+h*.75,.145),w/2-.003,.012,.01,.003); x+=w
            elif k==2: gold(s); s.lat((x+.1,y,.04),[(.06,0),(.07,.02),(.02,.06),(.03,.12),(.09,.2),(.085,.27),(.05,.28)]); x+=.22
            else: s.mat(GEM,pick(R,(0xe03048,0x3a88e0,0x48c878)),.05,.1); s.group(0); s.rok((x+.1,y+.09,.05),.1,14,.04,R.random()); x+=.22
@mod(6,1500)
def z6_c(s): back(s,(EARTH,0x182830),1.5,2.5,-.6); rocks(s,(0x35505c,0x2c4450,0x466874),[(-.4,.75,-.15,.8,.9,1.15,.8),(.5,.55,-.05,.66,1,1.05,.85),(.1,1.85,-.3,.7,1.05,1.,.75),(-.75,.2,.3,.32),(.25,.14,.45,.26)],soft=.05); gold(s); s.group(.03); [s.tub(P,4) for P in ([(-.9,1.4,.2,.03),(-.4,1.2,.42,.07),(.0,1.35,.34,.05),(.4,1.1,.4,.07),(.8,.9,.34,.03)],[(-.4,1.2,.42,.05),(-.5,.7,.46,.06),(-.3,.3,.5,.03)],[(.1,2.3,.1,.05),(.3,1.9,.24,.06),(.1,1.5,.3,.03)])]; [s.rok((x,y,z),r,12,.05,.4+x) for x,y,z,r in ((-.42,1.2,.46,.12),(.42,1.1,.44,.11),(.55,.12,.6,.12))]
@mod(6,2500,290)
def z6_n(s): # shell niche with a golden lion that spits light
    back(s,(CLAY,0x1c3038),2.9,3.1,-.7); s.mat(STONE,0x2a5a66,.16,.3); s.group(0); s.box((0,1.2,-.52),.8,1.25,.06,.02); [ (s.mat(STONE,0xeae0ca,.1,.4),s.group(0),s.cyl((x*1.1,.5,.02),(x*1.1,2.25,.02),.17,.15,.02),gold(s),s.lat((x*1.1,2.22,.02),[(.16,0),(.19,.03),(.17,.08),(.25,.22),(.26,.28),(.2,.29)]),s.lat((x*1.1,.38,.02),[(.24,0),(.25,.05),(.2,.1),(.19,.15)]),s.mat(STONE,0xdcd0b6,.1,.4),s.group(0),s.box((x*1.1,.17,.02),.28,.22,.28,.03)) for x in (-1,1)]; s.mat(STONE,0xeae0ca,.1,.4); s.group(0); s.box((0,2.68,.0),1.42,.16,.32,.03); gold(s); s.box((0,2.53,.03),1.42,.03,.3,.012); s.box((0,2.86,.03),1.46,.035,.33,.012); s.mat(STONE,0x9c3038,.12,.3); s.group(0); s.gab((0,2.88,.0),1.2,.42,.22,.02); gold(s); s.prs((0,3.06,.24),circle(.13,16),.03,.01)
    s.mat(STONE,0xf2ead6,.08,.4); [ (s.group(.01),s.tub([(0,1.72,-.36,.03),(.36*sin(a),1.72+.36*cos(a),-.4,.06),(.66*sin(a),1.72+.66*cos(a),-.3,.085)],3)) for a in [-1.4+.4*i for i in range(8)]]; gold(s); s.group(.04); s.ell((0,1.25,-.24),.26,.28,.2); s.ell((0,1.14,-.04),.16,.12,.14); [s.tub([(.18*sin(a),1.27+.2*cos(a),-.28,.07),(.36*sin(a),1.27+.38*cos(a),-.34,.07),(.46*sin(a),1.24+.46*cos(a),-.3,.015)],3) for a in [k*2*pi/11 for k in range(11)]]; s.mat(GLOW,0xffd46a,.05,.1,.9); s.group(0); [s.sph((x,1.33,-.06),.036) for x in (-.1,.1)]; s.mat(*GO); s.group(.02); s.lat((0,.0,.12),[(.3,0),(.2,.06),(.16,.24),(.44,.4),(.62,.5),(.58,.54),(.4,.46)]).scale(1,1,.75); s.mat(GLOW,0xffd98a,.05,.1,.75); s.group(0); s.cyl((0,.44,.12),(0,.49,.12),.5,.52,.01).scale(1,1,.72); s.tub([(0,1.06,.08,.03),(0,.9,.18,.035),(0,.5,.2,.045)],3)
@mod(6,1700,270)
def z6_p(s): s.mat(STONE,0xdcd0b6,.1,.4); s.group(0); s.box((0,.14,0),.46,.2,.46,.03); gold(s); s.lat((0,.32,0),[(.36,0),(.38,.05),(.3,.1),(.32,.16),(.27,.2)]); s.mat(STONE,0x2f6670,.18,.3); s.group(0); s.lat((0,.5,0),[(.26,0),(.27,.9),(.235,2.05)]).folds(14,.05); gold(s); s.lat((0,2.52,0),[(.24,0),(.28,.03),(.25,.08),(.33,.26),(.42,.34),(.42,.42),(.3,.44)]); [s.tub([(.27*sin(a),2.6,.27*cos(a),.05),(.36*sin(a),2.78,.36*cos(a),.055),(.44*sin(a),2.76,.44*cos(a),.02)],3) for a in [k*pi/4 for k in range(8)]]; s.mat(STONE,0xeae0ca,.1,.4); s.group(0); s.box((0,3.06,0),.5,.12,.48,.03)
@mod(6,1300,220,back=False)
def z6_o(s): s.mat(STONE,0xeae0ca,.1,.4); s.group(0); s.box((0,-.1,.0),1.08,.18,.2,.03); s.box((0,.56,.0),1.08,.055,.17,.02); gold(s); s.box((0,.49,.0),1.08,.02,.16,.008); s.mat(STONE,0xf2ead6,.08,.4); [ (s.group(0),s.lat((-.8+.32*i,.06,0),[(.07,0),(.075,.04),(.04,.08),(.09,.2),(.04,.34),(.07,.38),(.07,.42)])) for i in range(6)]; [ (s.mat(STONE,0x2f6670,.16,.3),s.group(0),s.box((x,.28,.0),.12,.36,.19,.02)) for x in (-1.06,1.06)]
# ── 7 the Abyss: basalt, green glass, stars ──
BA=(0x4a4f5c,0x40444f,0x585d6b,0x363944); GL_=0x9ade5a
def columns(s,L,cols=BA):
    R=s.R
    for x,z,r,h in L: s.mat(STONE,pick(R,cols),.13,.9); s.group(0); s.prs((x,h/2-.1,z),[(r*sin(k*pi/3),r*cos(k*pi/3)) for k in range(6)],h/2+.1,.03).turn(FL_@rot(0,0,R.uniform(-8,8))).rot(R.uniform(-1.5,1.5),R.uniform(-1.5,1.5),0)
FL_=rot(-90,0,0)
def hexfield(s,x0,x1,z0,z1,h,r=.21,j=.35):
    R=s.R; L=[]; dz=r*1.5; dx=r*1.74; n=int((z1-z0)/dz)+1
    for a in range(n):
        for b in range(int((x1-x0)/dx)+1): x=x0+(b+.5*(a%2))*dx; z=z1-a*dz; L.append((x,z,r*.985,max(.15,h(x,a/max(1,n-1))+R.uniform(-j,j))))
    return L
@mod(7,1500,260)
def z7_a(s): columns(s,hexfield(s,-1.15,1.15,-.55,.2,lambda x,u: 1.1+1.9*u**.8+.3*sin(x*3),j=.4)); s.mat(GLOW,GL_,.1,.1,.6); s.group(0); s.box((0,.5,-.3),1.1,.55,.3,.02)
@mod(7,1700,260)
def z7_b(s): columns(s,hexfield(s,-1.15,1.15,-.55,.15,lambda x,u: 1.5+1.5*u-.9*math.exp(-((x+.2)/.45)**2),j=.35)); R=s.R; crystals(s,GL_,[((-.2+x,y,z),(x*1.6,1,.3+z),r,h) for x,y,z,r,h in ((0,.5,.1,.15,1.),(.22,.45,.16,.1,.66),(-.24,.45,.14,.11,.72),(.1,.3,.3,.08,.46),(-.12,.3,.32,.07,.4),(.38,.2,.24,.07,.36))],GEM,.12)
@mod(7,1300)
def z7_c(s): rocks(s,(0x50505e,0x43434f,0x5e5e6e),[(-.3,.8,-.15,.82,.95,1.15,.8),(.5,.5,.0,.6,1,1,.9),(.15,1.9,-.3,.64,1,1,.8),(-.8,.2,.3,.3),(.1,.1,.45,.24)],soft=.05,bump=1.3); s.mat(GLOW,GL_,.1,.1,.85); s.group(.0); [s.tub(P,4) for P in ([(-.7,1.3,.36,.016),(-.35,1.1,.56,.03),(-.2,.7,.6,.03),(.0,.45,.6,.014)],[(-.35,1.1,.56,.022),(.0,1.3,.4,.022),(.2,1.6,.3,.01)],[(.3,.6,.55,.012),(.55,.7,.56,.024),(.8,.5,.5,.012)])]; crystals(s,GL_,[((.3,2.4,-.2),(.2,1,.1),.09,.4),((.12,2.35,-.12),(-.3,1,.3),.06,.26)],GEM,.12)
@mod(7,1900,280)
def z7_n(s): # gate nobody built
    columns(s,hexfield(s,-1.45,-.95,-.5,.2,lambda x,u: 1.6+1.5*u,j=.3)+hexfield(s,1.0,1.45,-.5,.2,lambda x,u: 1.5+1.5*u,j=.3)); s.mat(STONE,0x15161c,.1,.4); s.group(0); s.box((0,1.4,-.6),1.2,1.5,.12,.02); s.mat(STONE,0x6a7082,.12,.7); [ (s.group(0),s.box((x*.72,1.15,.0),.2,1.25,.24,.04).rot(0,0,x*3)) for x in (-1,1)]; s.group(0); s.box((0,2.52,.0),1.05,.22,.27,.05); s.mat(GLOW,0xb4ff7a,.05,0,.95); [ (s.prs((x*.735+.0,y,.24),P,.03,.004).sub()) for x in (-1,1) for y,P in ()]; s.group(0); [ (s.prs((x*.73,y,.235),shift(P,s=.24),.014,.004)) for x in (-1,1) for y,P in ((.6,star(4,.5,.14)),(1.1,[(-.08,.5),(.08,.5),(.08,-.5),(-.08,-.5)]),(1.6,star(6,.5,.18)),(2.05,moon(.45,.7,.3)))]; s.prs((0,2.52,.27),star(8,.17,.07),.014,.004); [s.prs((x,2.52,.27),star(4,.1,.03),.014,.004) for x in (-.6,-.32,.32,.6)]; s.mat(GLOW,0x6fd0ff,.3,.2,.55); s.group(0); s.box((0,1.2,-.46),.55,1.12,.02,.01); s.mat(GLOW,0xffffff,0,0,1.); s.group(0); [s.sph((x,y,-.43),r) for x,y,r in ((-.3,1.9,.024),(.2,1.6,.018),(-.1,1.2,.03),(.35,2.1,.016),(.3,.9,.022),(-.35,.7,.018),(.05,.5,.016),(-.2,1.55,.014))]
@mod(7,1100,250)
def z7_p(s): s.mat(STONE,0x505664,.12,.8); s.group(0); s.box((0,.1,0),.42,.18,.4,.04); s.group(0); s.cyl((0,.2,0),(0,2.9,0),.34,.2,.03).scale(1,1,.9); s.group(0); s.cry((0,2.8,0),.24,.1,.5,4).rot(0,45,0); s.mat(GLOW,0xb4ff7a,.05,0,.95); s.group(0); [s.prs((0,y,.305-.045*(y-.2)),shift(P,s=.2),.014,.004) for y,P in ((.7,star(6,.5,.18)),(1.15,moon(.45,.7,.3)),(1.6,star(4,.5,.14)),(2.05,star(8,.5,.2)))]
@mod(7,800,200,back=False)
def z7_o(s): columns(s,hexfield(s,-1.05,1.05,-.12,.2,lambda x,u: .3+.12*sin(x*4),r=.2,j=.16)); crystals(s,GL_,[((.5,.2,.0),(.2,1,.2),.06,.3),((.4,.18,.08),(-.4,1,.3),.04,.18)],GEM,.12)
