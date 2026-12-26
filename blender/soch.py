# The language of shapes. Metres, Y up, front towards +Z. Shapes inside one group melt together, groups meet with an edge.
import ctypes, math, os, numpy as np
D=os.path.dirname(os.path.abspath(__file__)); SO=ctypes.CDLL(D+'/libsochar.so'); SO.so_build.argtypes=[ctypes.c_int,ctypes.c_float]; SO.so_low.argtypes=[ctypes.c_int,ctypes.c_float]; SO.so_height.argtypes=[ctypes.c_float]*3+[ctypes.c_int]+[ctypes.c_float]*2+[ctypes.POINTER(ctypes.c_float)] if hasattr(SO,'so_height') else None; SO.so_clip.argtypes=[ctypes.c_float]*3; SO.so_geo.argtypes=[ctypes.POINTER(ctypes.c_float)]+[ctypes.c_float]*5
_F=lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); _I=lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_int))
SPH,ELL,RC,BOX,CYL,TOR,CRY,GAB,BEZ,ROK,PRS,LAT,TUB=range(13)
PLAIN,SKIN,CLOTH,LEATHER,METAL,WOOD,STONE,ROOF,HAIR,FUR,BONE,GLOW,CRYSTAL,SCALE,CHAIN,THATCH,ROPE,LEAF,EARTH,ICE,CLAY,BRICK,GEM=range(23)
pi=math.pi; sin=math.sin; cos=math.cos
def rot(x=0,y=0,z=0):
    """Euler in degrees: roll z, then pitch x, then yaw y. Columns are the axes."""
    x,y,z=[a*pi/180 for a in (x,y,z)]; cx,sx,cy,sy,cz,sz=cos(x),sin(x),cos(y),sin(y),cos(z),sin(z); X=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]); Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]); Z=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]); return Y@X@Z
def along(d,f=(0,0,1)):
    y=np.asarray(d,float); y=y/np.linalg.norm(y); x=np.cross(y,f); x=np.cross(y,(1,0,0.001)) if np.linalg.norm(x)<1e-3 else x; x=x/np.linalg.norm(x); return np.stack([x,y,np.cross(x,y)],1)
def rgb(h): return np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255])
def h1(a,b=0,c=0):
    def H(x): x&=0xffffffff; x^=x>>16; x=x*0x7feb352d&0xffffffff; x^=x>>15; x=x*0x846ca68b&0xffffffff; return x^(x>>16)
    return (H((a*73856093&0xffffffff)^(b*19349663&0xffffffff)^(c*83492791&0xffffffff))&0xffffff)/16777216
class Part:
    def __init__(me,t_,m,/,**k):
        me.t=t_; me.kind=m.kind; me.op=0; me.grp=m.grp; me.k=m.k; me.p=np.zeros(3); me.R=np.eye(3); me.s=np.zeros(3); me.r=me.r2=me.h=0.; me.sc=np.ones(3); me.shell=0.; me.cn=[]; me.b1=np.zeros(3); me.b2=np.zeros(3); me.fn=0; me.fa=0.; me.col=m.col.copy(); me.var=m.var; me.bump=m.bump; me.glow=m.glow; me.wear=m.wear; me.bx=me.by=0.; me.segn=0; me.segd=0.; me.ax=np.zeros(3); me.chis=m.chis; me.q=[]; me.seed=h1(len(m.P)+1,m.grp*17,m.sd)
        for a,b in k.items(): setattr(me,a,b)
    def rot(s,x=0,y=0,z=0): s.R=s.R@rot(x,y,z); return s
    def turn(s,M): s.R=s.R@M; return s
    def scale(s,x,y=None,z=None): s.sc=np.array([x,x if y is None else y,x if z is None else z],float); return s
    def cut(s,n,o=0.): n=np.asarray(n,float); s.cn.append((n/np.linalg.norm(n),o)); return s
    def onion(s,t): s.shell=t; return s
    def sub(s): s.op=1; return s
    def inter(s): s.op=2; return s
    def c(s,h): s.col=rgb(h); return s
    def m(s,k,h): s.kind=k; s.col=rgb(h); return s
    def soft(s,k): s.k=k; return s
    def vary(s,v): s.var=v; return s
    def lit(s,g=1.): s.glow=g; return s
    def flat(s,b=0.): s.bump=b; return s
    def folds(s,n,a): s.fn=n; s.fa=a; return s
    def bend(s,x=0.,y=0.): s.bx=x; s.by=y; return s
    def rim(s,w): s.r2=w; return s
    def seg(s,n,d=.008): s.segn=n; s.segd=d; return s
    def axis(s,v): s.ax=np.asarray(v,float); s.ax/=np.linalg.norm(s.ax); return s
    def chisel(s,k): s.chis=k; return s
    def sdd(s,v): s.seed=v; return s
    def vec(s):
        a=np.zeros(64,np.float32); a[0]=s.t; a[1]=s.kind; a[2]=s.op; a[3]=s.grp; a[4]=s.k; a[5:8]=s.p; a[8:17]=s.R.T.ravel(); a[17:20]=s.s; a[20]=s.r; a[21]=s.r2; a[22]=s.h; a[23:26]=s.sc; a[26]=s.shell; a[27]=min(3,len(s.cn))
        for i,(n,o) in enumerate(s.cn[:3]): a[28+i*3:31+i*3]=n; a[37+i]=o
        a[40:43]=s.b1; a[43:46]=s.b2; a[46]=s.fn; a[47]=s.fa; a[48]=s.seed; a[49:52]=s.col; a[52]=s.var; a[53]=s.bump; a[54]=s.glow; a[55]=s.wear; a[56]=s.bx; a[57]=s.by; a[58]=s.segn; a[59]=s.segd; a[60:63]=s.ax; a[63]=s.chis; return a
class Many(list):
    """What was done on one side is done on the other too."""
    def __getattr__(s,n):
        def f(*a,**k):
            for i,p in enumerate(s):
                b=a
                if n in ('rot','turn') and i==1: b=mir_rot(*a,**k) if n=='rot' else (MX@a[0]@MX,); getattr(p,n)(*b); continue
                if n in ('cut','axis') and i==1: v=np.array(a[0],float)*(-1,1,1); b=(v,)+tuple(a[1:])
                getattr(p,n)(*b,**k)
            return s
        return f
MX=np.diag([-1.,1.,1.])
def mir_rot(x=0,y=0,z=0): return (x,-y,-z)
class Soch:
    def __init__(s,name='',N=150,tris=900,tex=0,sd=0): s.name=name; s.N=N; s.tris=tris; s.tex=tex; s.sd=sd; s.P=[]; s.grp=0; s.k=0.; s.kind=PLAIN; s.col=np.array([.5,.5,.5]); s.var=.08; s.bump=1.; s.wear=1.; s.glow=0.; s.chis=1.; s.O=np.zeros(3); s.Fr=np.eye(3); s.mir=False; s.lo=None; s.hi=None; s.fine=1.; s.nw=.3; s.edge=1.; s.dens=1.; s.shade=1.; s.ground=None; s.px=170.; s.geo=None; s.under=False; s.spp=4; s.skup='spol'; s.lite=None; s.mode=0
    def mat(s,k,h,var=None,bump=None,glow=0.): s.kind=k; s.col=rgb(h); s.var=.08 if var is None else var; s.bump=1. if bump is None else bump; s.glow=glow; return s
    def group(s,k=0.): s.grp+=1; s.k=k; return s
    def rough(s):
        """Many small things lie on a simple body: the light mesh is made of the body, the small things are only painted on it."""
        s.lite=s.lite if s.lite is not None else list(s.P); return s
    def frame(s,o=(0,0,0),R=None): s.O=np.asarray(o,float); s.Fr=np.eye(3) if R is None else R; return s
    def both(s,on=True): s.mir=on; return s
    def add(s,p):
        def put(q,mir):
            if mir: q.p=q.p*(-1,1,1); q.R=MX@q.R@MX; q.b1=q.b1*(-1,1,1); q.b2=q.b2*(-1,1,1); q.cn=[(n*(-1,1,1),o) for n,o in q.cn]; q.q=[(-v if (i%(2 if q.t==PRS else 4)==0 and q.t in (PRS,TUB)) else v) for i,v in enumerate(q.q)]
            q.p=s.O+s.Fr@q.p; q.R=s.Fr@q.R; q.grp=s.grp
            if s.mode!=2: s.P.append(q)
            if s.lite is not None and s.mode!=1: s.lite.append(q)
            return q
        if not s.mir: return put(p,False)
        import copy; q=copy.deepcopy(p); q.seed=h1(len(s.P)+77,s.grp,5); return Many([put(p,False),put(q,True)])
    def sph(s,p,r): return s.add(Part(SPH,s,p=np.array(p,float),r=r))
    def ell(s,p,x,y,z): return s.add(Part(ELL,s,p=np.array(p,float),s=np.array([x,y,z],float)))
    def cap(s,a,b,r,r2=None): a=np.array(a,float); b=np.array(b,float); return s.add(Part(RC,s,p=a,h=max(1e-3,np.linalg.norm(b-a)),R=along(b-a),r=r,r2=r if r2 is None else r2))
    def box(s,p,x,y,z,r=.01): return s.add(Part(BOX,s,p=np.array(p,float),s=np.array([x,y,z],float),r=min(r,min(x,y,z)*.95)))
    def cyl(s,a,b,r,r2=None,round=.01): a=np.array(a,float); b=np.array(b,float); h=np.linalg.norm(b-a)/2; r2=r if r2 is None else r2; return s.add(Part(CYL,s,p=(a+b)/2,R=along(b-a),s=np.array([r,h,r2],float),r=min(round,min(h,max(.002,min(r,r2)))*.9)))
    def tor(s,p,R,r): return s.add(Part(TOR,s,p=np.array(p,float),r=R,r2=r))
    def cry(s,p,r,h,tip,n=6): return s.add(Part(CRY,s,p=np.array(p,float),r=r,h=h,r2=tip,s=np.array([n,0,0],float)))
    def gab(s,p,x,y,z,r=.01): return s.add(Part(GAB,s,p=np.array(p,float),s=np.array([x,y,z],float),r=r))
    def rok(s,p,r,n=14,soft=.1,which=.1): return s.add(Part(ROK,s,p=np.array(p,float),r=r,s=np.array([n,soft,0],float),h=which))
    def bez(s,a,b,c,r,r2): a,b,c=[np.array(v,float) for v in (a,b,c)]; return s.add(Part(BEZ,s,p=a,b1=b-a,b2=c-a,r=r,r2=r2))
    def prs(s,p,pts,h,r=.008): return s.add(Part(PRS,s,p=np.array(p,float),q=[float(v) for a in pts for v in a],h=h,r=r))
    def lat(s,p,pts,r=.006): pts=[(0,pts[0][1])]+[tuple(a) for a in pts]+[(0,pts[-1][1])]; return s.add(Part(LAT,s,p=np.array(p,float),q=[float(v) for a in pts for v in a],r=r))
    def ring(s,p,pts,r=.004): return s.add(Part(LAT,s,p=np.array(p,float),q=[float(v) for a in pts for v in a],r=r))
    def tub(s,pts,smooth=4):
        """Tube through points (x,y,z,radius)."""
        P=np.array(pts,float)
        if smooth>1 and len(P)>2:
            Q=[]; E=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]])
            for i in range(1,len(E)-2):
                for j in range(smooth): t=j/smooth; a,b,c,d=E[i-1],E[i],E[i+1],E[i+2]; Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
            P=np.array(Q+[E[-2]])
        P[:,3]=np.maximum(P[:,3],.0015); return s.add(Part(TUB,s,q=list(P.ravel())))
    def build(s):
        """Dense mesh (p n part faces), light mesh (p n faces), table of parts."""
        def put(L):
            SO.so_new()
            for p in L: a=p.vec(); q=np.array(p.q or [0],np.float32); SO.so_add(_F(a),_F(q),len(p.q))
        def table():
            m=SO.so_parts(); A=np.zeros((m,11),np.float32)
            for i in range(m): b=np.zeros(11,np.float32); SO.so_part(i,_F(b)); A[i]=b
            return A
        put(s.P)
        SO.so_clip(getattr(s,'clip',0.),*getattr(s,'clipy',(-.2,.2))); n=SO.so_build(s.N,1.); k=SO.so_faces(); p=np.zeros((n,3),np.float32); nn=np.zeros((n,3),np.float32); q=np.zeros(n,np.int32); f=np.zeros((k,4),np.int32); SO.so_get(_F(p),_F(nn),_I(q),_I(f)); A=table(); big=float((p.max(0)-p.min(0)).max()); G=np.zeros((n,4),np.float32); e=s.fine; q4=s.geo or (max(.03/e,.045*big**.6),.42*max(.35,min(2.2,big))**.8,.013/e*max(1,big**.55),.05/e*max(1,big**.55)); SO.so_geo(_F(G),*q4,-1e9 if s.ground is None else s.ground)
        if not s.tris: return (p,nn,q,f,G),None,A
        if s.lite is not None: put(s.lite); SO.so_build(min(s.N,190),.3); B=table()
        l=SO.so_low(s.tris,s.nw); t=SO.so_lowtris(); lp=np.zeros((l,3),np.float32); ln=np.zeros((l,3),np.float32); lf=np.zeros((t,3),np.int32); SO.so_lowget(_F(lp),_F(ln),_I(lf)); lk=np.zeros(l,np.int32); SO.so_lowpart(_I(lk))
        if s.lite is not None: lk=lk+len(A); A=np.concatenate([A,B])
        return (p,nn,q,f,G),(lp,ln,lf,lk),A
# outlines in a plane
def circle(r,n=20,a0=0,x=0,y=0,ry=None): return [(x+r*sin(a0+i*2*pi/n),y+(ry or r)*cos(a0+i*2*pi/n)) for i in range(n)]
def ngon(*p): return list(p)
def star(n,r,q,a0=0): return [((r if i%2==0 else q)*sin(a0+i*pi/n),(r if i%2==0 else q)*cos(a0+i*pi/n)) for i in range(2*n)]
def spline(P,k=5,closed=True):
    P=np.array(P,float); n=len(P); Q=[]
    for i in range(n if closed else n-1):
        a,b,c,d=[P[(i+j)%n] if closed else P[min(n-1,max(0,i+j))] for j in (-1,0,1,2)]
        for j in range(k): t=j/k; Q.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return Q if closed else Q+[tuple(P[-1])]
def shift(P,x=0,y=0,s=1,a=0): c,n=cos(a*pi/180),sin(a*pi/180); return [(x+s*(u*c-v*n),y+s*(u*n+v*c)) for u,v in P]
def moon(r,k=.62,o=.45,n=18): # crescent with its horns up
    A=[(r*sin(a),-r*cos(a)) for a in np.linspace(-2.35,2.35,n)]; q=r*k; B=[(q*sin(a)*1.0,-q*cos(a)+r*o) for a in np.linspace(2.05,-2.05,n)]; return A+B
