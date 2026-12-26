# Fittings of the interface: forged frames, plates of buttons, slots for things, slate and parchment. Painted by the same painter as the world.
#   python ramy.py [name,name…]
import sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from zaklad import *
import cv2; from PIL import Image
OUT=D+'/../assets'; D_=D; IRON=(METAL,0x323a4c,.12,1.); IRL=(METAL,0x5c6780,.1,.8); BRA=(METAL,0xc8953c,.1,.8); BRL=(METAL,0xf2c878,.06,.4)
def cham(w,h,c): return [(-w+c,-h),(w-c,-h),(w,-h+c),(w,h-c),(w-c,h),(-w+c,h),(-w,h-c),(-w,-h+c)]
def hoop(s,w,h,c,t,z,th,mat,k=None,r=.012):
    """Closed frame of eight straight pieces: w h half sizes, c cut corner, t width of the bar."""
    P=cham(w,h,c); s.mat(*mat); s.group(.004); n=len(P)
    for i in range(n): a,b=np.array(P[i]),np.array(P[(i+1)%n]); d=(b-a)/np.linalg.norm(b-a); q=np.array([-d[1],d[0]])*t/2; L=np.linalg.norm(b-a)/2+t*.21; m=(a+b)/2+q; s.box((m[0],m[1],z),L,t/2,th,r).rot(0,0,math.degrees(math.atan2(d[1],d[0]))).axis((d[0],d[1],0))
def corners4(w,h): return [(x,y) for x in (-1,1) for y in (-1,1)]
def rivet(s,x,y,z,r,mat=BRL): s.mat(*mat); s.group(0); s.ell((x,y,z),r,r,r*.6)
def shoot(name,S,W,H,w,h,q=86,spp=24,png=False,dark=None,M=None):
    """W x H pixels over a window of 2w x 2h metres, seen straight on."""
    reset(); world((0,0,0)); b=S.build(); o=dense(S,b); paint(o,S)
    if M is not None: E=np.eye(4); E[:3,:3]=M; o.matrix_world=Matrix([list(r) for r in E])
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); cam.type='ORTHO'; cam.ortho_scale=2*max(w,h); co.location=(0,0,5); s=bpy.context.scene; s.camera=co; s.render.resolution_x=W; s.render.resolution_y=H; s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; s.cycles.samples=spp; s.cycles.use_denoising=False; s.render.filepath='/tmp/ram.png'; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True); im=cv2.cvtColor(cv2.imread('/tmp/ram.png',cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA)
    if dark: im=dark(im.astype(np.float32)/255); im=np.clip(im*255+.5,0,255).astype(np.uint8)
    Image.fromarray(im,'RGBA').save('%s/r_%s.webp'%(OUT,name),quality=q,method=6); print(name,W,H,os.path.getsize('%s/r_%s.webp'%(OUT,name))//1024,'kB',flush=True)
R={}
def ram(f): R[f.__name__]=f; return f
@ram
def okraj(): # frame of a panel: iron bar, brass line, brass corners with rivets
    s=Soch('okraj',300,0); s.fine=.5; s.lo=-1.2; s.hi=1.2; hoop(s,1,1,.2,.13,0,.06,IRON,r=.05); hoop(s,.985,.985,.195,.03,.045,.02,BRA,r=.008); hoop(s,.885,.885,.155,.022,.03,.02,IRL,r=.006)
    for x,y in corners4(1,1): s.mat(*BRA); s.group(.01); s.prs((x*.8,y*.8,.05),[(x*a,y*b) if x*y>0 else (x*b,y*a) for a,b in ((-.14,.215),(.03,.215),(.215,.03),(.215,-.14),(.09,-.14),(.075,-.02),(-.02,.075),(-.14,.09))],.045,.014); rivet(s,x*.885,y*.885,.1,.034); rivet(s,x*.71,y*.955,.1,.02); rivet(s,x*.955,y*.71,.1,.02)
    shoot('okraj',s,256,256,1.02,1.02)
def ramek(name,rim,W,H,w,h): # frame of a button; what is inside is another picture, so nothing shows where the pieces of the frame meet
    s=Soch(name,260,0); s.fine=.6; s.lo=-h*1.1; s.hi=h*1.1; hoop(s,w,h,.19,.085,.03,.06,rim)
    for x,y in corners4(1,1): rivet(s,x*(w-.155),y*(h-.155),.055,.032,BRL)
    def stin(i): a=i[:,:,3]; g=cv2.GaussianBlur(a,(0,0),3.2); y,x=np.mgrid[0:H,0:W]; px=W/(2*(w+.02)); q=(w-abs((x+.5)/px-w-.02)>.05)&(h-abs((y+.5)/px-h-.02)>.05)&((w-abs((x+.5)/px-w-.02))+(h-abs((y+.5)/px-h-.02))>.26); k=np.clip(g*.75,0,1)*q; A=np.maximum(a,k); return np.dstack([i[:,:,:3]*(a/np.maximum(A,1e-3))[:,:,None]+np.array([.04,.015,.01])*(1-a/np.maximum(A,1e-3))[:,:,None],A])
    shoot(name,s,W,H,w+.02,h+.02,dark=stin)
def plat(name,c,k): # painted field of a button
    s=Soch(name,200,0); s.fine=.5; s.lo=-.62; s.hi=.62; s.mat(PLAIN,c,.12,0); s.group(0); s.box((0,0,-.05),1.6,.6,.05,.01); shoot(name,s,384,128,1.5,.5,q=80)
@ram
def hlavni(): ramek('hlavni',(METAL,0xd9762c,.08,.7),384,192,2,1); plat('zar',0xf98330,1) # hot plate: what glows can be used now
@ram
def vedlejsi(): ramek('vedlejsi',(METAL,0x566078,.1,.8),384,192,2,1); plat('ocel',0x333c52,1)
@ram
def misto(): # slots by rarity; 5 chosen, 6 not yet found
    for i,(c,g) in enumerate(((0x7d889c,0x20242f),(0x3f8fe0,0x15273f),(0x9a55e0,0x281a3d),(0xf0a02c,0x35260f),(0xf06aa8,0x3a1a2c),(0xf6e6bc,0x2a2c36),(0x232936,0x0f1118))):
        s=Soch('misto%d'%i,240,0); s.fine=.6; s.lo=-1.1; s.hi=1.1; s.edge=.4 if i==6 else 1.; s.mat(PLAIN,g,.16,.0); s.group(0); s.prs((0,0,-.05),cham(.93,.93,.18),.03,.02); hoop(s,1,1,.2,.15 if i==5 else .13,.02,.07,(METAL,c,.1,.9),r=.05); hoop(s,.9,.9,.17,.03,.05,.03,(METAL,0x0e1016,.05,.2),r=.006)
        shoot('misto%d'%i,s,128,128,1.02,1.02)
@ram
def podklad(): # slate under the words: big calm slabs, hardly any contrast
    s=Soch('podklad',300,0); s.fine=.42; s.lo=-1.4; s.hi=1.4; s.edge=.5; s.mat(STONE,0x5a6072,.12,.5); s.group(0); s.box((0,0,-.1),1.1,1.1,.1,.01)
    def ton(i):
        g=i[:,:,:3].mean(2,keepdims=True); g=(g-g.mean())/max(1e-3,g.std()); B=64; w=np.linspace(0,1,B+2)[1:-1]; w=w*w*(3-2*w)
        for ax in (0,1): g=np.moveaxis(g,ax,0); n=g.shape[0]; h=g[:n-B].copy(); h[:B]=g[:B]*w[:,None,None]+g[n-B:]*(1-w)[:,None,None]; g=np.moveaxis(h,0,ax)
        c=np.array([.088,.099,.138])*(1+np.clip(g,-2.4,2.4)*.17); return np.dstack([c,np.ones(c.shape[:2])])
    shoot('podklad',s,448,448,1,1,q=80,dark=ton)
def wob(P,k,sd): R=__import__('random').Random(sd); return [(x+R.uniform(-k,k),y+R.uniform(-k,k)) for x,y in P]
@ram
def svitek(): # sheet of parchment for a word
    s=Soch('svitek',330,0); s.fine=.7; s.lo=-1.1; s.hi=1.15; E=[]; n=9
    for a,b in (((-.98,-1.04),(.98,-1.04)),((.98,-1.04),(.98,1.04)),((.98,1.04),(-.98,1.04)),((-.98,1.04),(-.98,-1.04))): E+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    s.mat(LEATHER,0xe8d3a0,.16,.35); s.group(0); s.prs((0,0,0),spline(wob(E,.022,5),3),.03,.012); s.mat(LEATHER,0xb8925a,.12,.6); s.group(0); s.prs((0,0,-.03),spline(wob([(x*1.012,y*1.012) for x,y in E],.035,9),3),.03,.012)
    def stari(i): h,w=i.shape[:2]; y,x=np.mgrid[0:h,0:w]; d=np.maximum(abs(x/w*2-1)**3.2,abs(y/h*2-1)**3.6); n=cv2.GaussianBlur(np.random.default_rng(3).random((h,w)).astype(np.float32),(0,0),14); n=(n-n.mean())/n.std(); k=np.clip(d*.95+n*.07,0,1)[:,:,None]; c=i[:,:,:3]*(1-k)+i[:,:,:3]*np.array([.72,.52,.32])*k; return np.dstack([c,i[:,:,3]])
    shoot('svitek',s,416,444,1.03,1.03*444/416,q=84,dark=stari); shoot('svitek_zl',s,416,444,1.03,1.03*444/416,q=82,dark=lambda i: np.dstack([np.clip(stari(i)[:,:,:3]*np.array([1.1,.86,.42])+np.array([.05,.0,.0]),0,1),i[:,:,3]]))
@ram
def pecet(): # wax by rarity
    for i,c in enumerate((0x8d94a4,0x2f7fe0,0x8a3fe0,0xf0981c,0xf0589c)):
        s=Soch('pecet%d'%i,230,0); s.fine=.8; s.lo=-1.; s.hi=1.; s.mat(SKIN,c,.06,.2); s.group(.12); s.ell((0,0,-.1),.8,.77,.26); R=__import__('random').Random(31+i)
        for k in range(9): a=k*2*pi/9+R.uniform(-.2,.2); q=R.uniform(.17,.3); s.ell((.7*cos(a),.7*sin(a),-.1),q,q,.2)
        s.group(.03); s.cyl((0,0,.02),(0,0,.4),.6,.6,.03).sub(); s.group(.03); s.tor((0,0,.05),.585,.05).rot(90,0,0); s.edge=1.4
        def lesk(i): h,w=i.shape[:2]; y,x=np.mgrid[0:h,0:w]; g=np.exp(-(((x/w-.34)/.17)**2+((y/h-.2)/.09)**2))*.5; c=1-(1-i[:,:,:3]*(1.12-.34*(y/h))[:,:,None])*(1-g[:,:,None]); return np.dstack([c,i[:,:,3]])
        shoot('pecet%d'%i,s,128,128,1.02,1.02,dark=lesk)
@ram
def kolo(): # round buttons under the right thumb
    for n,f,rim in (('kolo',0x1c2130,(METAL,0x3c455a,.1,.8)),('kolo_ma',0x2c3450,(METAL,0xb07f30,.1,.8)),('kolo_zar',0xf07a26,(METAL,0xc06a26,.1,.8))):
        s=Soch(n,260,0); s.fine=.6; s.lo=-1.; s.hi=1.; s.mat(PLAIN,f,.12,0); s.group(0); s.ell((0,0,-.08),.9,.9,.2); s.mat(*rim); s.group(0); s.tor((0,0,.02),.9,.085).rot(90,0,0); s.mat(METAL,0x14171f,.05,.2); s.group(0); s.tor((0,0,.05),.79,.022).rot(90,0,0)
        if n!='kolo': [rivet(s,.9*sin(a),.9*cos(a),.1,.035) for a in [k*pi/4+pi/8 for k in range(8)]]
        shoot(n,s,208,208,1.01,1.01)
@ram
def minc(): # coins of the planets, the sign is written over them
    for i,(c,r) in enumerate(((0xc8472c,0x8d3420),(0xb9c4dc,0x7f8aa6),(0xc87848,0x8f5230),(0x7f98cc,0x566c9a),(0xa884d8,0x745a9e),(0x7c879c,0x525c70),(0xe8b43c,0xa87a20),(0x7ac84a,0x4c8a30))):
        s=Soch('minc%d'%i,220,0); s.fine=.7; s.lo=-1.; s.hi=1.; s.mat(METAL,c,.1,.6); s.group(.02); s.cyl((0,0,-.1),(0,0,.0),.86,.86,.02); s.mat(METAL,r,.1,.7); s.group(0); s.tor((0,0,0),.88,.1).rot(90,0,0); s.mat(METAL,c,.06,.3); s.group(0); [s.ell((.7*sin(a),.7*cos(a),.0),.045,.045,.04) for a in [k*pi/10 for k in range(20)]]; shoot('minc%d'%i,s,128,128,1.0,1.0)
@ram
def mince(): # planets as coins
    import kulisy
    for r in range(8): s=kulisy.MODELY['m%d'%r](); s.N=260; s.tris=0; b=s.build()[0][0]; q=float(np.abs(b[:,[0,2]]).max()); shoot('mince%d'%r,s,144,144,q*1.01,q*1.01,M=rot(90,0,0))
def glyphs(text,H=2.):
    """Outlines of the letters as shapely areas, height of a capital letter H."""
    from fontTools.ttLib import TTFont; from fontTools.pens.basePen import BasePen; from shapely.geometry import Polygon; from shapely.ops import unary_union; from shapely import affinity
    class Flat(BasePen):
        def __init__(s,g): super().__init__(g); s.C=[]
        def _moveTo(s,p): s.C.append([p])
        def _lineTo(s,p): s.C[-1].append(p)
        def _qCurveToOne(s,c,p): a=s.C[-1][-1]; s.C[-1]+=[tuple((1-t)**2*np.array(a)+2*t*(1-t)*np.array(c)+t*t*np.array(p)) for t in (.25,.5,.75,1)]
        def _curveToOne(s,c,d,p): a=s.C[-1][-1]; s.C[-1]+=[tuple((1-t)**3*np.array(a)+3*t*(1-t)**2*np.array(c)+3*t*t*(1-t)*np.array(d)+t**3*np.array(p)) for t in (.2,.4,.6,.8,1)]
    F=[]
    for q in ('latin','latin-ext'): f=TTFont('/home/claude/pk/node_modules/@fontsource/new-rocker/files/new-rocker-%s-400-normal.woff2'%q); f.flavor=None; F.append(f)
    x=0; out=[]
    for ch in text:
        f=next(f for f in F if ord(ch) in f.getBestCmap()); g=f.getGlyphSet()[f.getBestCmap()[ord(ch)]]; pen=Flat(f.getGlyphSet()); g.draw(pen); A=[Polygon(c).buffer(0) for c in pen.C if len(c)>2]; big=max(A,key=lambda a:a.area); sg=lambda c: sum(c[i][0]*c[(i+1)%len(c)][1]-c[(i+1)%len(c)][0]*c[i][1] for i in range(len(c)))>0; C=[c for c in pen.C if len(c)>2]; m=sg(C[A.index(big)]); sh=unary_union([a for a,c in zip(A,C) if sg(c)==m]).difference(unary_union([a for a,c in zip(A,C) if sg(c)!=m]) if any(sg(c)!=m for c in C) else Polygon()); out.append(affinity.translate(sh,x,0)); x+=g.width*.97
    u=unary_union(out); k=H/(u.bounds[3]-u.bounds[1]); u=affinity.scale(u,k,k,origin=(0,0)); b=u.bounds; return [affinity.translate(affinity.scale(q,k,k,origin=(0,0)),-(b[0]+b[2])/2,-(b[1]+b[3])/2) for q in out]
def areas(g): return [q for q in (g.geoms if hasattr(g,'geoms') else [g]) if not q.is_empty and q.area>2e-4]
def slab(s,g,z,th,r):
    for q in areas(g.simplify(.003)): s.prs((0,0,z),list(q.exterior.coords)[:-1],th,r); [s.prs((0,0,z),list(h.coords)[:-1],th*3,.004).sub() for h in q.interiors]
@ram
def logo(): # the name, forged
    L=glyphs('Šém',2.1); s=Soch('logo',430,0); s.fine=.8; s.lo=-1.1; s.hi=1.1; s.edge=1.15
    for g in L: s.mat(LEATHER,0x3a1c12,.1,.3); s.group(.01); slab(s,g.buffer(.062,join_style=2,mitre_limit=2.5),-.1,.05,.03)
    for g in L:
        s.mat(METAL,0xe2a545,.1,1.); s.group(.035); [slab(s,g.buffer(-.0115*i,join_style=2),-.03+.019*i,.03,.02) for i in range(8)]
    def zar(i): # embers behind the letters
        a=i[:,:,3]; g=cv2.GaussianBlur(a,(0,0),16); g2=cv2.GaussianBlur(a,(0,0),5); sh=np.clip(g*.55+g2*.45,0,1); col=np.array([.04,.02,.03]); A=np.maximum(a,sh*.8); return np.dstack([i[:,:,:3]*a[:,:,None]/np.maximum(A,1e-3)[:,:,None]+col*(1-a/np.maximum(A,1e-3))[:,:,None],A])
    b=[q.bounds for q in L]; w=max(x[2] for x in b)+.2; h=max(x[3] for x in b)+.2; W=960; shoot('logo',s,W,int(W*h/w),w,h,q=82,dark=zar)
@ram
def ikona(): # icon on the home screen: the knight looking up from the dark
    import zbroj, golem; reset(); world((0,0,0)); T=lambda x,y,z,R=np.eye(3),k=1.,m=1: np.block([[(R*k)@np.diag([m,1,1]),np.array([[x],[y],[z]])],[np.zeros((1,3)),np.ones((1,1))]]); ALL={**golem.MODELY,**zbroj.MODELY}; O=[]; HOT=lin(rgb(0xff7a2a).astype(np.float32)); KOV=lin(rgb(0x9c7a5c).astype(np.float32))
    for n,M,t in (('trup_mars',T(0,0,0),None),('hlava_mars',T(0,.5,.05),None),*[('pl_rameno_s',T(m*.55,.33,-.02,rot(0,0,-14*m),1.12,m),KOV) for m in (-1,1)],*[('pl_rameno2_s',T(m*.62,.5,-.02,rot(0,0,-20*m),1.05,m),KOV) for m in (-1,1)]):
        s=ALL[n](); s.N=280; s.tris=0; (p,nn,q,f,G),_,A=s.build(); A=A.copy(); c=lin(A[:,:3]); g=((A[:,3]==GLOW)|(A[:,4]>.5))[:,None]; A[:,:3]=srgb(np.where(g,HOT,c*(t if t is not None else 1))); o=dense(s,((p,nn,q,f,G),None,A)); paint(o,s); o.matrix_world=Matrix([list(r) for r in M]); O.append(o)
    S=1024; camera((-.5,.42,2.75),(-.0,.64,.05),.365,S,S); sc=bpy.context.scene; sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'
    def go(spp): sc.cycles.samples=spp; sc.cycles.use_denoising=False; sc.render.filepath='/tmp/ik.png'; sc.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True); return cv2.cvtColor(cv2.imread('/tmp/ik.png',cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA).astype(np.float32)/255
    a=go(48); [o.__setitem__('mat',1.) for o in O]; [o.update_tag() for o in O]; bpy.context.view_layer.update(); e=(go(8)[:,:,0]*(a[:,:,3]>.5))[:,:,None]
    m=bpy.data.materials.new('nor'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); u=t.nodes.new('ShaderNodeOutputMaterial'); em=t.nodes.new('ShaderNodeEmission'); ge=t.nodes.new('ShaderNodeNewGeometry'); v1=t.nodes.new('ShaderNodeVectorMath'); v1.operation='MULTIPLY_ADD'; v1.inputs[1].default_value=(.5,)*3; v1.inputs[2].default_value=(.5,)*3; t.links.new(ge.outputs['Normal'],v1.inputs[0]); t.links.new(v1.outputs[0],em.inputs[0]); t.links.new(em.outputs[0],u.inputs[0]); [(o.data.materials.clear(),o.data.materials.append(m)) for o in O]; sc.view_settings.view_transform='Raw'; N=go(16)[:,:,:3]*2-1; sc.view_settings.view_transform='Standard'; N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-3)
    al=a[:,:,3:]; c=a[:,:,:3]; y,x=np.mgrid[0:S,0:S].astype(np.float32)/S; hot=(e>.55).astype(np.float32); D=lambda *v: np.clip((N*(np.array(v)/np.linalg.norm(v))).sum(2),0,1)[:,:,None]
    L=.20+D(-.55,.75,.6)*np.array([1.05,.98,.86])*.92+D(.95,.25,-.25)**1.6*np.array([.5,.8,1.35])*.95+D(-.98,.1,-.3)**2*np.array([1.3,.62,.25])*.5+D(0,-.75,.55)*np.array([1.2,.5,.16])*.5; L*=(1.05-.35*np.clip(y-.5,0,1)[:,:,None]); c=np.where(hot>0,np.clip(c*np.array([1.2,.86,.42]),0,1),c*L)
    d=np.hypot(x-.5,(y-.52)*.95); bg=np.array([.035,.045,.085])*(1.1-d[:,:,None])+np.array([.9,.30,.07])*np.exp(-(d/.40)**2)[:,:,None]*.60+np.array([1.,.66,.26])*np.exp(-(d/.2)**2)[:,:,None]*.22; R=np.random.default_rng(4)
    for i in range(46): X,Y,r=R.uniform(.04,.96),R.uniform(.03,.95),R.uniform(.0012,.0042); g=np.exp(-((x-X)**2+(y-Y)**2)/(2*r*r)); bg+=g[:,:,None]*np.array([1.,.62,.22])*R.uniform(.4,1.)
    ou=cv2.GaussianBlur(cv2.dilate(al[:,:,0],np.ones((13,13),np.uint8)),(0,0),2.2)[:,:,None]; bg=bg*(1-ou)+np.array([.03,.015,.02])*ou; im=bg*(1-al)+c*al; em=hot*c; halo=cv2.GaussianBlur(em.astype(np.float32),(0,0),34)*1.3+cv2.GaussianBlur(em.astype(np.float32),(0,0),9)*.55; im=1-(1-np.clip(im,0,1))*(1-np.clip(halo,0,1)); im=np.clip(im*255+.5,0,255).astype(np.uint8); I=Image.fromarray(im); I.save('/tmp/ikona.png'); W=D_+'/../web/ikony/'
    for n,k in (('ikona-512',512),('ikona-192',192),('ikona-180',180),('ikona-32',32)): I.resize((k,k),Image.LANCZOS).save(W+n+'.png')
    M=Image.fromarray(np.clip(np.clip(bg*(1-ou)+bg*ou,0,1)*255,0,255).astype(np.uint8)); q=I.resize((int(S*.84),)*2,Image.LANCZOS); m=Image.fromarray((np.clip(cv2.GaussianBlur((np.minimum(np.minimum(x,1-x),np.minimum(y,1-y))>.03).astype(np.float32),(0,0),14),0,1)*255).astype(np.uint8)).resize(q.size); M.paste(q,((S-q.width)//2,(S-q.height)//2),m); M.resize((512,512),Image.LANCZOS).save(W+'ikona-maska.png'); print('ikona ok kB')
if __name__=='__main__':
    for n,f in R.items():
        if len(sys.argv)<2 or n in sys.argv[1].split(','): f()
