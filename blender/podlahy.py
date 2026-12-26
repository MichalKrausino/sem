# Floors and rock faces of all regions: laid stone by stone, seen straight on, painted, then folded into a tile without a seam.
#   python podlahy.py                    what changed
#   python podlahy.py praha_a,praha_b … [small]
import sys, os, time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from soch import *
import random
T=8.; BR=.5 # size of a tile and the border that is folded over
FL=rot(-90,0,0)
class Plocha(Soch):
    """A sheet in x z seen from above. Everything near the edge is laid once more on the other side."""
    def __init__(s,name,seed=1,T=T,N=700): super().__init__(name,N,0); s.T=T; s.clip=T/2+BR+.03; s.clipy=(-.13,.13); s.R=random.Random(seed*7919+13); s.geo=(.07,.36,.02,.075); s.lo=-.10; s.hi=.05; s.top=.09; s.bot=-.1
    def tile(s,f,x,z,r):
        """Lays f(dx,dz) at the place and at its copies across the edges."""
        H=s.T/2+BR; st=s.R.getstate()
        for i in (-1,0,1):
            for j in (-1,0,1):
                X=x+i*s.T; Z=z+j*s.T
                if abs(X)-r<H and abs(Z)-r<H: s.R.setstate(st); n0=len(s.P); f(X,Z); 
                for p in s.P[n0:] if abs(X)-r<H and abs(Z)-r<H else []: p.seed=h1(int((x+50)*97),int((z+50)*89),int(1e3*abs(p.p[1])))
    def base(s,m,y=-.05,amp=0): s.mat(*m); s.group(.0); s.box((0,y-.045,0),s.T/2+BR+.2,.045,s.T/2+BR+.2,.005); return s
    def slab(s,P,m,y=0.,h=.06,r=.02,tilt=1.4,gap=.0,x=0,z=0):
        """P outline in x z around x z."""
        s.mat(*m); s.group(0.); a,b=s.R.uniform(-tilt,tilt),s.R.uniform(-tilt,tilt); return s.prs((x,y-h,z),[(u,-v) for u,v in P],h,r).turn(rot(a,0,b)@FL)
def voronoi(R,T,n,relax=2,sx=1.):
    """Cells of a sheet that repeats: list of (centre, corners around it)."""
    from scipy.spatial import Voronoi
    P=np.array([[R.uniform(0,T),R.uniform(0,T)] for _ in range(n)])
    for it in range(relax+1):
        Q=np.concatenate([P+np.array([i*T,j*T]) for i in (-1,0,1) for j in (-1,0,1)])*(1/sx,1); V=Voronoi(Q); k=4*n; C=[]
        for i in range(n): c=V.vertices[V.regions[V.point_region[k+i]]]*(sx,1); a=np.arctan2(c[:,1]-c[:,1].mean(),c[:,0]-c[:,0].mean()); C.append(c[np.argsort(a)])
        if it<relax: P=np.array([c.mean(0) for c in C])%T
    return [(c.mean(0)-T/2,c-c.mean(0)) for c in C]
def shrink(P,g):
    """Moves every side of a convex outline inwards."""
    P=np.asarray(P,float); n=len(P); L=[]
    for i in range(n): a,b=P[i],P[(i+1)%n]; d=b-a; l=np.linalg.norm(d); L.append((np.array([-d[1],d[0]])/max(l,1e-9),a)) if l>1e-3 else None
    Q=[]
    for i in range(len(L)):
        (n1,p1),(n2,p2)=L[i-1],L[i]; A=np.array([n1,n2]); 
        if abs(np.linalg.det(A))<1e-3: continue
        Q.append(np.linalg.solve(A,[n1@p1+g,n2@p2+g]))
    return np.array(Q)
def soften(P,k=.12):
    P=np.asarray(P,float); n=len(P); Q=[]
    for i in range(n): a,b,c=P[i-1],P[i],P[(i+1)%n]; Q+=[b+(a-b)*k,b+(c-b)*k]
    return np.array(Q)
def split(P,R):
    a=R.uniform(0,pi); d=np.array([cos(a),sin(a)]); m=np.array([-d[1],d[0]]); o=R.uniform(-.06,.06); A,B=[],[]; n=len(P)
    for i in range(n):
        p,q=P[i],P[(i+1)%n]; u,v=p@m-o,q@m-o; (A if u>=0 else B).append(p)
        if u*v<0: x=p+(q-p)*u/(u-v); A.append(x); B.append(x)
    return [np.array(q) for q in (A,B) if len(q)>2]
def pick(R,L,v=.06): c=rgb(R.choice(L)); k=1+R.uniform(-v,v)*2; c=np.clip(c*k,0,1); return int(c[0]*255)<<16|int(c[1]*255)<<8|int(c[2]*255)
def flags(s,cols,n=78,gap=.022,kind=STONE,crackp=.26,jit=.016,r=.022,relax=2,sx=1.,h=.06,var=.12,bump=.7,tilt=1.4,soft=.12):
    """Irregular flagstones."""
    R=s.R
    for c,P in voronoi(R,s.T,n,relax,sx):
        P=shrink(P,gap)
        if len(P)<3: continue
        parts=[P]; 
        if R.random()<crackp: parts=[shrink(q,.008) for q in split(P,R)]; parts=[q for p in parts if len(p)>2 for q in ([shrink(z,.008) for z in split(p,R)] if R.random()<.35 else [p]) if len(q)>2]
        col=pick(R,cols); y=R.uniform(-jit,jit)
        for q in parts: rr=max(np.linalg.norm(q,axis=1)); s.tile(lambda X,Z,q=q,col=col,y=y+R.uniform(-.008,.008): s.slab(soften(q,soft),(kind,col,var,bump),y,h,r,tilt,x=X,z=Z),c[0],c[1],rr)
def moss(s,n,cols=(0x5f7f34,0x74953c,0x4c6a30),r=(.05,.2),y=-.03,kind=LEAF):
    R=s.R
    for _ in range(n): x,z=R.uniform(-s.T/2,s.T/2),R.uniform(-s.T/2,s.T/2); q=R.uniform(*r); a=R.uniform(0,180); c=pick(R,cols); s.tile(lambda X,Z: (s.mat(kind,c,.2,.6),s.group(.02),s.ell((X,y,Z),q,.045+q*.12,q*.7).rot(0,a,0),s.ell((X+q*.7,y,Z+q*.4),q*.6,.04+q*.08,q*.5)),x,z,q*1.6)
def pebbles(s,n,cols,r=(.02,.05),y=-.035,kind=STONE,flat=.7,var=.12):
    R=s.R
    for i in range(n): x,z=R.uniform(-s.T/2,s.T/2),R.uniform(-s.T/2,s.T/2); q=R.uniform(*r); a=R.uniform(0,360); c=pick(R,cols); w=(i%50)/50; s.tile(lambda X,Z: (s.mat(kind,c,var,.4),s.group(0),s.rok((X,y+q*.3,Z),q,11,.12,w).rot(0,a,0).scale(1,flat,.85)),x,z,q)
def sticks(s,n,cols,L=(.15,.4),r=.008,kind=WOOD,y=-.03,curl=.3):
    R=s.R
    for _ in range(n): x,z=R.uniform(-s.T/2,s.T/2),R.uniform(-s.T/2,s.T/2); a=R.uniform(0,6.28); l=R.uniform(*L); k=R.uniform(-curl,curl)*l; c=pick(R,cols); s.tile(lambda X,Z: (s.mat(kind,c,.1,.3),s.group(0),s.tub([(X-cos(a)*l/2,y,Z-sin(a)*l/2,r*.7),(X-sin(a)*k,y+.012,Z+cos(a)*k,r),(X+cos(a)*l/2,y,Z+sin(a)*l/2,r*.5)],3)),x,z,l)
def grid(T,st): n=int(round(T/st)); st=T/n; return [(-T/2+(i+.5)*st,-T/2+(j+.5)*st,i,j) for j in range(n) for i in range(n)],st
def rect(w,h): return np.array([(-w,-h),(w,-h),(w,h),(-w,h)])
def planks(s,cols,w=.32,L=2.0,gap=.012,h=.05,nails=True,br=.1,kind=WOOD):
    R=s.R; n=int(round(s.T/w)); w=s.T/n
    for i in range(n):
        x=-s.T/2+(i+.5)*w; k=int(round(s.T/L)); o=R.uniform(0,L); cut=sorted((o+j*s.T/k+R.uniform(-.25,.25)*L)%s.T for j in range(k))
        for j in range(k): a=cut[j]; b=cut[(j+1)%k]+(s.T if j==k-1 else 0); l=(b-a)/2; z=-s.T/2+(a+b)/2; z=(z+s.T/2)%s.T-s.T/2; col=pick(R,cols,.09); y=R.uniform(-.012,.012); P=rect(w/2-gap,l-gap); P=np.array([p+np.array([0,R.uniform(-.03,.03)]) for p in P]); s.tile(lambda X,Z: (s.slab(P,(kind,col,.14,1.1),y,h,.012,.9,x=X,z=Z).axis((0,1,0)) if False else s.slab(P,(kind,col,.14,1.1),y,h,.012,.9,x=X,z=Z).axis((0,0,1)),[ (s.mat(METAL,0x6a6460,.05,.3),s.group(0),s.sph((X+u*w*.28,y+.004,Z+v*(l-.09)),.014)) for u in (-1,1) for v in (-1,1)] if nails else 0),x,z,l+.1)
# ── regions ──
F={}
def fl(f): F[f.__name__]=f; return f
@fl
def praha_a(s): s.base((EARTH,0x4c3b2c),-.045); flags(s,(0xb9a07a,0xa88e6a,0xc4ac86,0x9a8874,0xb3966a),64,.026); moss(s,46); pebbles(s,60,(0x9a8c74,0x7a7066))
@fl
def praha_b(s): s.base((EARTH,0x6b5038,.2,1.6),-.015); pebbles(s,150,(0x94846e,0x7c7064,0xa8987c),(.025,.075),-.025); pebbles(s,20,(0xa5563c,0xb56a48),(.05,.09),-.03,BRICK); sticks(s,110,(0xd0b068,0xb8964e),(.12,.36),.007); moss(s,16,r=(.08,.24),y=-.02)
@fl
def praha_c(s): # herringbone of bricks
    s.base((CLAY,0x7a6a58,.1,.6),-.03); w,l=.2,.4; R=s.R; n=int(round(s.T/w))
    for j in range(n):
        for i in range(n):
            k=(i-j)%4; x=-s.T/2+i*w; z=-s.T/2+j*w; c=pick(R,(0xa9583c,0x944831,0xbb6e4a,0x86402f),.1); y=R.uniform(-.014,.012)
            if k==0: s.tile(lambda X,Z: s.slab(rect(l/2-.012,w/2-.012),(BRICK,c,.14,.9),y,.05,.016,1.6,x=X,z=Z),x+w,z+w/2,l)
            elif k==3: s.tile(lambda X,Z: s.slab(rect(w/2-.012,l/2-.012),(BRICK,c,.14,.9),y,.05,.016,1.6,x=X,z=Z),x+w/2,z+w,l)
    moss(s,24,r=(.05,.14))
def bone(s,X,Z,a,l,r,c=0xe2d6b8,y=-.02): d=np.array([cos(a),0,sin(a)]); o=np.array([X,y,Z]); m=np.array([-d[2],0,d[0]]); s.mat(BONE,c,.1,.5); s.group(.01); s.cap(o-d*l,o+d*l,r,r); [s.sph(o+d*l*e+m*r*.8*q,r*1.35) for e in (-1,1) for q in (-1,1)]
def lebka(s,X,Y,Z,r,yaw=0,c=0xe6dabc,up=True):
    M=rot(-90,0,0)@rot(0,0,0) if up else np.eye(3); M=rot(0,yaw,0)@M; P=lambda x,y,z: np.array([X,Y,Z])+M@(np.array([x,y,z])*r); s.mat(BONE,c,.1,.4); s.group(r*.16); s.ell(P(0,.16,-.1),r*.92,r*.86,r).turn(M); s.box(P(0,-.45,.38),r*.42,r*.36,r*.4,r*.14).turn(M); s.mat(BONE,0x241814,.0,0); s.group(0); [s.ell(P(x,.03,.8),r*.28,r*.26,r*.24).turn(M) for x in (-.38,.38)]; s.prs(P(0,-.3,.86),[(-.1*r,-.1*r),(.1*r,-.1*r),(0,.14*r)],r*.1,r*.02).turn(M); s.mat(BONE,c,.1,.3); s.group(r*.02); [s.box(P(x,-.74,.74),r*.07,r*.13,r*.08,r*.03).turn(M) for x in (-.27,-.09,.09,.27)]
@fl
def kutna_a(s): # pale and slate tiles laid corner to corner, bones in the joints
    s.base((EARTH,0x54505e),-.05); G,st=grid(s.T,1.0); R=s.R
    for x,z,i,j in G:
        dk=(i+j)%2; c=pick(R,(0x8389a4,0x767c98) if dk else (0xded6c2,0xcfc6b0)); y=R.uniform(-.014,.014); P=rect(st/2-.022,st/2-.022); parts=[P] if R.random()>.3 else [shrink(q,.008) for q in split(P,R)]
        for q in parts:
            m=q.mean(0); s.tile(lambda X,Z: s.slab(soften(q-m,.07),(STONE,c,.1,.55),y,.06,.02,1.1,x=X,z=Z),x+m[0],z+m[1],.8)
        if R.random()<.16: a=R.choice((0,90,180,270)); s.tile(lambda X,Z: lebka(s,X,.0,Z,.16,a),x,z,.3)
        s.tile(lambda X,Z: s.slab(np.array([(0,-.17),(.17,0),(0,.17),(-.17,0)]),(STONE,0xb99a58 if (i+j)%3 else 0x5c5f78,.1,.4),.012,.05,.012,.6,x=X,z=Z),x+st/2,z+st/2,.2)
    pebbles(s,40,(0xd8ccb0,0x8a8698))
@fl
def kutna_b(s):
    s.base((EARTH,0x6d6678,.2,1.5),-.02); pebbles(s,160,(0x8e8a9c,0xa8a2b0,0x777286),(.03,.08),-.03); R=s.R
    for _ in range(64): x,z,a,l=R.uniform(-4,4),R.uniform(-4,4),R.uniform(0,6.28),R.uniform(.07,.2); c=pick(R,(0xe2d6b8,0xcdbf9e)); s.tile(lambda X,Z: bone(s,X,Z,a,l,.02+l*.05,c,-.01),x,z,l+.1)
    for _ in range(9): x,z,a=R.uniform(-4,4),R.uniform(-4,4),R.uniform(0,360); s.tile(lambda X,Z: lebka(s,X,.0,Z,.12,a),x,z,.3)
@fl
def kutna_c(s): # grave slabs
    s.base((EARTH,0x4a4656),-.05); R=s.R; W,L=1.0,2.0
    for i in range(8):
        for j in range(4):
            x=-s.T/2+(i+.5)*W; z=-s.T/2+(j+.5+(i%2)*.5)*L; z=(z+4)%8-4; c=pick(R,(0xb0acb8,0xa29eae,0xbdb6b4)); y=R.uniform(-.012,.012); mo=R.randrange(3)
            def one(X,Z):
                s.slab(soften(rect(W/2-.03,L/2-.03),.05),(STONE,c,.1,.5),y,.06,.022,.8,x=X,z=Z); d=(STONE,0x6f6b7e,.05,.2)
                s.mat(*d); s.group(.003); s.prs((X,y+.004,Z),[(u,v) for u,v in rect(W/2-.1,L/2-.1)],.012,.004).rim(.03).turn(FL)
                if mo==0: s.box((X,y+.004,Z-.1),.035,.014,.5,.006); s.box((X,y+.004,Z-.28),.22,.014,.035,.006)
                elif mo==1: lebka(s,X,y-.02,Z-.35,.15,0); bone(s,X,Z+.1,.6,.2,.022,y=y+.01); bone(s,X,Z+.1,-.6,.2,.022,y=y+.01)
                else: s.prs((X,y+.004,Z-.3),circle(.24,18),.014,.005).rim(.035).turn(FL); s.prs((X,y+.004,Z-.3),star(6,.16,.07),.014,.004).turn(FL); [s.box((X,y+.004,Z+.2+.14*q),.25,.012,.014,.004) for q in range(4)]
            s.tile(one,x,z,1.3)
@fl
def krkonose_a(s): s.base((LEAF,0x55762e,.3,.7),-.02); flags(s,(0x8f978c,0x7f8a84,0xa2a694),30,.12,crackp=.1,jit=.02,r=.035,relax=1,tilt=2.4,soft=.22); moss(s,150,(0x6a9438,0x82ab46,0x527a30,0x93b850),(.08,.3),-.03); pebbles(s,50,(0x8f978c,0xa8aa98),(.03,.07)); sticks(s,40,(0x7a5a38,),(.15,.4),.009)
@fl
def krkonose_b(s):
    s.base((EARTH,0x5c422a,.22,1.7),-.02); R=s.R
    for _ in range(26): x,z,a,l=R.uniform(-4,4),R.uniform(-4,4),R.uniform(0,6.28),R.uniform(.5,1.2); k=R.uniform(-.4,.4); q=R.uniform(.025,.055); c=pick(R,(0x7c5b3a,0x6a4c32)); s.tile(lambda X,Z: (s.mat(WOOD,c,.12,1.),s.group(.02),s.tub([(X-cos(a)*l/2,-.05,Z-sin(a)*l/2,q*.6),(X-cos(a)*l*.2-sin(a)*k*l*.5,.0,Z-sin(a)*l*.2+cos(a)*k*l*.5,q),(X+cos(a)*l*.2-sin(a)*k*l*.3,-.005,Z+sin(a)*l*.2+cos(a)*k*l*.3,q*.85),(X+cos(a)*l/2,-.06,Z+sin(a)*l/2,q*.4)],4)),x,z,l)
    pebbles(s,90,(0x8f978c,0x777f78),(.025,.08),-.03); sticks(s,150,(0x8a6a3c,0xa9803e,0x6c4a2c),(.07,.2),.006); moss(s,40,(0x6a9438,0x527a30),(.08,.26),-.03)
@fl
def krkonose_c(s): # walk of split logs
    s.base((EARTH,0x46331f),-.06); R=s.R; w=.25; n=int(s.T/w)
    for i in range(n):
        for j in range(4): z=-s.T/2+(i+.5)*w; x=-s.T/2+(j+.5+R.uniform(-.06,.06)+(i%2)*.5)*2; x=(x+4)%8-4; c=pick(R,(0x94703f,0x83623a,0xa5804c),.1); q=R.uniform(.1,.125); s.tile(lambda X,Z: (s.mat(WOOD,c,.14,1.1),s.group(0),s.cyl((X-.96,-.055,Z),(X+.96,-.055,Z),q,q*.94,.02)),x,z,1.1)
    moss(s,60,(0x6a9438,0x82ab46),(.05,.18),-.02)
@fl
def cinovec_a(s): s.base((EARTH,0x2a221e),-.07); planks(s,(0x8f6c46,0x7d5c3c,0xa07e54,0x6e543e),.33,2.); pebbles(s,40,(0x9aa0ac,),(.015,.035),.0)
@fl
def cinovec_b(s): s.base((EARTH,0x747a88,.15,1.4),-.02); pebbles(s,170,(0x959cab,0x828897,0xaab0bc),(.03,.085),-.03); moss(s,60,(0xe6eef8,0xd6e2f0),(.12,.42),-.03,CLAY); sticks(s,30,(0x7d5c3c,),(.1,.3),.012)
@fl
def cinovec_c(s): # riveted iron
    s.base((EARTH,0x2a2624),-.05); G,st=grid(s.T,1.0); R=s.R
    for x,z,i,j in G:
        c=pick(R,(0x8590a4,0x76819a,0x939cae)); y=R.uniform(-.008,.008)
        def one(X,Z): s.slab(soften(rect(st/2-.016,st/2-.016),.05),(METAL,c,.1,1.),y,.04,.012,.5,x=X,z=Z); s.mat(METAL,c,.06,.3); s.group(0); [s.box((X+u*.13-.0,y+.004,Z+v*.13),.045,.008,.012,.004).rot(0,45 if (u+v)%2 else -45,0) for u in range(-2,3) for v in range(-2,3)]; s.mat(METAL,0xb8c0cc,.05,.2); s.group(0); [s.sph((X+a*.42,y+.0,Z+b*.42),.022) for a in (-1,1) for b in (-1,1)]
        s.tile(one,x,z,.75)
@fl
def jedova_a(s): s.base((METAL,0xc4c8dc,.1,.4),-.05); flags(s,(0xa83c36,0x91303a,0xbc5040,0x7a2c40,0xc0644a),92,.016,crackp=.42,jit=.026,r=.02,relax=0,tilt=2.8,soft=.06,var=.16,bump=1.); pebbles(s,60,(0x8a2f38,0xc86a4e),(.02,.05))
@fl
def jedova_b(s):
    s.base((EARTH,0x6a3b44,.2,1.6),-.02); pebbles(s,170,(0x9a3f3c,0x7f3340,0xb65c48),(.03,.08),-.03); R=s.R
    for _ in range(48): x,z,q=R.uniform(-4,4),R.uniform(-4,4),R.uniform(.03,.16); a=R.uniform(0,180); s.tile(lambda X,Z: (s.mat(METAL,0xdfe4f2,.04,0),s.group(.03),s.ell((X,-.01,Z),q,.018+q*.12,q*.75).rot(0,a,0),s.ell((X+q*1.0,-.012,Z+q*.5),q*.4,.02,q*.35)),x,z,q*2)
@fl
def jedova_c(s): # grating over the dark
    s.base((EARTH,0x2a1424,.1,.6),-.09); n=int(s.T/.2); st=s.T/n; s.mat(METAL,0x6a5a74,.1,.5)
    for i in range(n+3): q=-s.T/2-.2+i*st+.1; s.mat(METAL,0x5c5468,.1,.6); s.group(0); s.box((q,-.02,0),.026,.03,s.T/2+BR,.006); s.group(0); s.box((0,-.028,q),s.T/2+BR,.026,.02,.006)
    for i in range(-3,4): s.mat(METAL,0x4a3f56,.1,.8); s.group(0); s.box((i*2.,-.0,0),.09,.045,s.T/2+BR,.012); s.group(0); s.box((0,-.0,i*2.),s.T/2+BR,.045,.09,.012); s.mat(METAL,0x9a8aa8,.05,.2); s.group(0); [s.sph((i*2.,.044,j*2.),.05) for j in range(-3,4)]
@fl
def brezove_a(s): s.base((EARTH,0x262930),-.05); flags(s,(0x5f6b7c,0x505b6b,0x6e7a8a,0x47515f),84,.02,crackp=.35,jit=.024,r=.018,relax=1,sx=2.1,tilt=2.2,soft=.05,bump=.9); pebbles(s,90,(0x3a3f4a,0x737f90),(.02,.05))
@fl
def brezove_b(s): s.base((EARTH,0x2e313a,.2,1.6),-.02); pebbles(s,230,(0x3c404b,0x4c5260,0x2c2e36,0x5d6675),(.03,.1),-.03); pebbles(s,40,(0xa3b2cc,0x8a98b2),(.02,.05),-.01,METAL)
@fl
def brezove_c(s): s.base((EARTH,0x24262c),-.07); planks(s,(0x7a5e42,0x6a5038,0x8a6c4c),.4,2.6,.02,.05); pebbles(s,60,(0x4c5260,),(.02,.05),.0)
@fl
def jilove_a(s): # marble octagons, gold in the joints
    s.base((METAL,0xf0be4a,.08,.4),-.022); G,st=grid(s.T,1.0); R=s.R; q=.29; a=st/2-.026
    for x,z,i,j in G:
        c=pick(R,(0x2f6670,0x2a5a66,0x387682) if (i+j)%2 else (0xeae0ca,0xdcd0b6),.04); y=R.uniform(-.006,.006); P=np.array([(-a+q,-a),(a-q,-a),(a,-a+q),(a,a-q),(a-q,a),(-a+q,a),(-a,a-q),(-a,-a+q)]); s.tile(lambda X,Z: s.slab(P,(STONE,c,.16,.28),y,.05,.014,.4,x=X,z=Z),x,z,.7); w=q-.04; s.tile(lambda X,Z: (s.slab(np.array([(0,-w),(w,0),(0,w),(-w,0)]),(STONE,0x9c3038,.12,.28),y,.05,.012,.3,x=X,z=Z),(s.mat(METAL,0xffdf8a,.05,.1),s.group(0),s.prs((X,y+.004,Z),star(8,.1,.045),.012,.004).turn(FL))),x+st/2,z+st/2,.3)
@fl
def jilove_b(s):
    s.base((CLAY,0xcf9f4e,.16,1.3),-.02); pebbles(s,110,(0xd8a94e,0xb98436),(.02,.06),-.025); pebbles(s,60,(0xffd25a,0xf0b83c),(.02,.055),-.01,METAL); R=s.R
    for _ in range(120): x,z=R.uniform(-4,4),R.uniform(-4,4); a,b=R.uniform(-24,24),R.uniform(-24,24); s.tile(lambda X,Z: (s.mat(METAL,0xffcf56,.06,.1),s.group(0),s.cyl((X,-.012,Z),(X,.004,Z),.04,.04,.005).turn(rot(a,0,b))),x,z,.06)
@fl
def jilove_c(s): # mosaic of small stones in rings
    s.base((METAL,0xf0be4a,.08,.3),-.026); R=s.R
    for ci in range(2):
        for cj in range(2):
            cx,cz=-2+ci*4,-2+cj*4; k=0
            for r in np.arange(.12,1.95,.17):
                n=max(5,int(2*pi*r/.2)); al=(0x9c3038,0xeae0ca,0x2f6670,0xeae0ca)[k%4]; k+=1
                for i in range(n): a=(i+.5*(k%2))*2*pi/n; w=pi*r/n-.012; c=pick(R,(al,),.07); y=R.uniform(-.006,.006); x,z=cx+r*cos(a),cz+r*sin(a); P=[(u*cos(a+pi/2)-v*sin(a+pi/2),u*sin(a+pi/2)+v*cos(a+pi/2)) for u,v in ((-w,-.073),(w,-.073),(w*1.05,.073),(-w*1.05,.073))]; s.tile(lambda X,Z: s.slab(P,(STONE,c,.1,.2),y,.04,.01,.6,x=X,z=Z),x,z,.2)
    for _ in range(420):
        x,z=R.uniform(-4,4),R.uniform(-4,4); d=min(math.hypot(x-(-2+a*4),z-(-2+b*4)) for a in (-1,0,1,2) for b in (-1,0,1,2))
        if d>2.02: c=pick(R,(0x2a5a66,0x387682),.06); a=R.uniform(0,90); s.tile(lambda X,Z: s.slab([(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a)) for u,v in rect(.08,.08)],(STONE,c,.1,.2),R.uniform(-.02,.0),.04,.01,1.2,x=X,z=Z),x,z,.2)
@fl
def propast_a(s): # heads of basalt columns, green fire below
    s.base((EARTH,0x15171c),-.1); R=s.R; n=14; st=s.T/n; m=16; sz=s.T/m; r=st/math.sqrt(3)
    for _ in range(9): x,z,q=R.uniform(-4,4),R.uniform(-4,4),R.uniform(.5,1.1); s.tile(lambda X,Z: (s.mat(GLOW,0x9ade5a,.1,.2,.75),s.group(0),s.ell((X,-.1,Z),q,.045,q*.8)),x,z,q)
    for j in range(m):
        for i in range(n): x=-s.T/2+(i+.5*(j%2)+.5)*st; z=-s.T/2+(j+.5)*sz; c=pick(R,(0x4a4f5c,0x40444f,0x565b68,0x383b46)); y=R.uniform(-.045,.04); P=[((r-.018)*sin(k*pi/3),(r*sz/(1.5*r)-.018)*cos(k*pi/3)) for k in range(6)]; s.tile(lambda X,Z: s.slab(P,(STONE,c,.12,.7),y,.08,.022,1.6,x=X,z=Z),x,z,.4)
    pebbles(s,30,(0x9ade5a,0xc6f08a),(.02,.05),.0,GEM)
@fl
def propast_b(s): s.base((EARTH,0x4b4670,.2,1.5),-.02); pebbles(s,150,(0x5c5880,0x454062,0x787498),(.03,.08),-.03); pebbles(s,70,(0x9ade5a,0xd2f49a,0x9fc4ff),(.015,.045),-.01,GEM)
@fl
def propast_c(s):
    s.base((EARTH,0x14151a),-.06); G,st=grid(s.T,1.334); R=s.R; import golem
    for x,z,i,j in G:
        c=pick(R,(0x626878,0x555b6b,0x6e7484)); y=R.uniform(-.012,.012); w=R.randrange(5); a=R.choice((0,90,180,270))
        def one(X,Z):
            s.slab(soften(rect(st/2-.03,st/2-.03),.08),(STONE,c,.12,.6),y,.06,.024,1.,x=X,z=Z)
            if (i*3+j*5)%4<2: s.mat(GLOW,0xa6f06a,.05,0,.9); Q=[[((-.30,-.5),(-.30,.5)),((-.30,.5),(.30,.12)),((.30,.12),(-.30,-.08))],[((0,-.55),(0,.55)),((0,.55),(.34,.2)),((0,.55),(-.34,.2))],[((-.28,-.5),(-.28,.5)),((.28,-.5),(.28,.5)),((-.28,.2),(.28,-.2))],[((0,-.5),(0,.5)),((-.3,-.5),(0,-.12)),((.3,-.5),(0,-.12))],[((-.25,.5),(.25,.14)),((.25,.14),(-.25,-.14)),((-.25,-.14),(.25,-.5))]][w]; [s.box((X+(p[0]+q[0])*.3,y,Z-(p[1]+q[1])*.3),math.hypot(q[0]-p[0],q[1]-p[1])*.3+.02,.02,.026,.004).rot(0,math.degrees(math.atan2(q[1]-p[1],q[0]-p[0])),0).sub() for p,q in Q]
        s.tile(one,x,z,1.)
# rock faces: x along the wall, z up (seen from the front after turning)
@fl
def praha_w(s):
    s.base((CLAY,0x6e5c48,.1,.8),-.04); R=s.R; H=.42; n=int(round(s.T/H)); H=s.T/n
    for j in range(n):
        x=R.uniform(0,.6); L=[]; t=0
        while t<s.T-.5: w=R.uniform(.5,1.05); L.append(w); t+=w
        k=s.T/t
        for w in L: w*=k; c=pick(R,(0xb59c78,0xa0896a,0xc0a884,0x8f7f6c),.07); y=R.uniform(-.02,.03); X0=(x+w/2)%s.T-s.T/2; Z0=-s.T/2+(j+.5)*H; x+=w; s.tile(lambda X,Z: s.slab(soften(rect(w/2-.02,H/2-.02),.07),(STONE,c,.13,.8),y,.07,.026,1.6,x=X,z=Z),X0,Z0,w)
    moss(s,26)
@fl
def kutna_w(s):
    s.base((BONE,0x3c3040,.1,.4),-.08); R=s.R; H=.4; n=20
    for j in range(n):
        z=-4+(j+.5)*H; sk=j%3!=2; m=20 if sk else 26
        for i in range(m): x=-4+(i+.5+(j%2)*.5)*8/m+R.uniform(-.02,.02); a=R.uniform(-12,12); r=R.uniform(.16,.19); c=pick(R,(0xe4d8ba,0xd4c6a4,0xc6b896)); s.tile((lambda X,Z: lebka(s,X,-.03,Z,r,180+a,c)) if sk else (lambda X,Z: (s.mat(BONE,c,.1,.5),s.group(.01),s.sph((X-.045,.0,Z),.075),s.sph((X+.045,-.005,Z+.02),.07),s.cyl((X,-.12,Z),(X,-.02,Z),.06,.06,.01))),x,z,.3)
@fl
def krkonose_w(s): s.base((EARTH,0x3a3324),-.08); flags(s,(0x868e86,0x767f7a,0x98a092,0x6c7470),40,.03,crackp=.2,jit=.05,r=.07,relax=1,h=.12,tilt=7,soft=.2,bump=1.); moss(s,120,(0x6a9438,0x527a30,0x82ab46),(.08,.34),-.02)
@fl
def cinovec_w(s): planks(s.base((EARTH,0x2a2420),-.08),(0x84633f,0x735438,0x94744c),.4,8.,.02,.05); R=s.R; [ (s.mat(WOOD,0x6a4c32,.12,1.2),s.group(0),s.box((0,.02,z),s.T/2+BR,.06,.13,.02).axis((1,0,0)),[ (s.mat(METAL,0x8c96a8,.06,.4),s.group(0),s.box((x,.05,z),.05,.045,.16,.012),s.sph((x,.1,z),.03)) for x in (-4,-2,0,2,4)]) for z in (-4,0,4)]
@fl
def jedova_w(s): s.base((METAL,0xb0b4cc,.1,.4),-.08); flags(s,(0x9a3838,0x842e3a,0xb04a40,0x6c2a3e),70,.012,crackp=.4,jit=.06,r=.03,relax=0,h=.12,tilt=9,soft=.05,bump=1.1,var=.18); pebbles(s,40,(0xd86a5a,0xff9a7a),(.04,.1),.02,CRYSTAL)
@fl
def brezove_w(s): s.base((EARTH,0x1e2026),-.08); flags(s,(0x566070,0x47505f,0x667080,0x3c4450),90,.012,crackp=.3,jit=.06,r=.02,relax=0,sx=3.2,h=.12,tilt=7,soft=.04,bump=1.1); pebbles(s,40,(0xa3b2cc,0xc0cce0),(.03,.08),.02,METAL)
@fl
def jilove_w(s): s.base((METAL,0xf0be4a,.08,.6),-.045); flags(s,(0x35505c,0x2c4450,0x43626e,0x54707a),46,.022,crackp=.5,jit=.05,r=.04,relax=1,h=.12,tilt=7,soft=.08,bump=1.); pebbles(s,40,(0xffd25a,),(.04,.1),.01,METAL)
@fl
def propast_w(s): # columns from the side
    s.base((EARTH,0x101116),-.12); R=s.R; n=20; w=s.T/n
    for i in range(n):
        x=-4+(i+.5)*w; y0=R.uniform(-.05,.05)
        for j in range(5): z=-4+(j+R.uniform(.2,.8))*1.6; c=pick(R,(0x484c5a,0x3c404c,0x545866)); y=y0+R.uniform(-.02,.02); s.tile(lambda X,Z: s.slab(soften(rect(w/2-.014,.8-.014),.03),(STONE,c,.12,.9),y,.1,.05,1.2,x=X,z=Z),x,z,.9)
    for _ in range(7): x,z,q=R.uniform(-4,4),R.uniform(-4,4),R.uniform(.05,.12); s.tile(lambda X,Z: [ (s.mat(GEM,0x9ade5a,.1,.3),s.group(0),s.cry((X+.5*q*a,-.03,Z+.4*q*b),q*.7,q*2.2,q*1.4).turn(rot(a*24,0,b*24))) for a,b in ((0,0),(1,.6),(-1,.4),(.3,-1))],x,z,q*3)
if __name__=='__main__':
    from zaklad import *; import cv2; from soch import _F; from PIL import Image; import warnings; warnings.filterwarnings('ignore')
    import json, hashlib
    small=len(sys.argv)>2; MEM=D+'/mezi/podlahy.json'; os.makedirs(D+'/mezi',exist_ok=True); memo=json.load(open(MEM)) if os.path.exists(MEM) else {}
    def otisk(n):
        s=Plocha(n,list(F).index(n)+1,N=700); F[n](s); h=hashlib.sha1(open(D+'/verze.txt').read().strip().encode()); [ (h.update(p.vec().tobytes()),h.update(np.array(p.q or [0],np.float32).tobytes())) for p in s.P]; return h.hexdigest()[:16]
    OUT=D+'/../assets' if not small else '/tmp/mer'; ask=sys.argv[1] if len(sys.argv)>1 else ''
    if ask=='zapsat': json.dump({n:otisk(n) for n in F},open(MEM,'w')); sys.exit() # what lies in assets/ is taken as fresh
    L=[n for n in F if (any(n.startswith(q) for q in ask.split(',')) if ask else memo.get(n)!=otisk(n) or not os.path.exists('%s/%s.webp'%(OUT,n)))]
    if not L: sys.exit()
    reset(); world((0,0,0))
    for n in L:
        t0=time.time(); PX=1024 if not small else 512; s=Plocha(n,list(F).index(n)+1,N=700 if not small else 420); F[n](s); t1=time.time(); b=s.build(); t2=time.time(); [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; [bpy.data.meshes.remove(m) for m in list(bpy.data.meshes)]
        E=s.T+2*BR; W=int(round(PX*E/s.T)); q=E/2; me=bpy.data.meshes.new('pl'); me.from_pydata([(-q,.3,-q),(-q,.3,q),(q,.3,q),(q,.3,-q)],[],[(0,1,2,3)]); me.uv_layers.new(name='uv').data.foreach_set('uv',np.array([0,0,0,1,1,1,1,0],np.float32)); lo=bpy.data.objects.new('pl',me); bpy.context.collection.objects.link(lo); m=bpy.data.materials.new('lo'); m.use_nodes=True; me.materials.append(m); me.update()
        hi=dense(s,b); paint(hi,s)
        def bk(spp,w): im=bpy.data.images.new('x',w,w,alpha=True,float_buffer=True); im.colorspace_settings.name='Non-Color'; nt=m.node_tree; k=nt.nodes.get('cil') or nt.nodes.new('ShaderNodeTexImage'); k.name='cil'; k.image=im; nt.nodes.active=k; k.select=True; sc=bpy.context.scene; sc.cycles.samples=spp; bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo; bpy.ops.object.bake(type='EMIT',use_selected_to_active=True,cage_extrusion=.0,max_ray_distance=1.,margin=0,use_clear=True); a=np.zeros(w*w*4,np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(w,w,4)
        a=srgb(bk(4,W)[:,:,:3]); hi['mat']=1.; hi.update_tag(); bpy.context.view_layer.update(); c=cv2.resize(bk(1,W//2),(W,W)); H=np.zeros((W,W),np.float32); st=E/W; SO.so_height(-q+st/2,-q+st/2,st,W,s.top,s.bot,_F(H)); H=cv2.GaussianBlur(H,(0,0),.7)
        def fold(I):
            """The border that hangs over is laid back over the other side."""
            k=int(round(BR/st)); I=I if I.ndim==3 else I[:,:,None]; w=np.linspace(0,1,2*k+2)[1:-1].astype(np.float32); w=w*w*(3-2*w)
            for ax in (0,1): I=np.moveaxis(I,ax,0); n0=I.shape[0]; m0=n0-2*k; left=I[0:2*k]; right=I[m0:m0+2*k]; mixd=right*(1-w)[:,None,None]+left*w[:,None,None]; body=I[k:k+m0].copy(); body[m0-k:]=mixd[:k]; body[:k]=mixd[k:]; I=np.moveaxis(body,0,ax)
            return I
        A=fold(a.astype(np.float32)); Hh=fold(H); C=fold(c[:,:,:3].astype(np.float32)); hh=Hh[:,:,0]; dx=(np.roll(hh,-1,1)-np.roll(hh,1,1))/(2*st); dz=(np.roll(hh,-1,0)-np.roll(hh,1,0))/(2*st); nx,nz=[np.clip(-v*.9*.5+.5,0,1) for v in (dx,dz)]; hn=np.clip((hh-s.bot)/(s.top-s.bot),0,1); N=np.stack([nx,nz,hn],2)
        Image.fromarray(np.clip(A*255+.5,0,255).astype(np.uint8)).save('%s/%s.webp'%(OUT,n),quality=84,method=6); Image.fromarray(np.clip(cv2.resize(N.astype(np.float32),(PX//2,PX//2),interpolation=cv2.INTER_AREA)*255+.5,0,255).astype(np.uint8)).save('%s/%s_n.webp'%(OUT,n),quality=88,method=6)
        em=C[:,:,0]; sh=C[:,:,1]; al=np.where(em>.04,128+em*127,sh*127); Image.fromarray(np.clip(cv2.resize(al,(PX//2,PX//2),interpolation=cv2.INTER_AREA),0,255).astype(np.uint8)).convert('RGB').save('%s/%s_m.webp'%(OUT,n),quality=84,method=6); print('%s dílů %d, vrcholů %d, %.0f+%.0f+%.0f s'%(n,len(s.P),len(b[0][0]),t1-t0,t2-t1,time.time()-t2),flush=True)
        if not small: memo[n]=otisk(n); json.dump(memo,open(MEM,'w'))
