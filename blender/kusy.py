# Pieces he gathers, throws and builds himself from. Light greys: the colour of the material comes from the game.
from soch import *
from stavby import pick
import random
MODELY={}
def mod(tris=260,N=110,px=200,**k):
    def w(f):
        def g():
            s=Soch(f.__name__,N,tris); s.px=px; s.skup='spol'; s.R=random.Random(f.__name__)
            for a,b in k.items(): setattr(s,a,b)
            f(s); return s
        MODELY[f.__name__]=g; return f
    return w
ST=(STONE,0xd6d2cb,.12,.9)
@mod()
def kus0(s): s.mat(*ST); s.group(0); s.rok((0,0,0),.52,15,.07,.31).scale(1.05,.86,.92)
@mod()
def kus1(s): s.mat(*ST); s.group(0); s.rok((0,-.04,0),.5,13,.05,.62).scale(.95,1.1,.86); s.rok((.24,.2,.08),.24,12,.05,.11)
@mod()
def kus2(s): s.mat(*ST); s.group(0); s.rok((0,0,0),.52,14,.07,.84).scale(1.08,.78,1.)
@mod()
def kus3(s): s.mat(*ST); s.group(0); s.rok((0,-.05,0),.46,13,.05,.47).scale(.82,1.2,.9); s.rok((-.12,.3,.1),.22,12,.05,.73)
@mod()
def plat(s): s.mat(*ST); s.group(0); s.prs((0,0,0),[(-.52,-.3),(-.3,-.5),(.24,-.46),(.54,-.16),(.46,.3),(.1,.5),(-.4,.36)],.14,.04).turn(rot(-90,0,0)); s.mat(STONE,0xb5b0a8,.1,.9); s.group(0); s.prs((.06,.16,.02),[(-.3,-.2),(.1,-.28),(.34,-.02),(.16,.26),(-.22,.2)],.06,.03).turn(rot(-94,0,3))
@mod()
def cihla(s): s.mat(BRICK,0xd6d2cb,.12,.9); s.group(0); s.box((0,0,0),.48,.23,.29,.04)
@mod()
def hrouda(s): s.mat(CLAY,0xd6d2cb,.14,1.); s.group(.12); s.ell((0,0,0),.36,.34,.35); s.sph((.2,.16,.1),.24); s.sph((-.18,-.12,.16),.24); s.sph((.06,-.2,-.18),.24)
@mod(300,120)
def nuget(s): s.mat(METAL,0xcfd2d6,.12,1.6); s.group(.05); s.rok((0,0,0),.34,13,.08,.27); s.rok((.2,.12,.08),.22,12,.08,.61); s.rok((-.2,-.06,.12),.23,12,.08,.93); s.rok((.02,-.14,-.2),.22,12,.08,.4)
@mod(220)
def slitek(s): s.mat(METAL,0xcfd2d6,.08,.7); s.group(.0); s.prs((0,0,0),[(-.27,-.2),(.27,-.2),(.2,.2),(-.2,.2)],.48,.03).rot(0,90,0); s.mat(METAL,0x8a8e96,.05,.3); s.group(0); s.box((0,.2,0),.26,.018,.1,.006); s.mat(METAL,0xf2f4f6,.05,.2); s.group(0); s.prs((0,.215,0),star(4,.09,.035),.014,.004).turn(rot(-90,0,0))
@mod(320,120)
def krystal(s): s.mat(CRYSTAL,0xf2f2f8,.08,.3); s.group(0); [s.cry(p,r,h,r*1.7).turn(along(d)) for p,d,r,h in (((0,-.34,0),(.05,1,.05),.17,.56),((.1,-.3,.05),(.6,1,.25),.11,.4),((-.1,-.3,.02),(-.55,1,.1),.12,.42),((0,-.3,-.1),(.0,1,-.7),.1,.34),((.02,-.3,.12),(.05,1,.75),.09,.32))]
@mod(300,120)
def drahokam(s): s.mat(GEM,0xf6f6fb,.06,.15); s.group(0); s.rok((0,.03,0),.46,18,.02,.52).chisel(0)
@mod(420,150)
def ozub(s): s.mat(METAL,0xcfd2d6,.1,.9); s.group(0); s.ring((0,0,0),[(.24,-.08),(.4,-.08),(.4,.08),(.24,.08)]); [ (s.group(0),s.box((.43*sin(a),0,.43*cos(a)),.06,.075,.08,.015).rot(0,math.degrees(a),0)) for a in [k*pi/5 for k in range(10)]]; s.mat(METAL,0x8a8e96,.08,.7); [ (s.group(0),s.box((.0,0,0),.04,.05,.27,.012).rot(0,a,0)) for a in (0,60,120)]; s.group(0); s.cyl((0,-.09,0),(0,.09,0),.09,.09,.015)
@mod(300,120)
def kost(s): s.mat(BONE,0xe6e0d2,.1,.6); s.group(.03); s.cap((-.36,0,0),(.36,0,0),.075,.075); [s.sph((x*.42,y,0),.105) for x in (-1,1) for y in (-.085,.085)]
@mod(420,140,220)
def srdce(s): # burning heart: a cut stone with fire inside
    s.mat(GLOW,0xffffff,.05,0,1.); s.group(0); s.rok((0,0,0),.4,16,.03,.37).chisel(0).scale(.92,1.2,.92)
@mod(900,190,240)
def srdce_ram(s): G=(METAL,0xe0b050,.08,.7); s.mat(*G); [ (s.group(0),s.tor((0,0,0),.43,.032).rot(90,a,0)) for a in (0,90)]; s.group(0); s.tor((0,0,0),.43,.036); s.mat(METAL,0xffe2a0,.05,.3); s.group(0); [s.sph((.43*sin(a),0,.43*cos(a)),.06) for a in (0,pi/2,pi,-pi/2)]; s.sph((0,-.46,0),.07); s.group(.0); s.prs((0,.56,0),spline([(-.16,-.08),(-.19,.06),(-.08,.02),(0,.14),(.08,.02),(.19,.06),(.16,-.08)],2),.03,.01)
@mod(700,190,260)
def sem(s): # the slip of clay with the word that wakes him
    s.mat(CLAY,0xe2c9a0,.1,.7); s.group(0); s.box((0,0,0),.4,.085,.09,.02); s.mat(METAL,0xe0b050,.08,.6); [ (s.group(.004),s.lat((0,0,0),[(.03,-.1),(.115,-.09),(.125,-.02),(.06,.03),(.03,.09)]).rot(0,0,90*m).rot(0,0,0)) if False else (s.group(0),s.box((m*.42,0,0),.045,.11,.115,.02),s.sph((m*.485,0,0),.034)) for m in (-1,1)]; s.mat(GLOW,0xff9a4a,.05,0,1.); s.group(0)
    for i,P in enumerate(([((-.4,-.5),(-.4,.5)),((-.4,.5),(.4,.5)),((.4,.5),(.4,-.5))],[((-.4,.5),(.3,.5)),((.3,.5),(.3,-.5)),((-.35,-.5),(-.35,.1))],[((-.4,.5),(.4,.5)),((0,.5),(0,-.5)),((-.35,-.1),(.35,-.1))],[((-.4,-.5),(0,.5)),((0,.5),(.4,-.5))],[((-.35,.5),(-.35,-.5)),((-.35,0),(.35,.5)),((-.35,0),(.35,-.5))])):
        x=-.27+i*.135; k=.09
        for a,b in P: c=((a[0]+b[0])/2*k+x,(a[1]+b[1])/2*k*1.1,.09); s.box(c,math.hypot(b[0]-a[0],b[1]-a[1])*k/2+.008,.009,.012,.003).rot(0,0,math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))); s.box((c[0],c[1],-.09),math.hypot(b[0]-a[0],b[1]-a[1])*k/2+.008,.009,.012,.003).rot(0,0,math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])))
@mod(300,130,170)
def miska(s): s.mat(CLAY,0xb87a4c,.12,.7); s.group(.004); s.lat((0,-.36,0),[(.2,0),(.22,.03),(.18,.06),(.42,.2),(.54,.38),(.5,.4),(.36,.26)]); s.mat(METAL,0xe0b050,.06,.5); s.group(0); s.tor((0,.02,0),.52,.026); s.mat(GLOW,0xffb060,.1,.1,.7); s.group(0); s.cyl((0,-.1,0),(0,-.06,0),.4,.42,.01)
