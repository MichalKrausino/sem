# Quick look at sculptures: python nahled.py out.png module name[,name...] [game|front|both] ; or module:function for a whole scene
import os, sys, importlib; sys.path.insert(0,'/home/claude/sem/blender'); from zaklad import *
def place(s,M,**k): o=dense(s); o.matrix_world=Matrix([list(r) for r in M]) if not isinstance(M,Matrix) else M; paint(o,s); return o
def T(x=0,y=0,z=0,R=None,sc=1.): M=np.eye(4); M[:3,:3]=(np.eye(3) if R is None else R)*sc; M[:3,3]=(x,y,z); return M
def sheet(out,items,cols=4,cell=2.0,W=1500,spp=10,view='front'):
    """Several things side by side; every one is scaled to its cell."""
    reset(); world((.07,.065,.085)); n=len(items); cols=min(cols,n); rows=(n+cols-1)//cols
    for i,s in enumerate(items):
        s.N=min(s.N,int(os.environ.get('NAH','170')))
        b=s.build(); p=b[0][0]; lo,hi=p.min(0),p.max(0); c=(lo+hi)/2; k=1.7/max(hi-lo); x=(i%cols-(cols-1)/2)*cell; y=((rows-1)/2-i//cols)*cell; o=dense(s,b); a={'front':rot(18,-28,0),'back':rot(18,150,0),'game':rot(50,-20,0),'side':rot(10,-90,0),'plain':rot(0,0,0)}[view]; M=np.eye(4); M[:3,:3]=a*k; M[:3,3]=np.array([x,y,0])-a@c*k; o.matrix_world=Matrix([list(r) for r in M]); paint(o,s)
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); cam.type='ORTHO'; cam.ortho_scale=max(cols,rows)*cell; co.location=(0,0,20); s=bpy.context.scene; s.camera=co; s.render.resolution_x=int(W*cols/max(cols,rows)); s.render.resolution_y=int(W*rows/max(cols,rows)); render(out,spp)
if __name__=='__main__':
    out,mod=sys.argv[1:3]; view=sys.argv[4] if len(sys.argv)>4 else 'front'
    if ':' in mod: m,f=mod.split(':'); getattr(importlib.import_module(m),f)(out,*sys.argv[3:])
    else:
        m=importlib.import_module(mod); L=[]
        for n in sys.argv[3].split(','): L.append(m.MODELY[n]())
        sheet(out,L,int(sys.argv[5]) if len(sys.argv)>5 else 4,view=view)
