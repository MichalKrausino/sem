# Things that stand in halls, small things along the walls, tiny things on the floor, floor medallions, grates and rails.
from soch import *
from podlahy import lebka, soften, rect, bone
from stavby import pick, rocks, beam, bolts, tuft, shroom, candle, bones_, crystals, flow, slates, blocks, ivy, grasscap, snow, PI_, BRI, LI, LB, BO, GR, WO, TI, PL, RU, SL, TB, BA, GL_, GO, GB, columns, hexfield, FL_, gold
import random
MODELY={}
def mod(sk,tris=600,N=150,px=120,**k):
    def w(f):
        def g():
            s=Soch(f.__name__,N,tris); s.px=px; s.skup=sk if isinstance(sk,str) else 'kraj%d'%sk; s.under=True; s.R=random.Random(f.__name__); s.ground=0.
            for a,b in k.items(): setattr(s,a,b)
            f(s); return s
        MODELY[f.__name__]=g; return f
    return w
def staves(s,c,h,r0,r1,cols,n=14,y=0.,ax=None):
    """Barrel standing at c: bulging staves, hoops, lid."""
    x,y0,z=c; s.mat(WOOD,cols[0],.16,1.1); s.group(0); p=s.lat((x,y0,z),[(r0,0),(r0*1.12,h*.18),(r1,h*.5),(r0*1.12,h*.82),(r0,h)],.012); p.seg(n,.012); s.mat(WOOD,0x4a3322,.1,1.); s.group(0); s.cyl((x,y0+h-.02,z),(x,y0+h+.004,z),r0*.86,r0*.86,.004).sub(); s.mat(WOOD,cols[-1],.14,1.1); s.group(0); s.cyl((x,y0+h-.07,z),(x,y0+h-.03,z),r0*.88,r0*.88,.006)
    s.mat(METAL,0x8390a6,.08,.6); [ (s.group(0),s.lat((x,y0+h*u,z),[(q,-.028),(q+.016,-.026),(q+.016,.026),(q,.028)])) for u,q in ((.13,r0*1.085),(.33,r1*.975),(.67,r1*.975),(.87,r0*1.085))]
OAK=(0x9a6c3e,0x86592f,0xb08050)
@mod('spol',750,180)
def sud(s): staves(s,(0,0,0),.94,.3,.385,OAK)
def crate(s,c,h,cols=PL,yaw=0,lid=True):
    x,y,z=c; M=rot(0,yaw,0); P=lambda a,b,d: np.array([x,y+h,z])+M@np.array([a,b,d]); R=s.R
    for i in range(4): q=-h+h/4+i*h/2; [ (s.mat(WOOD,pick(R,cols),.14,1.1),s.group(0),s.box(P(q,0,e*(h-.03)),h/4-.008,h-.02,.028,.008).turn(M).axis((0,1,0))) for e in (-1,1)]; [ (s.mat(WOOD,pick(R,cols),.14,1.1),s.group(0),s.box(P(e*(h-.03),0,q),.028,h-.02,h/4-.008,.008).turn(M).axis((0,1,0))) for e in (-1,1)]; s.mat(WOOD,pick(R,cols),.14,1.1); s.group(0); s.box(P(q,h-.03,0),h/4-.008,.03,h-.02,.008).turn(M).axis((0,0,1))
    s.mat(WOOD,0x6a4a2e,.12,1.1); [ (s.group(0),s.box(P(a*(h-.02),0,b*(h-.02)),.055,h+.015,.055,.012).turn(M)) for a in (-1,1) for b in (-1,1)]; [ (s.group(0),s.box(P(0,e*(h-.03),b*h),h,.05,.03,.01).turn(M).axis((1,0,0)),s.group(0),s.box(P(b*h,e*(h-.03),0),.03,.05,h,.01).turn(M).axis((0,0,1))) for e in (-1,1) for b in (-1,1)]; [ (s.group(0),s.box(P(0,0,b*(h+.008)),.045,h*1.28,.022,.008).turn(M@rot(0,0,45*b))) for b in (-1,1)]
    s.mat(METAL,0xa3aec0,.05,.3); s.group(0); [s.sph(P(a*(h-.02),e*(h-.05),b*(h+.03)),.018) for a in (-1,1) for e in (-1,1) for b in (-1,1)]
@mod('spol',800,180)
def bedna(s): crate(s,(0,0,0),.4)
@mod('spol',650,160)
def sut(s): rocks(s,(0xa3937c,0x8a7d6e,0xb8a68c),[(0,.08,0,.34,1.1,.8,1),(-.36,.03,.1,.24),(.34,.02,-.12,.26),(.12,.02,.36,.2),(-.2,.02,-.32,.2),(.06,.32,-.04,.2)]); s.mat(BRICK,0xa6583c,.12,.8); s.group(0); s.box((-.3,.2,.32),.12,.05,.07,.015).rot(12,30,18); s.box((.36,.2,.22),.12,.05,.07,.015).rot(-14,-40,10)
@mod('spol',1100,240)
def sloup(s): R=s.R; s.mat(STONE,0xa08a6c,.12,.8); s.group(0); s.box((0,.12,0),.5,.16,.5,.05); s.group(0); s.lat((0,.26,0),[(.42,0),(.44,.06),(.36,.14),(.34,.18)]); [ (s.mat(STONE,pick(R,PI_),.12,.8),s.group(0),s.cyl((0,.44+.56*i,0),(0,.985+.56*i,0),.31-.006*i,.305-.006*i,.025).rot(R.uniform(-.8,.8),0,R.uniform(-.8,.8))) for i in range(4)]; s.mat(STONE,0xcbb28c,.1,.7); s.group(0); s.lat((0,2.66,0),[(.28,0),(.33,.04),(.3,.1),(.4,.24),(.46,.3)]); s.group(0); s.box((0,3.02,0),.49,.09,.49,.03); ivy(s,[(.05,2.5,1.2)],12,z=.3); s.mat(METAL,0x5a6478,.08,.6); s.group(0); s.tor((0,1.5,0),.318,.026)
@mod('spol',1300,230)
def socha(s): # a stone knight who has been praying for four hundred years
    S=(STONE,0xa9adb4,.12,.7); s.mat(STONE,0x8a8578,.12,.8); s.group(0); s.box((0,.14,0),.4,.16,.34,.04); s.group(0); s.box((0,.34,0),.34,.05,.28,.02); s.mat(*S); s.group(.03); s.lat((0,.38,0),[(.24,0),(.25,.3),(.2,.72)]).folds(9,.09); s.ell((0,1.28,0),.23,.28,.16); s.group(.02); s.both(); s.ell((.24,1.44,0),.12,.11,.12); s.cap((.27,1.4,.0),(.26,1.12,.12),.07,.06); s.cap((.26,1.12,.12),(.04,1.2,.24),.06,.05); s.both(False); s.group(.02); s.ell((0,1.7,.01),.13,.16,.14); s.lat((0,1.74,.0),[(.14,-.02),(.16,0),(.12,.12),(.03,.2)]); s.group(.0); s.prs((0,1.72,.13),[(-.1,.03),(.1,.03),(.08,-.02),(.02,-.01),(0,-.12),(-.02,-.01),(-.08,-.02)],.02,.008); s.mat(STONE,0x8e929c,.1,.6); s.group(0); s.box((0,.92,.27),.03,.42,.018,.008); s.box((0,1.24,.27),.14,.028,.026,.01); s.sph((0,1.4,.27),.04); s.mat(LEAF,0x6a8f3c,.2,.6); s.group(.02); s.ell((.2,1.55,-.03),.1,.05,.09); s.ell((-.14,.42,.2),.12,.06,.1)
@mod('spol',900,190)
def alembik(s): s.mat(STONE,0x8a7a6a,.1,.8); s.group(0); s.lat((0,0,0),[(.21,0),(.22,.04),(.18,.1),(.19,.34),(.16,.36)]); s.mat(GLOW,0xff8a3a,.05,.1,.9); s.group(0); s.prs((0,.18,.17),[(-.06,-.07),(.06,-.07),(.05,.04),(0,.08),(-.05,.04)],.03,.004); s.mat(METAL,0xcb7a44,.08,.6); s.group(.01); s.lat((0,.36,0),[(.1,0),(.2,.1),(.21,.2),(.14,.32),(.07,.38),(.075,.44)]); s.mat(METAL,0xeab07a,.05,.4); s.group(0); s.tor((0,.5,0),.205,.016); s.mat(METAL,0xcb7a44,.08,.6); s.group(.01); s.lat((0,.8,0),[(.07,0),(.13,.05),(.12,.16),(.04,.24)]); s.tub([(.02,.98,0,.045),(.22,1.02,0,.034),(.33,.84,0,.028),(.36,.6,0,.022)],4); s.mat(CRYSTAL,0x8affc0,.05,.1,.5); s.group(.01); s.lat((.36,.3,0),[(.07,0),(.1,.05),(.09,.14),(.03,.2),(.035,.28)]); s.mat(WOOD,0x7a5a3a,.1,1.); s.group(0); s.cyl((.36,.0,0),(.36,.3,0),.08,.07,.012)
@mod('spol',900,200)
def zvon(s): B=(METAL,0xb98a4a,.12,1.); s.mat(*B); s.group(.01); s.lat((0,0,0),[(.44,0),(.56,.02),(.55,.09),(.44,.24),(.36,.5),(.32,.72),(.2,.86),(.06,.9)]); s.mat(METAL,0xe0b874,.06,.5); s.group(0); [s.tor((0,y,0),r,.016) for y,r in ((.14,.5),(.2,.465),(.66,.335))]; s.mat(*B); s.group(.01); [s.tor((0,.96,0),.09,.034).rot(90,a,0) for a in (0,90)]; s.mat(METAL,0x5a4a34,.1,.8); s.group(0); s.prs((.0,.42,.38),[(-.03,.2),(.05,.06),(-.02,-.04),(.06,-.22),(.02,-.24),(-.07,-.04),(.0,.05),(-.06,.2)],.05,.004).rot(-12,10,0)
@mod('spol',1300,250)
def kolovelke(s): # fallen wheel of the great clock
    s.mat(METAL,0xb8863e,.14,1.); s.group(.0); s.ring((0,0,0),[(1.0,-.075),(1.2,-.075),(1.2,.075),(1.0,.075)]); [ (s.group(0),s.box((1.25*sin(a),0,1.25*cos(a)),.085,.07,.1,.02).rot(0,math.degrees(a),0)) for a in [k*pi/10 for k in range(20)]]; s.mat(METAL,0x96692c,.12,1.); [ (s.group(0),s.box((.6*sin(a),0,.6*cos(a)),.06,.05,.46,.02).rot(0,math.degrees(a),0)) for a in [k*pi/3 for k in range(6)]]; s.mat(METAL,0xe6bc6a,.08,.7); s.group(0); s.lat((0,-.09,0),[(.24,0),(.26,.04),(.2,.16),(.1,.2)]); s.group(0); s.tor((0,.06,0),1.1,.022); s.mat(METAL,0xf4dc9a,.05,.3); s.group(0); [s.sph((1.1*sin(a),.08,1.1*cos(a)),.034) for a in [k*pi/6 for k in range(12)]]
@mod('spol',650,170)
def svice(s): s.mat(CLAY,0xe8d8b0,.06,.5); s.group(.03); s.ell((0,.01,0),.26,.04,.24); [candle(s,x,.02,z,h,r) for x,z,h,r in ((0,.02,.5,.062),(-.14,.05,.33,.055),(.13,-.04,.37,.052),(.04,.16,.2,.045),(-.06,-.14,.24,.045))]
@mod('spol',650,170,under=False)
def pochoden(s): s.mat(METAL,0x5a6478,.1,.8); s.group(0); s.prs((0,.02,-.26),[(-.07,.2),(.07,.2),(.09,0),(.04,-.18),(-.04,-.18),(-.09,0)],.03,.012); s.group(.01); s.tub([(0,-.02,-.25,.03),(0,-.06,-.1,.03),(0,.02,.0,.03)],4); s.group(0); s.tor((0,.1,0),.075,.018); s.tor((0,.26,0),.1,.018); [s.cap((.075*sin(a),.08,.075*cos(a)),(.13*sin(a),.36,.13*cos(a)),.014,.012) for a in [k*pi/3 for k in range(6)]]; s.mat(WOOD,0x6a4a2e,.12,1.2); s.group(0); s.cap((0,-.02,0),(0,.3,0),.05,.07); s.mat(CLOTH,0x3a2a22,.1,1.); s.group(.02); s.ell((0,.34,0),.1,.09,.1); s.mat(GLOW,0xff9a3a,.1,.2,1.); s.group(.02); s.ell((0,.42,0),.075,.06,.075)
@mod('spol',520,180)
def stojan(s): # post for a torch where no wall is
    beam(s,(0,0,-.24),(0,1.62,-.26),.06,0x6a4a2e); [beam(s,(x*.24,.0,-.24+z*.2),(0,.5,-.25),.032,0x7a5a3a) for x,z in ((-1,0),(1,0),(0,-1))]; s.mat(METAL,0x5a6478,.08,.6); [ (s.group(0),s.tor((0,y,-.255),.08,.018)) for y in (.55,1.3)]; rocks(s,(0x9a8c74,0x7a7066),[(-.14,.0,-.1,.13),(.15,.0,-.16,.14),(.02,.0,-.4,.13)])
@mod('spol',900,190)
def lucerna(s): beam(s,(0,0,0),(.02,1.3,0),.045,0x7a5a3a); beam(s,(-.02,1.27,0),(.26,1.33,0),.03,0x6a4a2e); beam(s,(.02,1.05,0),(.17,1.28,0),.022,0x6a4a2e); s.mat(METAL,0x8390a6,.06,.5); s.group(0); s.tor((.2,1.26,0),.022,.008).rot(90,0,0); s.cyl((.2,.86,0),(.2,.9,0),.085,.085,.01); s.lat((.2,1.12,0),[(.09,0),(.095,.02),(.05,.08),(.015,.11)]); [s.cap((.2+.075*sin(a),.89,.075*cos(a)),(.2+.075*sin(a),1.13,.075*cos(a)),.009,.009) for a in [k*pi/2+pi/4 for k in range(4)]]; s.mat(GLOW,0xffb84e,.05,.1,1.); s.group(0); s.cyl((.2,.9,0),(.2,1.12,0),.058,.056,.02); rocks(s,(0x8a8a92,0x767882),[(-.06,.02,.08,.12),(.1,.02,-.06,.12),(-.08,.01,-.09,.1)])
@mod('spol',1700,220)
def zila(s): rocks(s,(0x6f6a72,0x5c5862,0x827c84,0x67626c),[(0,.35,0,.56,1.05,1.05,1.),(-.5,.12,.2,.38),(.5,.14,-.2,.4),(.24,.1,.46,.34),(-.26,.12,-.44,.34),(.12,.66,-.1,.3)],soft=.05,bump=1.2)
def chest(s,lid):
    W=(WOOD,0x8a4f2a,.12,1.); I=(METAL,0xe0a83e,.08,.7)
    if not lid: s.mat(*W); s.group(0); s.box((0,.22,0),.44,.22,.27,.02); s.mat(WOOD,0x2a1810,.05,.5); s.group(0); s.box((0,.42,0),.38,.06,.21,.01).sub(); s.mat(GLOW,0xffd45a,.1,.3,.8); s.group(.02); s.ell((0,.36,0),.36,.09,.2); [s.cyl((x,.43,z),(x,.445,z),.05,.05,.006).rot(18*x*9,0,14) for x,z in ((-.2,.05),(.1,-.08),(.22,.08),(-.05,.1))]; s.mat(*I); [ (s.group(0),s.box((x,.22,0),.045,.235,.285,.014)) for x in (-.36,0,.36)]; s.group(0); [s.box((0,.42,z),.455,.03,.03,.01) for z in (-.255,.255)]; [s.box((x,.42,0),.03,.03,.283,.01) for x in (-.425,.425)]; s.box((0,.02,.0),.455,.03,.283,.012); s.group(0); s.prs((0,.34,.285),[(-.07,.09),(.07,.09),(.08,-.02),(0,-.1),(-.08,-.02)],.02,.008); s.mat(METAL,0x3a2a20); s.group(0); s.cyl((0,.33,.3),(0,.33,.315),.018,.018,.003)
    else: s.mat(*W); s.group(0); s.cyl((-.44,0,.27),(.44,0,.27),.27,.27,.02).cut((0,0,1),0) if False else s.cyl((-.44,0,.27),(.44,0,.27),.27,.27,.02).inter if False else s.prs((0,0,.27),[(-.27,0)]+[(-.27*cos(a),.26*sin(a)) for a in np.linspace(0.05,pi-.05,14)]+[(.27,0)],.44,.02).rot(0,90,0); s.mat(*I); [ (s.group(0),s.prs((x,0,.27),[(-.285,-.02)]+[(-.285*cos(a),.275*sin(a)) for a in np.linspace(0.05,pi-.05,14)]+[(.285,-.02)],.045,.014).rot(0,90,0)) for x in (-.36,0,.36)]; s.group(0); s.box((0,.0,.55),.455,.03,.014,.008); s.box((0,.0,-.01),.455,.03,.014,.008)
@mod('spol',700,170,under=False)
def truhla(s): chest(s,0)
@mod('spol',500,150,under=False)
def truhla_viko(s): chest(s,1)
# ── 1 Kutná Hora
@mod(1,800,170)
def kosti(s): R=s.R; [bones_(s,x,y,z,l,a,.03,tilt=t) for x,y,z,l,a,t in ((-.05,.04,.15,.22,.4,0),(.1,.05,-.1,.24,-.6,0),(.02,.1,.0,.2,1.5,.1),(-.12,.05,-.2,.16,2.4,0),(.18,.05,.2,.15,.9,0))]; lebka(s,.05,.17,.08,.13,-24,up=False); lebka(s,-.1,.1,.26,.11,30,up=False); s.mat(BONE,0xd4c6a4,.1,.4); s.group(.004); [s.tub([(-.05+.05*i,.02,-.3,.012),(-.12+.05*i,.14,-.22,.014),(-.02+.05*i,.18,-.1,.012)],3) for i in range(4)]
@mod(1,900,190)
def rakev(s): O=[(-.2,-.72),(.2,-.72),(.38,.3),(.26,.78),(-.26,.78),(-.38,.3)]; s.mat(WOOD,0x5f4a56,.14,1.1); s.group(0); s.prs((0,.18,0),[(x,-z) for x,z in O],.18,.02).turn(FL_).axis((0,0,1)); s.mat(WOOD,0x74586a,.14,1.1); s.group(0); s.prs((.04,.42,.02),[(x*1.06,-z*1.04) for x,z in O],.05,.02).turn(rot(0,5,2)@FL_).axis((0,0,1)); s.mat(METAL,0xc4cfe0,.06,.5); s.group(0); s.box((.05,.485,.12),.035,.02,.42,.008).rot(0,5,0); s.box((.06,.485,.3),.17,.02,.035,.008).rot(0,5,0); [s.sph((x,.2,z),.026) for x,z in ((-.31,-.2),(-.37,.24),(.31,-.2),(.37,.24))]; candle(s,-.18,.47,-.5,.12,.035); s.mat(EARTH,0x4a4656,.15,1.); s.group(.04); s.ell((-.36,.0,.0),.2,.06,.5); s.ell((.38,.0,.1),.18,.06,.5)
@mod(1,1500,240)
def sloup_kosti(s): s.mat(STONE,0x8389a4,.12,.7); s.group(0); s.box((0,.12,0),.44,.15,.44,.05); s.mat(BONE,0x5c5058,.1,.4); s.group(0); s.cyl((0,.2,0),(0,2.6,0),.25,.24,.03); [ (lebka(s,.29*sin(a),.42+.4*j,.29*cos(a),.15,math.degrees(a),pick(s.R,(0xe6dabc,0xd4c6a4,0xc8ba98)),False)) for j in range(6) for a in [(k+(j%2)*.5)*2*pi/6 for k in range(6)]]; s.mat(STONE,0xd8d0bc,.1,.6); s.group(0); s.lat((0,2.52,0),[(.28,0),(.36,.04),(.34,.12),(.46,.26),(.47,.32),(.4,.33)])
@mod('spol',800,170,under=True)
def krystal_k(s): rocks(s,(0x646a88,0x52586f),[(0,-.02,0,.26,1.2,.7,1.1),(.2,-.04,.1,.16)]); crystals(s,0xa9d4ff,[((0,.0,0),(.05,1,.05),.105,.68),((.12,.0,.04),(.5,1,.2),.075,.46),((-.12,.0,.02),(-.45,1,.1),.08,.5),((.02,.0,.13),(.1,1,.7),.06,.36),((-.03,.0,-.13),(-.1,1,-.6),.065,.4),((.2,-.02,.12),(.8,.8,.5),.045,.26)],CRYSTAL,.35)
@mod('spol',800,170)
def krystal_j(s): rocks(s,(0x8f303c,0x702a40),[(0,-.02,0,.26,1.2,.7,1.1),(.2,-.04,.1,.16)]); crystals(s,0xcf8dff,[((0,.0,0),(.05,1,.05),.105,.6),((.12,.0,.04),(.5,1,.2),.075,.42),((-.12,.0,.02),(-.45,1,.1),.08,.46),((.02,.0,.13),(.1,1,.7),.06,.34),((-.03,.0,-.13),(-.1,1,-.6),.065,.36),((.2,-.02,.12),(.8,.8,.5),.045,.26)],CRYSTAL,.35)
# ── 2 Krkonoše
@mod(2,900,180)
def balvan_k(s): rocks(s,BO,[(0,.2,0,.5,1.,.95,.88),(.46,.06,.1,.27),(-.3,.02,.26,.2)]); grasscap(s,[(-.02,.6,-.05,.3),(.46,.28,.08,.16)]); tuft(s,-.32,.0,.36,.26); tuft(s,.55,.0,.3,.22); tuft(s,-.05,.66,.05,.22)
@mod(2,1700,230)
def smrk(s):
    R=s.R; s.mat(WOOD,0x6a4a30,.14,1.4); s.group(.04); s.tub([(0,-.05,0,.17),(.01,.4,0,.1),(.0,1.4,0,.06),(0,2.2,0,.02)],3); [s.tub([(.08*sin(a),.12,.08*cos(a),.07),(.26*sin(a),.0,.26*cos(a),.03)],2) for a in (0,1.3,2.6,3.9,5.2)]
    for j,(y,r) in enumerate(((.52,.7),(.92,.58),(1.3,.46),(1.66,.33),(2.0,.2))):
        n=9-j
        for i in range(n): a=(i+.5*(j%2))*2*pi/n+R.uniform(-.1,.1); q=r*R.uniform(.88,1.08); s.mat(LEAF,pick(R,(0x3f7a4a,0x2f6540,0x559258)),.16,.6); s.group(.0); s.tub([(.05*sin(a),y+.34,.05*cos(a),.13-.012*j),(q*.55*sin(a),y+.16,q*.55*cos(a),.12-.012*j),(q*sin(a),y-.04,q*cos(a),.014)],3)
@mod(2,800,180)
def parez(s): s.mat(WOOD,0x7a583a,.16,1.5); s.group(.05); s.cyl((0,-.04,0),(0,.36,0),.34,.27,.03); [s.tub([(.24*sin(a),.14,.24*cos(a),.12),(.46*sin(a),.0,.46*cos(a),.05)],2) for a in (.3,1.6,2.7,4.,5.3)]; s.mat(WOOD,0xd8b27a,.1,.6); s.group(0); s.cyl((0,.34,0),(0,.38,0),.25,.245,.01); s.mat(WOOD,0xa87c4a,.05,.2); s.group(0); [s.ring((0,.381,0),[(r,-.006),(r+.014,-.006),(r+.014,.006),(r,.006)]) for r in (.06,.12,.18)]; grasscap(s,[(.2,.3,.2,.14)]); shroom(s,-.34,.02,.2,.12,.09); shroom(s,-.42,.0,.1,.08,.06)
@mod('spol',700,170)
def houby(s): # glowing mushrooms, light of the forest
    [shroom(s,x,0,z,h,r,c,.7,False) for x,z,h,r,c in ((0,0,.36,.19,0x7fffc0),(.2,.12,.24,.13,0x6ff0d0),(-.18,.1,.2,.12,0x9affa8),(.06,-.2,.18,.1,0x6ff0d0),(-.2,-.12,.12,.08,0x7fffc0))]; s.mat(LEAF,0x4f7a34,.2,.8); s.group(.04); s.ell((0,.0,0),.3,.05,.28)
# ── 3 Cínovec
@mod(3,700,170)
def koule_h(s): s.mat(METAL,0x5f687a,.12,.9); [ (s.group(0),s.sph((x,y,z),.155)) for x,y,z in ((-.16,.15,-.14),(.16,.15,-.14),(0,.15,.14),(0,.4,-.05),(.33,.15,.13))]; s.mat(WOOD,0x7a5a3a,.1,1.); [ (s.group(0),s.box(p,*d,.01)) for p,d in (((0,.03,.3),(.34,.03,.03)),((0,.03,-.31),(.34,.03,.03)))]
@mod(3,1000,210)
def prapor(s): beam(s,(0,0,0),(0,2.4,0),.035,0x7a5a3a); s.mat(METAL,0xe8bc5a,.05,.4); s.group(0); s.lat((0,2.38,0),[(.05,0),(.055,.03),(.02,.06),(.045,.1),(.0,.2)]); s.mat(CLOTH,0xb8302e,.1,1.4); s.group(0); s.prs((.36,1.86,0),spline([(-.33,.42),(-.1,.44),(.12,.38),(.35,.42),(.3,.0),(.36,-.36),(.1,-.24),(-.12,-.4),(-.33,-.32)],3),.016,.008).bend(.35,.1); s.mat(METAL,0xf4cc68,.05,.3); s.group(0); s.prs((.36,1.9,.03),star(8,.17,.075),.012,.003).bend(.35,.1); rocks(s,TI,[(-.06,.02,.1,.15),(.12,.02,-.06,.14),(-.1,.02,-.1,.12)]); snow(s,[(0,.1,0,.2,.16)])
# ── 4 Jedová hora
@mod(4,900,190)
def krapnik(s): s.mat(CLAY,0xa8444c,.16,1.); s.group(.06); s.tub([(0,-.05,0,.34),(.02,.4,.0,.2),(-.02,.9,.01,.11),(.0,1.46,.0,.012)],5); s.tub([(.3,-.05,.1,.2),(.32,.3,.12,.1),(.3,.72,.1,.01)],4); s.tub([(-.24,-.05,.14,.16),(-.26,.2,.16,.08),(-.24,.46,.15,.01)],4); flow(s,[(.02,1.2,.05,.012),(.05,.8,.12,.03),(.02,.4,.2,.035),(.08,.06,.32,.05)]); s.mat(METAL,0xdfe5f4,.04,0); s.group(.02); s.ell((.1,.0,.4),.18,.025,.13)
# ── 5 Březové Hory
@mod(5,900,200)
def vzpera(s): [beam(s,(x*.8,0,0),(x*.7,2.05,0),.11,pick(s.R,TB)) for x in (-1,1)]; beam(s,(-.92,2.18,0),(.92,2.2,0),.13,0x8e6e4e); [beam(s,(x*.72,1.6,0),(x*.34,2.1,0),.06,0x6b503a) for x in (-1,1)]; s.mat(METAL,0x8c96a8,.06,.5); [ (s.group(0),s.box((x*.71,1.98,0),.13,.03,.125,.01)) for x in (-1,1)]; bolts(s,[(x*.71,1.98,z) for x in (-1,1) for z in (-.13,.13)],.024); rocks(s,SL,[(-.82,.02,.12,.14),(.84,.02,-.1,.15)])
@mod('spol',1100,200)
def d_vozik(s): s.mat(METAL,0x76829a,.12,1.); s.group(.0); s.prs((0,.56,0),[(-.24,-.26),(.24,-.26),(.35,.28),(-.35,.28)],.4,.02); s.mat(METAL,0x2a2e3a,.05,.5); s.group(0); s.box((0,.84,0),.3,.1,.36,.01).sub() if False else None; s.mat(METAL,0xa8b4cc,.08,.6); s.group(0); s.box((0,.83,.41),.36,.035,.025,.01); s.box((0,.83,-.41),.36,.035,.025,.01); s.box((.355,.83,0),.025,.035,.42,.01); s.box((-.355,.83,0),.025,.035,.42,.01); [ (s.group(0),s.box((0,.56,z),.32,.28,.02,.008)) for z in (.405,-.405)]; s.mat(METAL,0x4e586c,.1,.8); [ (s.group(0),s.cyl((x*.24,.15,z),(x*.31,.15,z),.15,.15,.012),s.group(0),s.cyl((x*.3,.15,z),(x*.34,.15,z),.06,.05,.01)) for x in (-1,1) for z in (-.24,.24)]; s.group(0); s.box((0,.24,0),.25,.045,.4,.01); bolts(s,[(x,y,z*.43) for x in (-.2,0,.2) for y in (.4,.7) for z in (-1,1)],.02); rocks(s,(0x4c5260,0x5d6675,0x3c404b),[(-.12,.84,.1,.16),(.12,.84,-.12,.17),(.1,.86,.2,.13),(-.14,.84,-.22,.14),(0,.92,0,.14)]); s.mat(METAL,0xd8e4ff,.06,.5); s.group(0); s.rok((.05,.95,.12),.08,12,.05,.4); s.rok((-.16,.93,-.08),.07,12,.05,.7)
# ── 6 Jílové
@mod(6,1000,190)
def vaza(s): s.mat(STONE,0x2f6670,.18,.25); s.group(.004); s.lat((0,0,0),[(.13,0),(.15,.02),(.08,.09),(.1,.14),(.24,.34),(.26,.46),(.18,.6),(.11,.66),(.17,.77),(.15,.79),(.09,.7)]); s.mat(*GO); [ (s.group(0),s.tor((0,y,0),r,.016)) for y,r in ((.1,.092),(.44,.258),(.65,.118),(.77,.166))]; [ (s.group(0),s.tub([(x*.17,.62,0,.018),(x*.31,.62,0,.018),(x*.32,.46,0,.018),(x*.24,.38,0,.016)],4)) for x in (-1,1)]; s.group(0); [s.prs((.255*sin(a),.44,.255*cos(a)),star(6,.055,.025),.016,.003).rot(0,math.degrees(a),0) for a in [k*pi/4 for k in range(8)]]
@mod(6,1400,240)
def sloup_z(s): s.mat(STONE,0xdcd0b6,.1,.4); s.group(0); s.box((0,.12,0),.44,.15,.44,.03); gold(s); s.lat((0,.26,0),[(.36,0),(.38,.05),(.3,.1),(.32,.16),(.27,.2)]); s.mat(STONE,0x9c3038,.16,.3); s.group(0); s.lat((0,.44,0),[(.26,0),(.27,.9),(.235,1.95)]); gold(s); [s.tub([(.27*sin(a+q*.55),.5+q*.36,.27*cos(a+q*.55),.022) for q in range(6)],3) for a in (0,2.09,4.19)]; gold(s); s.lat((0,2.36,0),[(.24,0),(.28,.03),(.25,.08),(.33,.26),(.42,.34),(.42,.4),(.3,.42)]); [s.tub([(.27*sin(a),2.44,.27*cos(a),.045),(.36*sin(a),2.62,.36*cos(a),.05),(.44*sin(a),2.6,.44*cos(a),.02)],3) for a in [k*pi/4 for k in range(8)]]; s.mat(STONE,0xeae0ca,.1,.4); s.group(0); s.box((0,2.86,0),.47,.09,.47,.03)
def coins(s,L,r=.045):
    R=s.R; s.mat(METAL,0xffcf56,.06,.1); s.group(0); [s.cyl((x,y-.007,z),(x,y+.007,z),r,r,.005).turn(rot(R.uniform(-40,40),0,R.uniform(-40,40))) for x,y,z in L]
@mod(6,900,180)
def zlato_h(s): R=s.R; s.mat(METAL,0xf0b83c,.12,1.6); s.group(.05); s.ell((0,.0,0),.46,.17,.38); s.ell((.1,.06,.05),.28,.14,.24); coins(s,[(q*sin(a),.005+.17*math.sqrt(max(0,1-(q/.46)**2)),q*.82*cos(a)) for a,q in [(R.uniform(0,6.28),.45*math.sqrt(R.random())) for _ in range(110)]]); [ (s.mat(GEM,c,.04,.1),s.group(0),s.rok((x,.16,z),.055,14,.04,.3+x)) for x,z,c in ((.12,.1,0xe03048),(-.16,.05,0x3a88e0),(.02,-.14,0x48c878))]; gold(s); s.lat((-.22,.08,.2),[(.05,0),(.055,.015),(.018,.05),(.024,.09),(.075,.15),(.07,.21),(.04,.2)]).rot(24,0,38)
@mod('spol',1000,190)
def ohniste(s): gold(s); s.lat((0,0,0),[(.24,0),(.26,.03),(.12,.08),(.06,.2),(.07,.44),(.16,.56),(.34,.68),(.36,.74),(.3,.75),(.2,.68)]); s.mat(STONE,0x2f6670,.14,.3); s.group(0); s.cyl((0,.22,0),(0,.42,0),.075,.075,.01); s.mat(METAL,0xffe08c,.05,.3); s.group(0); [s.tub([(.07*sin(a),.46,.07*cos(a),.02),(.2*sin(a),.5,.2*cos(a),.018),(.3*sin(a),.62,.3*cos(a),.02)],3) for a in [k*pi/2 for k in range(4)]]; s.mat(EARTH,0x2a1a14,.1,1.); s.group(.02); s.ell((0,.7,0),.27,.06,.27); s.mat(GLOW,0xff9a3a,.2,.3,1.); s.group(.02); [s.sph((.14*sin(a),.74,.14*cos(a)),.06) for a in (.4,1.8,3.2,4.6)]; s.sph((0,.76,0),.08)
# ── 7 Propast
@mod(7,900,190)
def meteorit(s): rocks(s,(0x50505e,0x43434f,0x5e5e6e),[(0,.22,0,.46,1.05,.95,.95),(.42,.05,.14,.24),(-.28,.02,.32,.18)],soft=.05,bump=1.4); s.mat(GLOW,0xa6f06a,.1,.1,.9); s.group(0); [s.tub(P,4) for P in ([(-.3,.5,.22,.012),(-.1,.45,.38,.024),(.08,.28,.44,.024),(.12,.1,.44,.01)],[(-.1,.45,.38,.018),(.02,.6,.22,.018),(.1,.66,.0,.01)],[(.08,.28,.44,.018),(.3,.32,.32,.012)])]
def glas(s,L): crystals(s,GL_,L,GEM,.25)
@mod(7,800,180)
def vltavin_k(s): rocks(s,BA,[(0,.0,0,.4,1.1,.6,1.),(.3,-.02,.2,.2)]); glas(s,[((0,.1,0),(.05,1,.1),.14,.78),((.16,.08,.05),(.5,1,.2),.1,.52),((-.17,.08,.0),(-.5,1,.0),.1,.56),((.02,.08,.18),(.0,1,.7),.08,.4),((-.05,.08,-.16),(-.2,1,-.6),.09,.46),((.3,.05,.2),(.6,.8,.5),.06,.3)])
@mod('spol',700,170)
def vltavin_l(s): rocks(s,BA,[(0,-.02,0,.24,1.2,.7,1.1)]); s.edge=.8; crystals(s,0xb6ff7a,[((0,.02,0),(.05,1,.05),.095,.6),((.11,.02,.04),(.5,1,.2),.07,.42),((-.11,.02,.02),(-.45,1,.1),.075,.46),((.02,.02,.12),(.1,1,.7),.055,.32)],GEM,.6)
# ── small things along the walls ──
def small(reg,i,tris=380,N=120,**k):
    def w(f):
        def g():
            s=Soch('c%d_%d'%(reg,i),N,tris); s.px=115; s.skup='kraj%d'%reg; s.under=True; s.R=random.Random('c%d_%d'%(reg,i)); s.ground=0.
            for a,b in k.items(): setattr(s,a,b)
            f(s); return s
        MODELY['c%d_%d'%(reg,i)]=g; return f
    return w
def pile(cols,n=7,w=.32,h=.24,r=(.07,.17)): return lambda s: rocks(s,cols,[(s.R.uniform(-w,w)*(1-.5*i/n),h*i/n+.01,s.R.uniform(-w,w)*.8*(1-.5*i/n),s.R.uniform(*r)*(1-.3*i/n),1.1,.85,1.) for i in range(n)])
small(0,0)(pile(PI_)); small(1,0)(lambda s: ([bones_(s,s.R.uniform(-.2,.2),.03+.03*i,s.R.uniform(-.2,.2),s.R.uniform(.12,.22),s.R.uniform(0,3.1),.024) for i in range(6)],lebka(s,.05,.17,.04,.12,s.R.uniform(-40,40),up=False)))
@small(0,1)
def _(s): [ (s.mat(BRICK,pick(s.R,BRI),.12,.9),s.group(0),s.box((s.R.uniform(-.24,.24),.05+.09*(i//4),s.R.uniform(-.2,.2)),.125,.045,.06,.012).rot(s.R.uniform(-8,8),s.R.uniform(0,180),s.R.uniform(-10,10))) for i in range(7)]
@small(0,2,700,160)
def _(s): staves(s,(-.14,0,0),.62,.2,.26,OAK); s.mat(WOOD,0x9a6c3e,.16,1.1); s.group(0); s.cyl((.1,.17,.3),(.52,.17,.18),.16,.16,.03).seg(12,.01).axis((.42,0,-.12)); s.mat(METAL,0x8390a6,.08,.6); [ (s.group(0),s.tor((.1+.42*u,.17,.3-.12*u),.162,.014).turn(along((.42,0,-.12)))) for u in (.2,.8)]
@small(0,3,700,160)
def _(s): crate(s,(-.1,0,-.05),.25,yaw=12); crate(s,(.34,0,.18),.17,yaw=-24)
@small(0,4,450,130)
def _(s): s.mat(CLAY,0xe8d8b0,.06,.5); s.group(.03); s.ell((0,.0,0),.2,.03,.18); [candle(s,x,.0,z,h,r) for x,z,h,r in ((0,0,.3,.045),(-.11,.05,.18,.04),(.1,-.03,.22,.038),(.05,.12,.12,.036))]
@small(0,5)
def _(s): s.mat(CLOTH,0xb99a6a,.12,1.); s.group(.03); s.ell((-.08,.18,0),.2,.21,.18); s.ell((-.08,.38,0),.08,.07,.07); s.ell((.2,.12,.12),.19,.14,.15); s.mat(ROPE,0x7a5a34); s.group(0); s.tor((-.08,.35,0),.07,.016)
@small(0,6,520,140)
def _(s): [ (s.mat(CLAY,c,.12,.5),s.group(.005),s.lat((x,0,z),[(.08*k,0),(.15*k,.12*k),(.15*k,.2*k),(.07*k,.3*k),(.09*k,.36*k),(.07*k,.36*k)])) for x,z,k,c in ((-.14,0,1.1,0xb06a44),(.16,-.06,.9,0x8a7a6a),(.06,.2,.7,0xc48a5a))]
@small(0,7,520,140)
def _(s): [ (s.mat(LEATHER,c,.12,.5),s.group(0),s.box((x,y,z),.14,.035,.1,.01).rot(0,a,0),s.mat(CLAY,0xe8dcc0,.05,.6),s.group(0),s.box((x+.008,y,z+.008),.134,.024,.1,.004).rot(0,a,0)) for x,y,z,a,c in ((0,.036,0,10,0x7a3c2c),(.02,.108,.01,-14,0x3c5a4a),(-.02,.18,0,26,0x6a4a7a))]; candle(s,-.02,.215,0,.1,.03)
@small(0,8,420,130)
def _(s): ivy(s,[(0,.12,.1)],10,z=0,r=.12); [tuft(s,x,.0,z,.26,6,(0x7fae3e,0x5f8f34)) for x,z in ((0,.0),(.16,.1),(-.14,.08))]; rocks(s,PI_,[(.12,.02,-.1,.12)])
@small(1,1)
def _(s): [lebka(s,x,y,z,.13,a,up=False) for x,y,z,a in ((-.14,.11,0,16),(.14,.11,.02,-20),(0,.31,-.02,4))]
@small(1,2,460,130)
def _(s): lebka(s,0,.12,0,.15,10,up=False); candle(s,0,.25,-.02,.16,.045); s.mat(CLAY,0xf2e6c4); s.group(.01); s.tub([(.07,.24,.07,.02),(.1,.14,.1,.018)],2); bones_(s,.2,.03,.12,.16,.7,.024)
@small(1,3,480,140)
def _(s): s.mat(STONE,0xa9adc0,.12,.5); s.group(.004); s.lat((0,0,0),[(.13,0),(.14,.04),(.08,.08),(.2,.26),(.2,.36),(.11,.46),(.15,.5),(.1,.54),(.03,.62)]); s.mat(METAL,0xc4cfe0,.05,.4); s.group(0); s.tor((0,.35,0),.204,.014); s.prs((0,.28,.2),star(6,.05,.02),.014,.003)
@small(1,4,420,130)
def _(s): s.mat(STONE,0x9a9cb0,.12,.7); s.group(0); s.prs((0,.24,0),spline([(-.2,-.3),(-.2,.12),(-.1,.26),(.02,.28),(.12,.16),(.2,.18),(.2,-.3)],2),.06,.02).rot(-8,6,7); s.mat(STONE,0x5a5c74,.05,.2); s.group(0); s.box((-.01,.28,.07),.02,.13,.02,.006).rot(-8,6,7); s.box((-.015,.33,.075),.07,.02,.02,.006).rot(-8,6,7); s.mat(EARTH,0x54505e,.15,1.); s.group(.03); s.ell((0,.0,.1),.28,.06,.2)
small(1,5)(pile((0x8389a4,0x9a94a8,0xc8bfa8)))
@small(1,6)
def _(s): [ (s.mat(BONE,0xd8caa8,.1,.5),s.group(.01),s.cap((x,.0,z),(x*.5,.5,z*.5),.026,.024),s.sph((x*.5+.02,.52,z*.5),.036),s.sph((x*.5-.02,.52,z*.5),.034)) for x,z in ((-.12,0),(-.04,.1),(.06,-.08),(.12,.06),(0,0))]; s.mat(ROPE,0x7a5a34); s.group(0); s.tor((0,.26,0),.085,.018)
@small(1,7,480,140)
def _(s): s.mat(METAL,0x9fb0cc,.06,.5); s.group(0); s.lat((0,0,0),[(.13,0),(.14,.02),(.03,.05),(.025,.5),(.05,.53)]); [ (s.tub([(0,.5,0,.014),(x*.1,.46,0,.014),(x*.17,.54,0,.014)],3),candle(s,x*.17,.54,0,.13,.026)) for x in (-1,1)]; candle(s,0,.54,0,.17,.028)
def bush(s,cols=(0x5f8f34,0x7fae3e,0x4c7230),r=.2): [ (s.mat(LEAF,pick(s.R,cols),.2,.8),s.group(.03),s.ell((x,y,z),r*q,r*q*.8,r*q)) for x,y,z,q in ((0,.14,0,1),(.16,.1,.08,.75),(-.15,.1,.06,.8),(.02,.1,-.16,.7),(.04,.26,.02,.7))]
small(2,0,460,130)(lambda s: [tuft(s,x,0,z,h,9) for x,z,h in ((0,0,.44),(.15,.08,.34),(-.14,.06,.36),(.02,-.14,.3))])
@small(2,1,620,150)
def _(s): # fern
    for i in range(9): a=i*2*pi/9+s.R.uniform(-.15,.15); L=s.R.uniform(.34,.46); s.mat(LEAF,pick(s.R,(0x4f8f3e,0x6aa848,0x3f7a34)),.12,.4); s.group(0); s.prs((0,0,0),spline([(0,0),(.05,.3*L),(.06,.6*L),(0,L),(-.06,.6*L),(-.05,.3*L)],2),.008,.003).turn(rot(0,math.degrees(a),0)@rot(52+s.R.uniform(-8,8),0,0)).bend(0,-1.1)
small(2,2,460,130)(lambda s: [shroom(s,x,0,z,h,r) for x,z,h,r in ((0,0,.24,.14),(.17,.06,.16,.1),(-.13,.1,.12,.08),(.04,.17,.09,.06))])
@small(2,3)
def _(s): rocks(s,BO,[(0,.06,0,.24),(.22,.02,.1,.14)]); grasscap(s,[(0,.24,0,.2)]); tuft(s,-.2,0,.12,.2)
small(2,4,460,130)(lambda s: [shroom(s,x,0,z,h,r,c,.7,False) for x,z,h,r,c in ((0,0,.22,.12,0x7fffc0),(.15,.05,.14,.09,0x6ff0d0),(-.12,.09,.1,.07,0x9affa8))])
small(2,5)(lambda s: bush(s))
@small(2,6,520,140)
def _(s): [ (s.mat(LEAF,0x5f8f34,.1,.2),s.group(0),s.tub([(x,0,z,.012),(x*1.1,h*.6,z*1.1,.01),(x*1.2,h,z*1.2,.008)],3),s.mat(LEAF,c,.06,.1),s.group(0),[s.ell((x*1.2+.035*sin(a),h,z*1.2+.035*cos(a)),.026,.012,.032).rot(-20,math.degrees(a),0) for a in [k*2*pi/5 for k in range(5)]],s.mat(GEM,0xffe27a),s.group(0),s.sph((x*1.2,h+.01,z*1.2),.018)) for x,z,h,c in ((0,0,.3,0xb98cff),(.12,.05,.24,0xf0e8ff),(-.1,.08,.26,0xb98cff),(.04,-.12,.2,0xf4b8d8),(-.12,-.06,.18,0xf0e8ff))]; tuft(s,0,0,0,.2,8)
@small(2,7,520,150)
def _(s): s.mat(WOOD,0x7a583a,.16,1.5); s.group(0); s.cyl((-.42,.11,0),(.42,.11,.04),.12,.11,.02).axis((1,0,0)); s.mat(WOOD,0xd8b27a,.1,.5); s.group(0); s.cyl((.415,.11,.04),(.43,.11,.04),.09,.09,.004); s.cyl((-.43,.11,0),(-.415,.11,0),.1,.1,.004); grasscap(s,[(-.1,.2,.02,.2)]); shroom(s,.2,.2,.05,.06,.05,0xd98a44,0,False)
@small(2,8)
def _(s): bush(s,(0x3f6a44,0x4f7a4a),.17); s.mat(GEM,0x5a78d8,.05,.1); s.group(0); [s.sph((s.R.uniform(-.2,.2),s.R.uniform(.12,.34),s.R.uniform(.02,.2)),.022) for _ in range(12)]
@small(3,0)
def _(s): pile(TI)(s); snow(s,[(0,.2,0,.2,.16)])
@small(3,1,700,160)
def _(s): crate(s,(0,0,0),.24,yaw=8); snow(s,[(0,.49,0,.2,.18)])
@small(3,2)
def _(s): s.mat(METAL,0x5f687a,.12,.8); [ (s.group(0),s.sph((x,y,z),.085)) for x,y,z in ((-.09,.08,-.05),(.09,.08,-.05),(0,.08,.1),(0,.22,.0),(.26,.08,.12))]
small(3,3)(lambda s: [beam(s,(-.45,.03+.05*i,.04*i-.1+s.R.uniform(-.05,.05)),(.45,.03+.05*i,.04*i-.1+s.R.uniform(-.08,.08)),.09,pick(s.R,PL),.022) for i in range(4)])
@small(3,4,560,150)
def _(s): staves(s,(0,0,0),.4,.14,.175,(0x8a4030,0x7a3428)); s.mat(METAL,0xf4cc68,.05,.3); s.group(0); s.prs((0,.2,.172),star(6,.06,.025),.014,.003); s.mat(EARTH,0x2a2a30,.1,1.); s.group(.02); s.ell((.2,.0,.12),.14,.05,.11)
@small(3,5,620,150)
def _(s): [ (s.mat(CLOTH,c,.05,.2),s.group(.01),s.cap(p,p+d*.14,.05,.045),s.mat(METAL,0xc4cedc,.05,.2),s.group(.0),s.sph(p+d*.2,.04),s.mat(LEATHER,0x2a2226),s.group(0),s.cap(p+d*.23,p+d*.3,.036,.04),s.mat(METAL,0x7f8a9e),s.group(0),s.cap(p-d*.02,p-d*.12,.04,.03)) for p,d,c in ((np.array([-.14,.12,0.]),np.array([.05,1,.05]),0xb83a36),(np.array([.05,.05,.12]),np.array([.9,.1,.42]),0x3c5fa8),(np.array([.1,.05,-.12]),np.array([-.6,.1,-.78]),0xb83a36))]
small(3,6)(lambda s: (rocks(s,TI,[(.1,.02,.05,.12)]),snow(s,[(0,.04,0,.34,.26),(.05,.12,0,.2,.16)])))
@small(3,7,460,150)
def _(s): [ (beam(s,(a*.16,0,b*.14),(-a*.02,.72,-b*.02),.018,0x7a4a2e),s.mat(METAL,0xaab6c8,.05,.3),s.group(0),s.cap((-a*.02,.72,-b*.02),(-a*.05,.94,-b*.045),.012,.004)) for a,b in ((-1,.4),(1,.5),(0,-1))]
@small(3,8,460,140)
def _(s): s.mat(METAL,0x5a6478,.08,.6); s.group(0); s.cyl((0,0,0),(0,.05,0),.12,.11,.012); s.lat((0,.28,0),[(.12,0),(.125,.02),(.06,.09),(.02,.12)]); [s.cap((.095*sin(a),.04,.095*cos(a)),(.095*sin(a),.3,.095*cos(a)),.011,.011) for a in [k*pi/2+pi/4 for k in range(4)]]; s.tor((0,.42,0),.04,.01).rot(90,0,0); s.mat(GLOW,0xffb84e,.05,.1,1.); s.group(0); s.cyl((0,.05,0),(0,.28,0),.07,.068,.02)
small(4,0)(lambda s: rocks(s,RU,[(0,.12,0,.22,.7,1.4,.7),(.2,.05,.1,.16,.8,1.3,.8),(-.2,.05,.06,.15,.7,1.4,.7),(.04,.02,.22,.12)],soft=.03,bump=1.2))
small(4,1,420,130)(lambda s: crystals(s,0xb46cff,[((0,0,0),(.05,1,.05),.065,.4),((.08,0,.03),(.6,1,.2),.05,.28),((-.08,0,.02),(-.6,1,.1),.05,.3),((.0,0,.09),(0,1,.8),.04,.22),((.02,0,-.08),(.1,1,-.7),.045,.24)],CRYSTAL,.2))
@small(4,2)
def _(s): s.mat(METAL,0xdfe5f4,.04,0); s.group(.05); s.ell((0,.0,0),.32,.035,.24); s.ell((.26,.0,.14),.16,.03,.13); s.group(0); [s.ell((x,.03,z),r,r*.7,r) for x,z,r in ((-.3,.2,.06),(.42,-.05,.045),(-.12,-.3,.05),(.1,.34,.035))]
@small(4,3,480,140)
def _(s): s.mat(CLAY,0xa8444c,.16,1.); s.group(.04); [s.tub([(x,-.03,z,r),(x,h*.5,z,r*.5),(x,h,z,.008)],3) for x,z,r,h in ((0,0,.16,.6),(.2,.08,.11,.36),(-.18,.1,.1,.3),(.04,-.18,.1,.26))]
@small(4,4,560,140)
def _(s): [ (s.mat(CRYSTAL,c,.04,.1,.5),s.group(.004),s.lat((x,0,z),[(.07*k,0),(.09*k,.03),(.085*k,.12*k),(.03*k,.2*k),(.03*k,.28*k),(.04*k,.3*k)]),s.mat(WOOD,0x9a6c3e),s.group(0),s.cyl((x,.28*k,z),(x,.34*k,z),.026*k,.03*k,.005)) for x,z,k,c in ((-.12,0,1.2,0xc884ff),(.12,.03,1.,0x7affc8),(.0,.15,.8,0xff9ab0))]
@small(4,5,560,150)
def _(s): staves(s,(0,0,0),.5,.17,.21,(0x7a5a4a,0x6a4a3c)); flow(s,[(.05,.5,.1,.05),(.1,.46,.2,.045),(.1,.2,.23,.05),(.12,.02,.28,.07)]); s.ell((.14,.0,.36),.2,.03,.15)
small(4,6)(pile(RU)); small(4,7)(lambda s: (rocks(s,RU,[(0,.05,0,.2),(.2,.02,.1,.12)]),crystals(s,0xd39cff,[((.02,.16,.05),(.2,1,.4),.05,.22),((-.05,.15,.02),(-.5,1,.2),.035,.16)],CRYSTAL,.2)))
small(5,0)(pile((0x3c404b,0x4c5260,0x2c2e36),9)); small(5,5)(pile(SL,7))
@small(5,1,460,150)
def _(s): [ (s.mat(WOOD,pick(s.R,TB),.16,1.2),s.group(0),s.cyl((-.42,y,z),(.42,y,z),.085,.08,.012).axis((1,0,0)),s.mat(WOOD,0xc8a470,.08,.4),s.group(0),s.cyl((.415,y,z),(.426,y,z),.062,.062,.003)) for y,z in ((.08,-.17),(.08,0),(.08,.17),(.23,-.085),(.23,.085),(.38,0))]
@small(5,2,560,150)
def _(s): beam(s,(-.3,.03,.1),(.28,.05,-.06),.02,0x9a7048); s.mat(METAL,0x9aa8be,.06,.6); s.group(.01); s.tub([(.17,.05,-.32,.01),(.25,.06,-.18,.026),(.28,.06,-.06,.032),(.26,.06,.08,.026),(.2,.05,.22,.01)],3); s.mat(LEATHER,0x6a4a34,.1,.6); s.group(.01); s.ell((-.12,.08,-.18),.13,.11,.14).cut((0,-1,0),.05); s.ell((-.12,.03,-.12),.16,.016,.18); s.mat(GLOW,0xffc46a,.05,.1,.9); s.group(0); s.sph((-.12,.1,-.03),.03)
MODELY['c5_3']=lambda: (lambda s: (setattr(s,'name','c5_3'),setattr(s,'skup','kraj5'),s)[-1])(MODELY['c3_8']())
@small(5,4)
def _(s): s.mat(ROPE,0xb99a62,.1,.6); s.group(.0); [ (s.group(0),s.tor((0,.03+.045*i,0),.17-.004*i,.028)) for i in range(4)]; s.tub([(.17,.03,0,.024),(.3,.02,.12,.024),(.42,.02,.04,.022)],3)
small(5,6)(lambda s: (rocks(s,SL,[(0,.06,0,.22),(.2,.02,.1,.13)]),s.mat(METAL,0xc0cee8,.08,.7),s.group(0),[s.rok((x,y,z),r,12,.05,.3+x) for x,y,z,r in ((.05,.2,.08,.08),(-.08,.16,.12,.06),(.2,.12,.14,.05))]))
@small(5,7,460,140)
def _(s): s.mat(WOOD,0x8e6e4e,.14,1.); s.group(0); s.lat((0,0,0),[(.12,0),(.16,.28),(.14,.28),(.1,.06)]).seg(12,.008); s.mat(METAL,0x8390a6,.06,.5); [ (s.group(0),s.tor((0,y,0),r,.012)) for y,r in ((.05,.13),(.22,.155))]; s.group(0); s.tub([(-.15,.27,0,.01),(-.12,.42,.03,.01),(.12,.42,.03,.01),(.15,.27,0,.01)],4); rocks(s,(0x3c404b,0x4c5260),[(0,.26,0,.1),(.05,.28,.04,.06)])
@small(5,8,520,150)
def _(s): slates(s,-.3,.3,0,.32,.25,5); s.mat(METAL,0x6f7c92,.1,.8); s.group(0); [s.tor((-.25+.09*i,.34,.05),.05,.014).rot(90 if i%2 else 20,0,30) for i in range(5)]
@small(6,0,520,150)
def _(s): R=s.R; s.mat(METAL,0xf0b83c,.12,1.4); s.group(.04); s.ell((0,-.02,0),.26,.12,.22); coins(s,[(q*sin(a),max(.008,-.015+.12*math.sqrt(max(0,1-(q/.26)**2))),q*.85*cos(a)) for a,q in [(R.uniform(0,6.28),.33*math.sqrt(R.random())) for _ in range(54)]],.036)
@small(6,1,560,140)
def _(s): s.mat(STONE,0x9c3038,.16,.25); s.group(.004); s.lat((0,0,0),[(.1,0),(.11,.02),(.06,.07),(.17,.24),(.17,.32),(.08,.44),(.12,.5),(.07,.5)]); s.mat(*GO); [ (s.group(0),s.tor((0,y,0),r,.013)) for y,r in ((.07,.066),(.28,.172),(.45,.085),(.5,.112))]
small(6,2)(lambda s: (rocks(s,(0x35505c,0x2c4450,0x466874),[(0,.06,0,.22),(.2,.02,.1,.14)],soft=.05),s.mat(*GO),s.group(0),[s.rok((x,y,z),r,12,.05,.3+x) for x,y,z,r in ((.04,.2,.08,.08),(-.1,.15,.1,.06),(.2,.12,.13,.05))]))
@small(6,3,620,150)
def _(s): s.mat(WOOD,0x8a3a2a,.12,.8); s.group(0); s.box((0,.12,0),.24,.12,.15,.015); s.prs((0,.24,0),[(-.15,0)]+[(-.15*cos(a),.13*sin(a)) for a in np.linspace(.05,pi-.05,10)]+[(.15,0)],.24,.012).rot(0,90,0); s.mat(*GO); [ (s.group(0),s.box((x,.12,0),.028,.13,.158,.01),s.prs((x,.24,0),[(-.158,-.01)]+[(-.158*cos(a),.138*sin(a)) for a in np.linspace(.05,pi-.05,10)]+[(.158,-.01)],.028,.01).rot(0,90,0)) for x in (-.18,0,.18)]; s.group(0); s.sph((0,.2,.165),.03); coins(s,[(.28,.02,.12),(.34,.02,.02),(.22,.02,.2)],.036)
@small(6,4,620,150)
def _(s): gold(s); s.lat((0,0,0),[(.12,0),(.13,.02),(.04,.06),(.025,.4),(.05,.44)]); [ (s.tub([(0,.36,0,.014),(.1*sin(a),.33,.1*cos(a),.014),(.17*sin(a),.42,.17*cos(a),.016)],3),candle(s,.17*sin(a),.43,.17*cos(a),.12,.024)) for a in [k*2*pi/4 for k in range(4)]]; candle(s,0,.45,0,.15,.028)
@small(6,5,460,140)
def _(s): [ (s.mat(CLAY,0xf0e4c4,.06,.5),s.group(0),s.cyl((-.16,y,z),(.16,y,z+q),.035,.035,.006),s.mat(CLOTH,0xb01e34),s.group(0),s.cyl((-.02,y,z+q*.45),(.02,y,z+q*.55),.039,.039,.004)) for y,z,q in ((.036,-.05,.06),(.036,.05,-.04),(.1,0,.05))]; s.mat(LEATHER,0x2f6670,.1,.4); s.group(0); s.box((.24,.04,.05),.1,.035,.13,.01).rot(0,20,0)
small(6,6)(pile((0xeae0ca,0xdcd0b6,0x2f6670),7))
@small(6,7,560,140)
def _(s): [ (gold(s),s.lat((x,0,z),[(.055,0),(.06,.012),(.016,.04),(.02,.1),(.07,.16),(.066,.23),(.045,.23)]),s.mat(GEM,c),s.group(0),s.sph((x,.18,z+.068),.014)) for x,z,c in ((-.1,0,0xe03048),(.1,.02,0x3a88e0))]; gold(s); s.lat((.02,.05,.2),[(.055,0),(.06,.012),(.016,.04),(.02,.1),(.07,.16),(.066,.23),(.045,.23)]).rot(0,40,84)
small(7,0)(lambda s: rocks(s,BA,[(0,.12,0,.22,.7,1.4,.7),(.2,.05,.1,.16,.8,1.3,.8),(-.2,.05,.06,.15,.7,1.4,.7),(.04,.02,.22,.12)],soft=.03,bump=1.2))
small(7,1,420,130)(lambda s: glas(s,[((0,0,0),(.05,1,.05),.065,.4),((.08,0,.03),(.6,1,.2),.05,.28),((-.08,0,.02),(-.6,1,.1),.05,.3),((.0,0,.09),(0,1,.8),.04,.22),((.02,0,-.08),(.1,1,-.7),.045,.24)]))
@small(7,2)
def _(s): rocks(s,(0x50505e,0x43434f),[(0,.1,0,.2),(.2,.03,.1,.12)],soft=.05,bump=1.4); s.mat(GLOW,0xa6f06a,.1,.1,.9); s.group(0); s.tub([(-.1,.24,.1,.008),(0,.18,.19,.016),(.08,.08,.2,.01)],3)
small(7,3,420,130)(lambda s: columns(s,[(0,0,.12,.4),(.2,.02,.11,.26),(-.19,.04,.115,.3),(.09,.19,.11,.18),(-.1,.2,.11,.14),(.1,-.18,.115,.34)]))
@small(7,4,520,140)
def _(s): [ (s.mat(LEAF,0x4a6a8a,.1,.3),s.group(0),s.tub([(0,0,0,.02),(.1*sin(a),.2,.1*cos(a),.018),(.2*sin(a),.3,.2*cos(a),.012)],3),s.mat(GLOW,0x8fd8ff,.1,.1,.9),s.group(0),s.sph((.21*sin(a),.31,.21*cos(a)),.04)) for a in (.3,1.6,2.8,4.1,5.4)]
small(7,5)(lambda s: ([bones_(s,s.R.uniform(-.2,.2),.03+.03*i,s.R.uniform(-.2,.2),s.R.uniform(.12,.22),s.R.uniform(0,3.1),.024,0xb8b4a8) for i in range(4)],lebka(s,.05,.13,.04,.12,s.R.uniform(-40,40),0xc0bcb0,False)))
small(7,6)(pile(BA))
small(7,7,420,130)(lambda s: (rocks(s,BA,[(0,.02,0,.16)]),s.mat(GLOW,0xd8f0ff,.05,0,.9),s.group(0),s.prs((0,.34,0),star(4,.2,.05),.03,.004).rot(0,20,8),s.prs((0,.34,0),star(4,.2,.05),.03,.004).rot(0,110,8)))
# ── tiny things on the floor ──
def tiny(reg,i,tris=130,N=80):
    def w(f):
        def g():
            s=Soch('f%d_%d'%(reg,i),N,tris); s.px=120; s.skup='kraj%d'%reg; s.under=True; s.R=random.Random('f%d_%d'%(reg,i)); s.ground=0.; f(s); return s
        MODELY['f%d_%d'%(reg,i)]=g; return f
    return w
few=lambda cols,n=4,w=.14,r=(.03,.07),k=STONE: (lambda s: rocks(s,cols,[(s.R.uniform(-w,w),.0,s.R.uniform(-w,w),s.R.uniform(*r),1.1,.8,1.) for _ in range(n)],kind=k))
for r_,c_ in enumerate((PI_,LI,BO,TI,RU,SL,(0xeae0ca,0x2f6670,0xdcd0b6),BA)): tiny(r_,0)(few(c_))
tiny(0,1)(lambda s: tuft(s,0,0,0,.16,7,(0x7fae3e,0x5f8f34))); tiny(0,2)(few((0xb06a44,0xc48a5a),4,.1,(.03,.05),CLAY)); tiny(0,3)(lambda s: [ (s.mat(WOOD,pick(s.R,(0xd0b068,0xb8964e)),.1,.2),s.group(0),s.cap((s.R.uniform(-.14,.14),.01,s.R.uniform(-.14,.14)),(s.R.uniform(-.16,.16),.016,s.R.uniform(-.16,.16)),.007,.006)) for _ in range(8)]); tiny(0,4)(lambda s: [ (s.mat(BRICK,0xa6583c,.12,.8),s.group(0),s.box((x,.03,z),.07,.03,.045,.01).rot(6,a,4)) for x,z,a in ((-.06,0,20),(.08,.05,70))])
tiny(1,1)(lambda s: bones_(s,0,.02,0,.13,.5,.02)); tiny(1,2)(lambda s: lebka(s,0,.07,0,.08,20,up=False)); tiny(1,3)(lambda s: [bones_(s,s.R.uniform(-.08,.08),.015,s.R.uniform(-.08,.08),.06,s.R.uniform(0,3),.012) for _ in range(4)])
tiny(2,1)(lambda s: tuft(s,0,0,0,.2,8)); tiny(2,2)(lambda s: [tuft(s,x,0,z,.13,5,(0x9cc552,0x7fae3e)) for x,z in ((0,0),(.1,.05),(-.08,.06))]); tiny(2,3)(lambda s: [shroom(s,x,0,z,.07,.045) for x,z in ((0,0),(.08,.04))]); tiny(2,4)(lambda s: [ (s.mat(LEAF,pick(s.R,(0xc87a34,0xd8a03c,0x9a5a2c)),.1,.2),s.group(0),s.ell((s.R.uniform(-.15,.15),.012,s.R.uniform(-.15,.15)),.035,.006,.022).rot(0,s.R.uniform(0,180),0)) for _ in range(8)]); tiny(2,5)(lambda s: (tuft(s,0,0,0,.14,6),[ (s.mat(LEAF,0xf4f0ff,.04,.1),s.group(0),s.ell((x,.15,z),.03,.02,.03)) for x,z in ((.03,.02),(-.05,.03))]))
tiny(3,1)(lambda s: [beam(s,(-.14,.012,z),(.14,.014,z*.5),.02,pick(s.R,PL),.01) for z in (-.05,.04)]); tiny(3,2)(lambda s: snow(s,[(0,.0,0,.16,.12)])); tiny(3,3)(lambda s: (s.mat(METAL,0xaab6c8,.06,.4),s.group(0),[s.sph((x,.03,z),.032) for x,z in ((0,0),(.09,.03),(-.05,.08))]))
tiny(4,1)(lambda s: (s.mat(METAL,0xdfe5f4,.04,0),s.group(.01),[s.ell((x,.0,z),r,r*.45,r*.85) for x,z,r in ((0,0,.07),(.11,.04,.035),(-.07,.08,.04))])); tiny(4,2)(lambda s: crystals(s,0xb46cff,[((0,0,0),(.2,1,.2),.028,.15),((.04,0,.02),(.8,1,.3),.02,.1)],CRYSTAL,.2)); tiny(4,3)(few((0xd86a5a,0xff9a7a),3,.1,(.025,.045),CRYSTAL))
tiny(5,1)(few((0x3c404b,0x2c2e36),5,.14,(.03,.06))); tiny(5,2)(lambda s: [beam(s,(-.12,.01,z),(.12,.012,z*.3),.014,pick(s.R,TB),.008) for z in (-.05,.03,.07)]); tiny(5,3)(few((0xc0cee8,),3,.1,(.025,.045),METAL))
tiny(6,1)(lambda s: coins(s,[(s.R.uniform(-.12,.12),.012,s.R.uniform(-.12,.12)) for _ in range(6)],.032)); tiny(6,2)(lambda s: (s.mat(GEM,0xe03048,.04,.1),s.group(0),s.rok((0,.03,0),.04,14,.04,.3))); tiny(6,3)(lambda s: [ (s.mat(LEAF,pick(s.R,(0xc83048,0xe0586a)),.06,.1),s.group(0),s.ell((s.R.uniform(-.14,.14),.012,s.R.uniform(-.14,.14)),.024,.006,.018).rot(0,s.R.uniform(0,180),0)) for _ in range(9)]); tiny(6,4)(few((0xffd25a,),4,.12,(.025,.045),METAL))
tiny(7,1)(lambda s: glas(s,[((0,0,0),(.2,1,.2),.028,.15),((.04,0,.02),(.8,1,.3),.02,.1)])); tiny(7,2)(few((GL_,0xc6f08a),4,.12,(.02,.04),GEM)); tiny(7,3)(few((0x9fc4ff,0x787498),4,.12,(.02,.045),GEM))
# ── the middle of the hall ──
def flat(n,reg,tris=700,N=230,px=95):
    def w(f):
        def g():
            s=Soch(n,N,tris); s.px=px; s.skup='kraj%d'%reg; s.under=True; s.R=random.Random(n); s.geo=(.06,.3,.02,.07); s.lo=-.06; s.hi=.09; f(s); return s
        MODELY[n]=g; return f
    return w
def disk(s,m,r0,r1,h,n=0,gap=.02,cols=None):
    """Ring of stones lying in the floor."""
    if n:
        for i in range(n): a0,a1=i*2*pi/n+gap/r1,(i+1)*2*pi/n-gap/r1; k=5; P=[(r1*sin(a0+(a1-a0)*t/k),r1*cos(a0+(a1-a0)*t/k)) for t in range(k+1)]+[(r0*sin(a1-(a1-a0)*t/k),r0*cos(a1-(a1-a0)*t/k)) for t in range(k+1)]; s.mat(m,pick(s.R,cols),.12,.6); s.group(0); s.prs((0,h-.06,0),P,.06,.016).turn(rot(s.R.uniform(-.5,.5),0,s.R.uniform(-.5,.5))@FL_)
    else: s.mat(m,cols[0],.12,.6); s.group(0); s.cyl((0,h-.1,0),(0,h,0),r1,r1,.016)
@flat('m0',0,1000)
def _(s): # the clock of Prague laid in the floor
    disk(s,STONE,1.28,1.6,.035,18,cols=(0x9a8670,0x877464,0xa8927a)); disk(s,STONE,.98,1.26,.03,12,cols=(0xc8b08a,0xb99e78)); s.mat(METAL,0xe0ac4a,.08,.6); s.group(0); [s.ring((0,.03,0),[(r,-.02),(r+.035,-.02),(r+.035,.012),(r,.012)]) for r in (.95,1.255)]; disk(s,STONE,0,.95,.02,cols=(0x3a5a78,)); s.mat(METAL,0xe0ac4a,.08,.6); s.group(0); s.prs((0,.025,0),star(12,.86,.42),.012,.004).turn(FL_); s.mat(STONE,0xb0472e,.1,.4); s.group(0); s.cyl((0,-.02,0),(0,.045,0),.34,.33,.01); s.mat(METAL,0xffe0a0,.05,.3); s.group(0); s.cyl((0,-.02,0),(0,.07,0),.15,.13,.02); [s.box((1.12*sin(a),.034,1.12*cos(a)),.025,.012,.08,.004).rot(0,math.degrees(a),0) for a in [k*pi/6 for k in range(12)]]
@flat('m1',1,1100)
def _(s): disk(s,STONE,1.2,1.6,.035,16,cols=LB); disk(s,STONE,0,1.18,.02,cols=(0xd8d0bc,)); s.mat(STONE,0x5c5f78,.1,.4); s.group(0); s.prs((0,.026,0),star(8,1.05,.44),.012,.004).turn(FL_); s.mat(METAL,0xc4cfe0,.06,.4); s.group(0); [s.ring((0,.03,0),[(r,-.02),(r+.03,-.02),(r+.03,.012),(r,.012)]) for r in (.5,1.17)]; [lebka(s,1.4*sin(a),.02,1.4*cos(a),.15,math.degrees(a)+180) for a in [k*pi/4 for k in range(8)]]; lebka(s,0,.03,.03,.3,180); [bone(s,.0,.0,a,.42,.034,y=.03) for a in (.6,-.6)]
@flat('m2',2,1200)
def _(s): R=s.R; s.mat(LEAF,0x5f8a34,.2,.8); s.group(.04); s.cyl((0,-.06,0),(0,.0,0),1.6,1.55,.02); [ (rocks(s,BO,[(1.35*sin(a),.03,1.35*cos(a),R.uniform(.17,.26),1.2,.6,1.)])) for a in [k*2*pi/11 for k in range(11)]]; s.mat(METAL,0xd07a44,.1,.8); s.group(.01); s.tub([(.15*(1+.16*q)*cos(q*.55)*1.,.02,.15*(1+.16*q)*sin(q*.55),.035) for q in range(34)],2); [shroom(s,1.05*sin(a),0,1.05*cos(a),.1,.08) for a in (.5,2.4,3.9)]; [tuft(s,1.2*sin(a),0,1.2*cos(a),.2,6) for a in (0,1.2,1.9,3,4.4,5.5)]
@flat('m3',3,1100)
def _(s): disk(s,METAL,1.3,1.6,.03,12,cols=(0x7f8a9e,0x6f7a90)); disk(s,WOOD,0,1.3,.01,cols=(0x6a4c32,)); [ (s.mat(WOOD,pick(s.R,PL),.14,1.1),s.group(0),s.box((-1.13+.25*i,.0,0),.118,.024,math.sqrt(max(.02,1.27**2-(-1.13+.25*i)**2)),.01).axis((0,0,1))) for i in range(10)]; s.mat(METAL,0x9fb0cc,.08,.6); s.group(0); s.prs((0,.035,0),[(u,v) for u,v in spline([(-.5,.55),(0,.66),(.5,.55),(.54,0),(.3,-.5),(0,-.74),(-.3,-.5),(-.54,0)],3)],.022,.01).turn(FL_); s.mat(METAL,0xe8bc5a,.06,.5); s.group(0); s.prs((0,.05,0),star(8,.36,.16),.018,.006).turn(FL_); s.prs((0,.045,0),[(u*1.04,v*1.04) for u,v in spline([(-.5,.55),(0,.66),(.5,.55),(.54,0),(.3,-.5),(0,-.74),(-.3,-.5),(-.54,0)],3)],.02,.008).rim(.05).turn(FL_); bolts(s,[(1.45*sin(a),.04,1.45*cos(a)) for a in [k*pi/12 for k in range(24)]],.03)
@flat('m4',4,1100)
def _(s): disk(s,STONE,1.15,1.6,.035,13,cols=RU); s.mat(METAL,0xdfe5f4,.04,0); s.group(0); s.cyl((0,-.06,0),(0,.0,0),1.2,1.2,.01); disk(s,STONE,.0,.85,.03,cols=(0x842e3a,)); s.mat(METAL,0xe4e9f6,.04,0); s.group(.01); s.ring((0,.03,0),[(.34,-.02),(.42,-.02),(.42,.014),(.34,.014)]); s.box((0,.032,.55),.035,.014,.16,.005); s.box((0,.032,.58),.13,.014,.035,.005); s.prs((0,.032,-.52),moon(.22,.74,.3),.014,.004).turn(rot(0,180,0)@FL_); crystals(s,0xb46cff,[((1.32*sin(a),.03,1.32*cos(a)),(sin(a)*.4,1,cos(a)*.4),.05,.2) for a in (.4,1.9,3.3,4.9)],CRYSTAL,.2)
@flat('m5',5,1000)
def _(s): disk(s,STONE,1.15,1.6,.035,15,cols=SL); disk(s,STONE,0,1.13,.02,cols=(0x3c4450,)); s.mat(METAL,0xaebedb,.08,.6); s.group(0); [s.box((0,.03,0),.09,.02,.8,.01).rot(0,a,0) for a in (45,-45)]; [s.prs((.62*x,.035,-.62),[(-.2,-.05),(.2,-.05),(.16,.08),(-.16,.08)],.022,.008).turn(rot(0,-45*x,0)@FL_) for x in (-1,1)]; s.group(0); s.ring((0,.03,0),[(1.08,-.02),(1.13,-.02),(1.13,.014),(1.08,.014)]); s.mat(METAL,0xe0b060,.05,.4); s.group(0); s.cyl((0,-.02,0),(0,.065,0),.16,.14,.015)
@flat('m6',6,1200)
def _(s): disk(s,STONE,1.24,1.6,.032,24,.01,(0xeae0ca,0xdcd0b6)); disk(s,STONE,0,1.24,.02,cols=(0x2a5a66,)); s.mat(*GO); s.group(0); [s.ring((0,.03,0),[(r,-.02),(r+.035,-.02),(r+.035,.012),(r,.012)]) for r in (1.21,.62)]; s.prs((0,.026,0),star(16,1.16,.66),.014,.004).turn(FL_); s.mat(STONE,0x9c3038,.12,.3); s.group(0); s.cyl((0,-.02,0),(0,.034,0),.6,.6,.008); s.mat(*GB); s.group(0); s.prs((0,.04,0),star(8,.5,.22),.014,.004).turn(FL_); s.cyl((0,0,0),(0,.075,0),.14,.12,.02); [ (s.mat(GEM,(0xe03048,0x3a88e0)[k%2],.04,.1),s.group(0),s.rok((1.42*sin(k*pi/6),.035,1.42*cos(k*pi/6)),.05,14,.04,.3)) for k in range(12)]
@flat('m7',7,1100)
def _(s): disk(s,STONE,1.15,1.6,.04,12,.03,BA); disk(s,STONE,0,1.13,.02,cols=(0x2c2f3a,)); s.mat(GLOW,0xb4ff7a,.05,0,.9); s.group(0); [s.ring((0,.024,0),[(r,-.02),(r+.022,-.02),(r+.022,.006),(r,.006)]) for r in (1.08,.6)]; s.prs((0,.02,0),star(8,.98,.3),.008,.003).rim(.03).turn(FL_); [s.prs((1.38*sin(a),.045,1.38*cos(a)),star(4 if k%2 else 6,.12,.045),.008,.003).turn(rot(0,math.degrees(a),0)@FL_) for k,a in enumerate([q*pi/6 for q in range(12)])]; glas(s,[((0,.0,0),(0,1,0),.12,.34),((.13,0,.05),(.8,1,.3),.07,.2),((-.12,0,.06),(-.8,1,.3),.07,.2)])
def grate(n,reg,fr,bar,glow_=None):
    @flat(n,reg,500,170)
    def _(s):
        s.mat(EARTH,0x101014,.05,.2); s.group(0); s.box((0,-.03,0),.52,.03,.52,.005)
        if glow_: s.mat(GLOW,glow_,.2,.2,.5); s.group(0); s.box((0,-.02,0),.44,.03,.44,.005)
        s.mat(*fr,.12,.8); [ (s.group(0),s.box((a*.55,.02,b*.55),.62 if b else .09,.05,.09 if b else .62,.015)) for a,b in ((1,0),(-1,0),(0,1),(0,-1))]; s.mat(*bar,.08,.7); [ (s.group(0),s.box((x,.02,0),.022,.024,.5,.006)) for x in (-.36,-.24,-.12,0,.12,.24,.36)]; s.group(0); s.box((0,.012,0),.5,.022,.022,.006)
grate('g0',0,(STONE,0x9a8670),(METAL,0x5a6478),0x5f9a4a); grate('g3',3,(METAL,0x7f8a9e),(METAL,0x5a6478),0xff8a3a); grate('g4',4,(METAL,0x8a6070),(METAL,0x9aa2b8),0xb46cff); grate('g5',5,(WOOD,0x6b503a),(METAL,0x6f7c92)); grate('g6',6,(METAL,0xf2c04c),(METAL,0xffe08c),0xffb03a); grate('g1',1,(STONE,0x8389a4),(METAL,0x9fb0cc),0x6fa8ff)
@flat('g2',2,600,170)
def _(s): R=s.R; s.mat(EARTH,0x5c422a,.2,1.2); s.group(.03); s.cyl((0,-.05,0),(0,.0,0),.62,.58,.02); [rocks(s,BO,[(.55*sin(a),.03,.55*cos(a),R.uniform(.1,.15),1.1,.7,1.)]) for a in [k*2*pi/9 for k in range(9)]]; [(s.mat(WOOD,0x4a3626,.1,1.),s.group(0),s.cap((-.3*cos(a),.05,-.3*sin(a)),(.3*cos(a),.09,.3*sin(a)),.05,.045)) for a in (.2,1.3,2.4)]; s.mat(GLOW,0xff8a3a,.2,.3,.8); s.group(.02); [s.sph((x,.05,z),.05) for x,z in ((.05,.05),(-.08,.02),(.02,-.09))]
@flat('g7',7,600,170)
def _(s): columns(s,[(.0,0,.2,.07),(.36,.0,.2,.1),(-.36,.0,.2,.05),(.18,.31,.2,.09),(-.18,.31,.2,.06),(.18,-.31,.2,.05),(-.18,-.31,.2,.1)]); s.mat(GLOW,0xb4ff7a,.05,0,.8); s.group(0); s.cyl((0,-.06,0),(0,.01,0),.5,.5,.004)
@mod('spol',420,170,100)
def kolej(s): [beam(s,(-.52,.0,z),(.52,.0,z),.09,pick(s.R,TB),.03) for z in (-.32,0,.32)]; s.mat(METAL,0x98a4b8,.08,.7); [ (s.group(0),s.box((x,.07,0),.03,.035,.5,.01),s.group(0),s.box((x,.035,0),.055,.012,.5,.006)) for x in (-.31,.31)]; bolts(s,[(x+q,.05,z) for x in (-.31,.31) for q in (-.075,.075) for z in (-.32,0,.32)],.018)
