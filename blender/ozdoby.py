# Ornaments that turn one armour into a better one. Every ornament grows from the origin along +Y and faces +Z; `k` is its size, `s.B` the way it likes to bend (up, or outwards when it already stands).
from zbroj import *
BRK=(STONE,0x131219); UP=np.array([0.,1.,0.])
class Pal:
    """a main, b edge, c soft, n horn and bone, q stone that shines, w bright metal"""
    def __init__(p,a,b,c,n=None,q=None,w=None): p.a=a; p.b=b; p.c=c; p.n=n or (BONE,0xe9dcc0); p.q=q or (GEM,0xcfd8ff); p.w=w or b
def unit(v): v=np.asarray(v,float); return v/max(1e-9,np.linalg.norm(v))
def at(s,o,d,f=(0,0,1),side=1):
    """Ornament stands at `o`, grows along `d`, looks towards `f`."""
    d=unit(d); R=along(d,f); s.frame(o,R); s.B=R.T@(np.array([side,0.,0.]) if abs(d[1])>.8 else UP); s.side=side; return s
def G(s,k=1.): glow(s,k).group(0)
def T(s,k,L,sm=4): B=s.B; return s.tub([(B[0]*b*k,y*k+B[1]*b*k,B[2]*b*k,r*k) for y,b,r in L],sm)
def sc2(P,k): return [(x*k,y*k) for x,y in P]
O={}
def oz(f): O[f.__name__]=f; return f
def sub(s,o,d,f=(0,0,1)):
    """A smaller frame inside of the present one."""
    O0,F0,B0=s.O.copy(),s.Fr.copy(),s.B.copy(); R=along(unit(d),f); s.O=O0+F0@np.asarray(o,float); s.Fr=F0@R; s.B=R.T@B0; return O0,F0,B0
def out(s,q): s.O,s.Fr,s.B=q
# ── horns, spikes, bones ──
@oz
def roh(s,P,k): M(s,P.n,.004); T(s,k,[(-.03,0,.058),(.09,.02,.052),(.2,.1,.036),(.26,.2,.02),(.28,.29,.004)]); M(s,P.b,.004); s.tor((0,.035*k,0),.056*k,.018*k); s.tor((0,.085*k,0),.052*k,.011*k)
@oz
def beran(s,P,k):
    M(s,P.n,.004); A=[(.13*sin(a)*r+.02,.13-.13*cos(a)*r,w) for a,r,w in ((0,1,.05),(.9,1.05,.052),(1.8,1.05,.05),(2.7,1.,.044),(3.6,.92,.036),(4.5,.8,.027),(5.4,.66,.016),(6.1,.6,.004))]; T(s,k,[(y,b-.02,w) for y,b,w in A]); M(s,P.b,.004); s.tor((0,.03*k,0),.055*k,.016*k)
@oz
def paroh(s,P,k):
    M(s,P.n,.004); T(s,k,[(-.02,0,.03),(.1,.02,.028),(.22,.09,.024),(.33,.2,.018),(.4,.34,.004)]); T(s,k,[(.1,.02,.02),(.13,.12,.014),(.12,.2,.003)]); T(s,k,[(.21,.08,.018),(.27,.17,.012),(.27,.27,.003)]); T(s,k,[(.31,.17,.015),(.4,.2,.01),(.47,.2,.003)])
@oz
def bodec(s,P,k): M(s,P.w,.003); s.cyl((0,-.02*k,0),(0,.27*k,0),.05*k,.003,.002); M(s,P.b,.004); s.tor((0,.01*k,0),.05*k,.016*k)
@oz
def hreben(s,P,k):
    """Row of plates like on a dragon's back."""
    for i,z in enumerate((-.12,0,.12)): M(s,P.b if i==1 else P.n,.004); l=(.2,.27,.18)[i]*k; s.prs((0,0,z*k),[(-.03*k,-.02),(.03*k,-.02),(.012*k,l*.6),(-.03*k,l)],.05*k,.01).rot(0,90,0)
@oz
def lebka(s,P,k):
    M(s,(BONE,0xe6dabc),.02,.8); s.ell((0,.085*k,0),.08*k,.08*k,.088*k); s.box((0,.022*k,.03*k),.046*k,.034*k,.04*k,.014*k); M(s,BRK,0,0); s.both(); s.ell((.03*k,.075*k,.07*k),.022*k,.022*k,.025*k); s.both(False); G(s,.9); s.both(); s.sph((.03*k,.075*k,.083*k),.011*k); s.both(False); M(s,BRK,0,0); [s.box((x*k,.0,.072*k),.003*k,.018*k,.004*k,.001) for x in (-.018,0,.018)]
@oz
def celist(s,P,k):
    """Row of fangs."""
    M(s,P.a,.01); s.tub([(-.15*k,.05*k,-.02*k,.02*k),(-.08*k,.0,.03*k,.028*k),(.08*k,.0,.03*k,.028*k),(.15*k,.05*k,-.02*k,.02*k)]); M(s,P.n,.003)
    for x in (-.12,-.05,.05,.12): s.cyl((x*k,.01*k,.03*k),(x*.86*k,(.13 if abs(x)>.1 else .09)*k,.05*k),.018*k,.002,.002)
@oz
def zebra(s,P,k):
    M(s,P.n,.004); s.tub([(0,-.05*k,0,.03*k),(0,.14*k,-.02*k,.028*k),(0,.32*k,.02*k,.02*k)]); s.both(); [s.tub([(.02*k,(.02+.1*i)*k,0,.016*k),(.12*k,(.05+.1*i)*k,-.01*k,.014*k),(.18*k,(.0+.1*i)*k,.06*k,.004*k)]) for i in range(3)]; s.both(False)
# ── fire, souls, light ──
@oz
def plamen(s,P,k): G(s,.85); T(s,k,[(-.03,0,.05),(.08,.03,.062),(.2,-.02,.04),(.34,.05,.004)]); [s.tub([(x*k,-.02*k,0,.034*k),(x*1.25*k,.08*k,0,.036*k),(x*1.05*k,.17*k,.01,.018*k),(x*1.3*k,.24*k,0,.003)]) for x in (-.07,.075)]
@oz
def duse(s,P,k): G(s,.9); [s.tub([(x*k,y*k,z*k,r*k),(x*1.1*k,(y-.07)*k,(z-.03)*k,r*.6*k),(x*1.3*k,(y-.15)*k,(z-.02)*k,.003)]) for x,y,z,r in ((-.09,.17,.03,.034),(.08,.24,-.03,.03),(.0,.36,.02,.026))]
@oz
def kruh(s,P,k): M(s,P.b,.004); s.tor((0,.2*k,0),.2*k,.012*k).rot(90,0,0); G(s,.95); s.tor((0,.2*k,0),.172*k,.011*k).rot(90,0,0)
@oz
def paprsky(s,P,k,n=9):
    for i in range(n): a=-100+200*i/(n-1); l=(.34 if i%2==0 else .24)*k; M(s,P.b if i%2==0 else P.w,.003); s.prs((0,0,0),[(-.03*k,.08*k),(.03*k,.08*k),(0,l)],.012*k,.005).rot(0,0,a)
    M(s,P.a,.004); s.tor((0,0,0),.09*k,.02*k).rot(90,0,0); G(s,.9); s.prs((0,0,.0),circle(.08*k,16),.014*k,.006)
@oz
def hvezda_(s,P,k): M(s,P.b,.003); s.prs((0,.14*k,0),star(6,.14*k,.05*k),.016*k,.006); G(s,.9); s.sph((0,.14*k,.02*k),.034*k)
@oz
def kometa(s,P,k): M(s,P.q,0,.4); s.cry((0,.0,0),.06*k,.3*k,.1*k,6).rot(4,0,0); [s.cry((x*k,-.02*k,z*k),.036*k,.2*k,.07*k,5).rot(z*90,0,-x*210) for x,z in ((-.08,.02),(.08,-.01),(.01,-.07))]; G(s,.9); s.sph((0,.02*k,.055*k),.03*k)
# ── stones ──
@oz
def krystal(s,P,k): M(s,P.q,0,.4); s.cry((0,-.02*k,0),.05*k,.26*k,.09*k,6); s.cry((.05*k,-.02*k,.02*k),.034*k,.17*k,.06*k,5).rot(8,0,-26); s.cry((-.05*k,-.02*k,-.01*k),.036*k,.19*k,.06*k,5).rot(-6,0,24); s.cry((0,-.02*k,-.05*k),.03*k,.15*k,.05*k,5).rot(-26,0,4)
@oz
def kamen(s,P,k): M(s,P.b,.004); s.lat((0,0,0),[(.05*k,-.03*k),(.075*k,-.02*k),(.078*k,.018*k),(.056*k,.03*k)]); M(s,P.q,0,.3); s.ell((0,.026*k,0),.052*k,.036*k,.052*k)
@oz
def strep(s,P,k):
    for x,l,a,z in ((0,.36,4,0),(-.09,.27,22,.02),(.09,.25,-24,-.02),(.02,.2,-8,.07),(-.15,.16,44,-.02)): M(s,P.w,.0,.2); s.prs((x*k*.5,-.02*k,z*k),[(-.045*k,0),(.03*k,.02*k),(.05*k,l*.55*k),(.0,l*k),(-.04*k,l*.7*k)],.014*k,.004).rot(z*160,0,a)
    G(s,.8); s.prs((0,.05*k,.022*k),[(-.007*k,0),(.007*k,0),(.004*k,.22*k),(-.004*k,.22*k)],.004,.002).rot(0,0,4)
# ── wings and feathers ──
@oz
def pera(s,P,k,n=5):
    """Wing of feathers: the long ones up, the short ones aside, towards the way it bends."""
    e=1 if s.B[0]>=0 else -1
    for i in range(n): M(s,P.c if i%2 else P.w,.004,.7); l=(.38-.045*i)*k; s.prs((0,.01*k,(.012*i-.02)*k),feather(l,.056*k),.012*k,.005).rot(-4,0,e*(8-22*i)).sdd(.1*i)
    M(s,P.b,.005); s.ell((0,.03*k,.01*k),.055*k,.075*k,.05*k)
@oz
def kridlo(s,P,k,n=7):
    """Big wing for the back; `s.side` says which one."""
    e=s.side; M(s,P.b,.006); s.tub([(0,0,0,.034*k),(e*.16*k,.16*k,-.03*k,.036*k),(e*.34*k,.3*k,-.05*k,.026*k),(e*.5*k,.28*k,-.06*k,.012*k)])
    for i in range(n): u=i/(n-1); x=e*(.06+.42*u)*k; y=(.1+.62*u-.5*u*u)*k; l=(.3+.26*sin(u*2.4+.35))*k; M(s,P.w if i%2==0 else P.c,.004,.7); s.prs((x,y,(-.03-.012*(i%2))*k),feather(l,.066*k),.012*k,.005).rot(0,0,-e*(168-62*u)).sdd(.13*i)
    for i in range(n-2): u=(i+.5)/(n-2); M(s,P.a,.004,.7); s.prs((e*(.07+.38*u)*k,(.13+.56*u-.46*u*u)*k,.008*k),feather(.19*k,.05*k),.011*k,.005).rot(0,0,-e*(160-66*u)).sdd(.07*i)
@oz
def netopyr(s,P,k):
    """Wing of skin on long fingers."""
    e=s.side; M(s,P.c,.004,.6); Q=[(0,0),(e*.1,.2),(e*.24,.4),(e*.36,.27),(e*.52,.3),(e*.44,.1),(e*.5,-.04),(e*.33,.0),(e*.26,-.16),(e*.12,-.05)]; s.prs((0,0,-.012*k),sc2(Q,k),.008*k,.003).bend(.0,.0); M(s,P.n,.005); s.tub([(0,-.02*k,0,.03*k),(e*.1*k,.2*k,0,.027*k),(e*.24*k,.42*k,0,.016*k),(e*.25*k,.5*k,.01*k,.003)]); [s.tub([(e*.22*k,.39*k,0,.017*k),(e*x*k,y*k,.004*k,.013*k),(e*X*k,Y*k,0,.003)]) for x,y,X,Y in ((.37,.36,.53,.31),(.37,.2,.51,-.05),(.27,.12,.26,-.17))]
@oz
def hriva_(s,P,k):
    """Plume of hair."""
    M(s,(HAIR,P.c[1]),.02*k,1.3); T(s,k,[(-.03,0,.04),(.12,.02,.062),(.25,.12,.066),(.3,.27,.05),(.24,.4,.02)])
@oz
def kozich_(s,P,k):
    M(s,(FUR,P.c[1]),.03*k,1.); [s.ell((x*k,y*k,z*k),.1*k,.075*k,.1*k) for x,y,z in ((-.13,.0,.05),(0,.03,.08),(.13,.0,.05),(-.12,.0,-.07),(.02,.03,-.08),(.13,.0,-.06))]
# ── crafts ──
@oz
def ozub(s,P,k,n=10,g=True):
    R=.17*k; Q=[]
    for i in range(n): a=i*2*pi/n; w=pi/n*.5; Q+=[(R*sin(a-w*1.25),R*cos(a-w*1.25)),(R*1.22*sin(a-w*.75),R*1.22*cos(a-w*.75)),(R*1.22*sin(a+w*.75),R*1.22*cos(a+w*.75)),(R*sin(a+w*1.25),R*cos(a+w*1.25))]
    M(s,P.b,.004); s.prs((0,.16*k,0),Q,.022*k,.006); M(s,BRK,0,0); s.prs((0,.16*k,0),circle(.115*k,18),.024*k,.004); M(s,P.w,.004); s.prs((0,.16*k,0),circle(.12*k,18),.02*k,.005).rim(.014*k); [s.box((0,.16*k,0),.012*k,.115*k,.018*k,.004).rot(0,0,a) for a in (0,60,120)]
    if g: G(s,.9); s.sph((0,.16*k,.018*k),.034*k)
@oz
def zvonek(s,P,k): M(s,P.b,.004,.3); s.lat((0,.02*k,0),[(.02*k,.2*k),(.045*k,.19*k),(.06*k,.13*k),(.075*k,.06*k),(.1*k,.02*k),(.105*k,0),(.09*k,-.004*k),(.05*k,.06*k)]); s.tor((0,.235*k,0),.026*k,.009*k).rot(90,0,0); M(s,P.n,.003); s.sph((0,.004*k,0),.03*k)
@oz
def pistal(s,P,k):
    for i,x in enumerate((-.13,-.065,0,.065,.13)): l=(.24,.34,.42,.34,.24)[i]*k; M(s,P.w if i%2 else P.b,.004,.3); s.cyl((x*k,-.02*k,0),(x*k,l,0),.028*k,.028*k,.006); M(s,BRK,0,0); s.cyl((x*k,l-.004,0),(x*k,l+.004,0),.02*k,.02*k,.001); s.box((x*k,.08*k,.027*k),.014*k,.01*k,.004*k,.002)
    M(s,P.a,.004); s.box((0,.16*k,.012*k),.17*k,.02*k,.03*k,.008)
@oz
def hlaven(s,P,k):
    M(s,P.a,.006,.4); s.cyl((0,-.1*k,0),(0,.3*k,0),.075*k,.058*k,.012*k); M(s,P.b,.004); [s.tor((0,y*k,0),r*k,.014*k) for y,r in ((-.04,.078),(.1,.072),(.24,.066))]; s.lat((0,.3*k,0),[(.05*k,-.02*k),(.078*k,-.01*k),(.08*k,.015*k),(.05*k,.02*k)]); G(s,.75); s.cyl((0,.31*k,0),(0,.327*k,0),.04*k,.04*k,.002)
@oz
def doutnak(s,P,k):
    for x,z in ((-.045,.02),(.045,.02),(0,-.045)): M(s,(CLAY,0xc8402c),.004,.4); s.cyl((x*k,-.03*k,z*k),(x*k,.22*k,z*k),.042*k,.042*k,.008); M(s,(ROPE,0xd8c49a),.003); s.tub([(x*k,.21*k,z*k,.008*k),(x*1.3*k,.28*k,z*k,.007*k),(x*.4*k,.33*k,z*k,.006*k)]); G(s,.95); s.sph((x*.4*k,.34*k,z*k),.016*k)
    M(s,P.b,.004); s.lat((0,.08*k,0),[(.05*k,-.024*k),(.096*k,-.02*k),(.096*k,.02*k),(.05*k,.024*k)])
@oz
def civka(s,P,k): M(s,P.w,.004,.3); s.cyl((0,-.04*k,0),(0,.3*k,0),.034*k,.026*k,.006); M(s,P.b,.003); [s.tor((0,(.03+.055*i)*k,0),(.086-.006*i)*k,.018*k) for i in range(5)]; G(s,.95); s.sph((0,.35*k,0),.052*k)
@oz
def banka(s,P,k): M(s,(ICE,0xcfe8ee),.01,.2); s.lat((0,0,0),[(.03*k,-.02*k),(.1*k,0),(.12*k,.06*k),(.1*k,.13*k),(.04*k,.18*k),(.034*k,.25*k),(.048*k,.26*k),(.046*k,.275*k),(.02*k,.275*k)]); G(s,.9); s.lat((0,.0,0),[(.06*k,.004*k),(.123*k,.03*k),(.125*k,.07*k),(.117*k,.1*k),(.06*k,.104*k)]); M(s,(WOOD,0x8a5c34),.004); s.cyl((0,.26*k,0),(0,.31*k,0),.03*k,.034*k,.006); M(s,P.b,.004); s.tor((0,.19*k,0),.044*k,.012*k)
@oz
def deska(s,P,k):
    """Tablet with a word."""
    M(s,P.a,.008,.8); s.prs((0,.16*k,0),[(-.1*k,-.15*k),(.1*k,-.15*k),(.105*k,.1*k),(.05*k,.17*k),(-.05*k,.17*k),(-.105*k,.1*k)],.026*k,.01); M(s,P.b,.004); s.prs((0,.16*k,0),[(-.105*k,-.155*k),(.105*k,-.155*k),(.11*k,.105*k),(.052*k,.175*k),(-.052*k,.175*k),(-.11*k,.105*k)],.03*k,.008).rim(.016*k); G(s,.95); [s.prs((x*k,y*k,.029*k),L,.004*k,.001) for x,y,L in ((-.03,.21,sc2([(-.03,-.05),(-.018,-.05),(-.018,.04),(.03,.04),(.03,.055),(-.03,.055)],k)),(.035,.2,sc2([(-.008,-.05),(.008,-.05),(.012,.05),(-.012,.05)],k)),(0,.09,sc2([(-.06,-.012),(.06,-.012),(.06,.012),(.02,.012),(.02,.045),(.004,.045),(.004,.012),(-.06,.012)],k)))]
@oz
def vahadlo(s,P,k):
    """Cross of a puppeteer with its strings."""
    M(s,(WOOD,P.a[1]),.006); s.box((0,.26*k,0),.2*k,.02*k,.024*k,.008); s.box((0,.27*k,0),.024*k,.02*k,.15*k,.008); M(s,P.b,.004); [s.sph((x*k,.26*k,z*k),.028*k) for x,z in ((-.2,0),(.2,0),(0,.15),(0,-.15))]; s.sph((0,.29*k,0),.034*k); G(s,.6); [s.cyl((x*k,.25*k,z*k),(x*.6*k,-.03*k,z*.6*k),.006*k,.006*k,.001) for x,z in ((-.2,0),(.2,0),(0,.15),(0,-.15))]
@oz
def hodiny_(s,P,k): M(s,P.b,.004); [s.lat((0,y*k,0),[(.02*k,-.014*k),(.09*k,-.012*k),(.09*k,.012*k),(.02*k,.014*k)]) for y in (.0,.26)]; [s.cyl((.075*sin(a)*k,0,.075*cos(a)*k),(.075*sin(a)*k,.26*k,.075*cos(a)*k),.009*k,.009*k,.002) for a in (.5,2.6,4.7)]; G(s,.8); s.lat((0,.13*k,0),[(.02*k,-.115*k),(.06*k,-.105*k),(.058*k,-.05*k),(.012*k,0),(.03*k,.03*k),(.02*k,.036*k)]); M(s,(ICE,0xd6eaf4),.003,.2); s.lat((0,.13*k,0),[(.02*k,.036*k),(.05*k,.05*k),(.062*k,.1*k),(.02*k,.115*k)])
# ── weapons and banners ──
@oz
def sekera(s,P,k): M(s,P.b,.005); s.cyl((0,-.06*k,0),(0,.3*k,0),.024*k,.02*k,.006); e=s.side; M(s,P.w,.003,.3); s.prs((e*.02*k,.2*k,0),[(e*x*k,y*k) for x,y in ((0,-.05),(.09,-.12),(.17,-.13),(.2,.0),(.17,.13),(.09,.1),(0,.05))],.018*k,.012*k); G(s,.7); s.prs((e*.1*k,.2*k,.018*k),[(-.012*k,-.05*k),(.012*k,-.05*k),(.012*k,.05*k),(-.012*k,.05*k)],.003,.001)
@oz
def cepel(s,P,k): M(s,P.w,.002,.3); s.prs((0,0,0),[(-.036*k,0),(.036*k,0),(.03*k,.26*k),(0,.4*k),(-.03*k,.26*k)],.014*k,.004); M(s,P.b,.004); s.box((0,0,0),.075*k,.018*k,.026*k,.008); G(s,.8); s.prs((0,.04*k,0),[(-.007*k,0),(.007*k,0),(.002*k,.24*k),(-.002*k,.24*k)],.016*k,.001)
@oz
def mec_(s,P,k): M(s,P.w,.002,.3); s.prs((0,.1*k,0),[(-.045*k,0),(.045*k,0),(.04*k,.5*k),(0,.62*k),(-.04*k,.5*k)],.014*k,.004); M(s,P.b,.004); s.tub([(-.14*k,.06*k,0,.018*k),(0,.1*k,0,.026*k),(.14*k,.06*k,0,.018*k)]); s.sph((0,-.12*k,0),.034*k); M(s,P.c,.003); s.cyl((0,-.1*k,0),(0,.08*k,0),.02*k,.022*k,.005)
@oz
def sipy(s,P,k):
    M(s,(LEATHER,P.c[1]),.01); s.cyl((0,-.2*k,0),(0,.14*k,0),.062*k,.076*k,.02*k); M(s,P.b,.004); s.tor((0,.13*k,0),.076*k,.013*k); s.tor((0,-.12*k,0),.067*k,.012*k)
    for x,z,l in ((-.03,.02,.34),(.03,.02,.37),(0,-.03,.36),(.0,.045,.31)): M(s,(WOOD,0xb08a54),.002); s.cyl((x*k,.1*k,z*k),(x*1.6*k,l*k,z*1.6*k),.008*k,.008*k,.001); M(s,P.w,.002); [s.prs((x*1.5*k,(l-.02)*k,z*1.5*k),[(0,-.05*k),(.03*k,-.03*k),(.03*k,.04*k),(0,.02*k),(-.03*k,.04*k),(-.03*k,-.03*k)],.004*k,.001).rot(0,a,0) for a in (0,90)]
@oz
def prapor(s,P,k):
    M(s,(WOOD,0x5a4028),.003); s.cyl((0,-.1*k,0),(0,.62*k,0),.014*k,.012*k,.003); M(s,P.b,.003); s.cyl((0,.61*k,0),(0,.72*k,0),.024*k,.002,.002); e=s.side; M(s,P.c,.004,.8); s.prs((e*.12*k,.42*k,0),[(e*x*k,y*k) for x,y in ((-.12,.15),(.0,.17),(.14,.13),(.2,.15),(.13,.02),(.2,-.1),(.12,-.13),(.0,-.1),(-.12,-.12))],.007*k,.003).folds(4,.012*k); M(s,P.b,.003); s.prs((e*.1*k,.43*k,0),star(4,.055*k,.02*k),.011*k,.003)
@oz
def stit_(s,P,k):
    Q=spline([(-.13,.16),(0,.18),(.13,.16),(.135,.0),(.08,-.13),(0,-.2),(-.08,-.13),(-.135,.0)],3); M(s,P.b,.006); s.prs((0,.1*k,0),sc2(Q,k),.026*k,.01).bend(-1.2,0); M(s,P.c,.004,.5); s.prs((0,.1*k,.012*k),sc2(Q,.84*k),.026*k,.008).bend(-1.2,0); M(s,P.w,.003); s.prs((0,.11*k,.036*k),star(4,.075*k,.026*k),.008*k,.003)
@oz
def paveza(s,P,k):
    """Big wooden shield of the wagons."""
    M(s,(WOOD,0x7a5430),.004); [s.box((x*k,.14*k,0),.038*k,.2*k,.018*k,.006) for x in (-.08,0,.08)]; M(s,P.b,.004); s.box((0,.26*k,.004*k),.13*k,.018*k,.024*k,.006); s.box((0,.02*k,.004*k),.13*k,.018*k,.024*k,.006); M(s,P.c,.004,.4); s.prs((0,.14*k,.022*k),[(-.05*k,.06*k),(.05*k,.06*k),(.034*k,.01*k),(.01*k,-.01*k),(.01*k,-.045*k),(.034*k,-.06*k),(-.034*k,-.06*k),(-.01*k,-.045*k),(-.01*k,-.01*k),(-.034*k,.01*k)],.006*k,.002)
@oz
def kalich(s,P,k): M(s,P.b,.004,.3); s.lat((0,0,0),[(.02*k,-.01*k),(.075*k,0),(.06*k,.02*k),(.018*k,.05*k),(.02*k,.09*k),(.07*k,.13*k),(.09*k,.2*k),(.095*k,.26*k),(.08*k,.26*k),(.03*k,.17*k)]); M(s,P.q,0); [s.sph((.083*sin(a)*k,.18*k,.083*cos(a)*k),.018*k) for a in (0,1.57,3.14,4.71)]; G(s,.95); s.lat((0,.22*k,0),[(.02*k,-.01*k),(.082*k,0),(.084*k,.02*k),(.02*k,.03*k)])
@oz
def podkova(s,P,k): A=[(.13*sin(a),.13-.13*cos(a)) for a in np.linspace(.55,5.73,16)]; I=[(.082*sin(a),.13-.082*cos(a)) for a in np.linspace(5.63,.65,16)]; M(s,P.w,.004,.4); s.prs((0,.0,0),sc2(A+I,k),.02*k,.006); M(s,BRK,0,0); [s.sph((.106*sin(a)*k,(.13-.106*cos(a))*k,.019*k),.009*k) for a in (1.2,2.,2.8,3.5,4.3,5.1)]
# ── nature ──
@oz
def listy(s,P,k):
    for i,(a,b,l) in enumerate(((0,-8,.24),(50,-22,.2),(-52,-20,.2),(96,-34,.16),(-98,-34,.16))): M(s,(LEAF,P.c[1]) if i%2==0 else (LEAF,P.b[1]),.004,.8); s.prs((0,0,.01*i*k),spline([(0,0),(-.05,.3*l/.24*.24),(-.055,.14),(0,l),(.055,.14),(.05,.07)],3) if 0 else spline(sc2([(0,0),(-.05,.09),(-.035,l*.75),(0,l),(.035,l*.75),(.05,.09)],k),3),.008*k,.003).rot(b,0,a).sdd(.1*i)
@oz
def houby(s,P,k):
    for x,z,h,r in ((0,0,.2,.1),(-.1,.03,.12,.07),(.09,.04,.1,.06)): M(s,(SKIN,0xe8dcc4),.01,.4); s.cyl((x*k,-.03*k,z*k),(x*1.15*k,h*k,z*k),.028*k*r/.08,.022*k*r/.08,.008*k); M(s,(SKIN,P.c[1]),.006,.5); s.lat((x*1.15*k,h*k,z*k),[(.02*k,-.012*k),(r*k,-.02*k),(r*1.04*k,.0),(r*.8*k,r*.5*k),(r*.35*k,r*.74*k),(.01*k,r*.78*k)]); G(s,.8); [s.sph(((x*1.15+r*.62*sin(a))*k,(h+r*.52)*k,(z+r*.62*cos(a))*k),r*.15*k) for a in (.3,2.2,4.3)]
@oz
def chapadlo(s,P,k):
    M(s,P.c,.01,.6); T(s,k,[(-.04,0,.06),(.1,-.03,.052),(.24,.0,.042),(.34,.1,.032),(.34,.22,.022),(.25,.25,.012),(.21,.19,.004)]); M(s,P.n,.003,.3)
    for y,b,r in ((.04,.03,.02),(.13,.02,.018),(.22,.045,.016),(.29,.1,.013)): B=s.B; s.sph((B[0]*b*k+.02*k,y*k+B[1]*b*k,B[2]*b*k+.036*k),r*k)
@oz
def oko(s,P,k): M(s,P.a,.012); s.sph((0,.06*k,0),.092*k); G(s,.95); s.ell((0,.062*k,.055*k),.056*k,.056*k,.05*k); M(s,BRK,0,0); s.ell((0,.062*k,.098*k),.012*k,.044*k,.012*k); M(s,P.b,.004); s.tor((0,.062*k,.052*k),.066*k,.016*k).rot(90,0,0).scale(1.15,1,.9)
@oz
def kapky(s,P,k): M(s,P.w,.04*k,0); [s.sph((x*k,y*k,z*k),r*k) for x,y,z,r in ((0,.02,0,.07),(.05,.1,.02,.052),(.02,.18,-.01,.042),(-.03,.25,.01,.034))]; M(s,P.w,0,0); s.sph((.02*k,.34*k,0),.026*k); s.sph((-.05*k,.4*k,.01*k),.018*k)
@oz
def vir_(s,P,k):
    M(s,P.c,.004,.3); s.tub([((.13+.05*u)*sin(u*7.5)*k,(.02+.3*u)*k,(.13+.05*u)*cos(u*7.5)*k,(.02+.016*sin(u*3.1))*k) for u in np.linspace(0,1,12)],3); G(s,.7); s.tub([((.09+.03*u)*sin(u*7.5+3)*k,(.04+.34*u)*k,(.09+.03*u)*cos(u*7.5+3)*k,.012*k) for u in np.linspace(0,1,10)],3)
@oz
def vejir(s,P,k):
    """Ribbons in the wind."""
    for x,l,m in ((-.08,.44,P.c),(.02,.54,P.w),(.1,.4,P.c)): M(s,(CLOTH,m[1]),.006,.6); s.tub([(x*k,0,0,.05*k),(x*1.3*k,l*.35*k,-.05*k,.052*k),(x*1.1*k,l*.7*k,-.02*k,.042*k),(x*1.6*k,l*k,-.08*k,.006*k)]).scale(1,1,.32)
@oz
def koralky(s,P,k): M(s,(WOOD,P.a[1]),.003,.3); [s.sph((.15*sin(a)*k,(.12-.15*cos(a)*.9)*k,.03*k),.031*k) for a in np.linspace(-2.5,2.5,11)]; M(s,P.b,.004); s.sph((0,-.03*k,.035*k),.044*k)
@oz
def pernik(s,P,k): Q=spline(sc2([(0,-.13),(.1,-.02),(.15,.07),(.09,.14),(0,.09),(-.09,.14),(-.15,.07),(-.1,-.02)],k),3); M(s,(CLAY,0x9a5a2c),.008,.5); s.prs((0,.13*k,0),Q,.026*k,.012); M(s,(CLAY,0xfaf4ea),.003,.2); s.prs((0,.132*k,0),shift(Q,s=.86,y=.012*k),.03*k,.006).rim(.014*k); s.sph((0,.13*k,.027*k),.016*k); [s.sph((x*k,.16*k,.027*k),.011*k) for x in (-.05,.05)]
@oz
def poklicka(s,P,k): M(s,(CLAY,0xeee9dc),.006,.3); s.lat((0,0,0),[(.06*k,-.02*k),(.1*k,0),(.12*k,.07*k),(.1*k,.14*k),(.11*k,.15*k),(.04*k,.17*k)]); M(s,(CLAY,P.b[1]),.004,.3); s.lat((0,.15*k,0),[(.02*k,-.006*k),(.125*k,0),(.12*k,.016*k),(.05*k,.045*k),(.014*k,.05*k)]); s.sph((0,.215*k,0),.022*k); s.tor((0,.05*k,0),.118*k,.01*k); G(s,.9); s.tor((0,.146*k,0),.108*k,.01*k)
# ── heads of beasts for shoulders and helmets ──
def zver(s,P,k,kind='vlk'):
    """Looks along +Z, stands on +Y."""
    fur=(FUR if kind in ('vlk','krysa','lev') else SCALE if kind=='drak' else LEATHER if kind=='kun' else METAL,P.a[1]); j=1.15 if kind=='kun' else .8 if kind=='lev' else 1.
    M(s,fur,.02*k,.8); s.ell((0,.09*k,-.02*k),.088*k,.085*k,.1*k); s.tub([(0,.085*k,.04*k,.062*k),(0,.065*k,.13*k*j,.044*k),(0,.055*k,.19*k*j,.034*k)]); M(s,BRK,.004,0); s.ell((0,.07*k,.222*k*j),.022*k,.016*k,.014*k)
    s.both(); M(s,fur,.004,.7)
    if kind in ('vlk','kun'): s.prs((.05*k,.15*k,-.03*k),sc2([(-.03,0),(.03,0),(.016,.11 if kind=='vlk' else .085)],k),.016*k,.006*k).rot(-12,10,-14)
    if kind=='krysa': s.sph((.066*k,.16*k,-.03*k),.036*k)
    if kind=='drak': M(s,P.n,.004); s.tub([(.05*k,.14*k,-.04*k,.024*k),(.08*k,.21*k,-.12*k,.017*k),(.09*k,.23*k,-.21*k,.003)])
    G(s,.95); s.ell((.045*k,.105*k,.072*k),.014*k,.011*k,.012*k); M(s,P.n,.002); s.cyl((.024*k,.045*k,.165*k*j),(.022*k,.0,.175*k*j),.009*k,.001,.001); s.both(False)
    if kind=='lev':
        for i in range(11): a=i*2*pi/11; M(s,(HAIR,P.b[1]),.01*k,1.2); s.tub([(.07*sin(a)*k,(.085+.07*cos(a))*k,-.03*k,.034*k),(.14*sin(a)*k,(.085+.14*cos(a))*k,-.03*k,.034*k),(.19*sin(a)*k,(.085+.18*cos(a))*k,-.06*k,.006*k)])
    if kind=='kun': M(s,(HAIR,P.b[1]),.01*k,1.2); s.tub([(0,.17*k,.0,.018*k),(0,.24*k,-.05*k,.034*k),(0,.18*k,-.15*k,.034*k),(0,.06*k,-.2*k,.01*k)]).scale(.7,1,1)
for q in ('vlk','lev','drak','kun','krysa'): O['z_'+q]=(lambda s,P,k,q=q: zver(s,P,k,q))
@oz
def jelen(s,P,k): lebka(s,P,k*.9); q=sub(s,(.05*k,.14*k,-.01*k),(.5,1,0)); s.B=s.Fr.T@np.array([1.,0,0]); paroh(s,P,k*.62); out(s,q); q=sub(s,(-.05*k,.14*k,-.01*k),(-.5,1,0)); s.B=s.Fr.T@np.array([-1.,0,0]); paroh(s,P,k*.62); out(s,q)
@oz
def mesic(s,P,k): M(s,P.w,.004,.3); s.prs((0,.15*k,0),sc2(moon(.17,.74,.3),k),.02*k,.007); G(s,.9); s.sph((0,.15*k,0),.036*k)
@oz
def blesk_(s,P,k): M(s,P.b,.003,.3); s.prs((0,.2*k,0),shift(BOLT,s=.42*k),.02*k,.006); G(s,.9); s.prs((0,.2*k,0),shift(BOLT,s=.26*k),.026*k,.003)
@oz
def retez_(s,P,k):
    D=-(s.Fr.T@UP); p=np.zeros(3); M(s,P.w,.003,.4)
    for i in range(5): q=p+D*.046*k*i+np.array([0,.02*k,0]); s.tor(tuple(q),.026*k,.0085*k).turn(along(D,(0,0,1) if i%2 else (1,0,0.01))).rot(90,0,0).scale(1,1,1.35)
@oz
def koruna_(s,P,k,n=7):
    """Open ring with points: only for the top of a head."""
    M(s,P.b,.005,.3); s.lat((0,0,0),[(.15*k,-.03*k),(.175*k,-.025*k),(.178*k,.03*k),(.155*k,.034*k)]); [ (M(s,P.b,.003,.3),s.prs((.165*sin(a)*k,.02*k,.165*cos(a)*k),sc2([(-.034,0),(.034,0),(.02,.07),(0,.15 if i%2==0 else .1),(-.02,.07)],k),.012*k,.004).rot(0,math.degrees(a),0).rot(8,0,0)) for i,a in enumerate(np.linspace(0,2*pi,n,endpoint=False))]; M(s,P.q,0); [s.sph((.176*sin(a)*k,.0,.176*cos(a)*k),.02*k) for a in np.linspace(0,2*pi,n,endpoint=False)]
# ── what the poor wear ──
@oz
def zaplata(s,P,k): M(s,(CLOTH,0x8a7450),.004,.9); s.prs((0,.012*k,0),sc2([(-.07,-.06),(.06,-.07),(.075,.05),(-.05,.07)],k),.014*k,.004).rot(-90,0,0); M(s,(ROPE,0xd8c8a0),.002); [s.cap((x*k,.026*k,z*k),(x*1.3*k,.024*k,z*1.3*k),.006*k,.005*k) for x,z in ((-.06,.0),(.062,.01),(.0,.062),(.01,-.062))]
@oz
def provaz(s,P,k): M(s,(ROPE,0xb89c6a),.004,1.); [s.tor((0,y*k,0),r*k,.016*k).rot(3*i,0,4*i-5) for i,(y,r) in enumerate(((0,.16),(.03,.162),(.06,.16)))]; s.tub([(.12*k,.03*k,.11*k,.015*k),(.15*k,-.03*k,.13*k,.014*k),(.14*k,-.1*k,.13*k,.006*k)])
