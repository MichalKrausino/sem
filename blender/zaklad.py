# Blender as a workshop: takes shapes in metres (Y up, front +Z), paints them by hand-painted rules, bakes and renders.
import bpy, ctypes, math, os, sys, time, numpy as np
sys.path.insert(0,os.path.join(bpy.utils.resource_path('LOCAL'),'python/lib/python3.13/site-packages')) # the shader reader lives here
from mathutils import Matrix, Vector
from cycles.osl import update_script_node
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D); from soch import *
def lin(c): c=np.asarray(c,dtype=np.float32); return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,1); return np.where(c<=0.0031308,c*12.92,1.055*np.power(c,1/2.4)-0.055)
def hexl(h): return lin(np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],dtype=np.float32))
def reset():
    global MALBA
    MALBA=None; bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.shading_system=True; s.view_settings.view_transform='Standard'; s.render.threads_mode='FIXED'; s.render.threads=int(os.environ.get('VLAKEN') or os.cpu_count()); s.cycles.use_adaptive_sampling=False; s.cycles.max_bounces=0; s.cycles.diffuse_bounces=0; return s
def attr(me,name,v,t='FLOAT'):
    a=me.attributes.new(name,t,'POINT'); a.data.foreach_set('vector' if t=='FLOAT_VECTOR' else 'color' if t=='FLOAT_COLOR' else 'value',np.asarray(v,dtype=np.float32).ravel())
def mesh(name,p,f,col,kind,glow=None,var=None,seed=None,osa=None,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([],[],[]); n=len(p); me.vertices.add(n); me.vertices.foreach_set('co',np.asarray(p,dtype=np.float32).ravel()); f=np.asarray(f); k=f.shape[1]; me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.astype(np.int32).ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype=np.int32)); me.polygons.foreach_set('loop_total',np.full(len(f),k,dtype=np.int32)); me.update(calc_edges=True); me.validate()
    z=np.zeros(n); attr(me,'c0',np.concatenate([col,np.ones((n,1))],1),'FLOAT_COLOR'); attr(me,'kind',kind); attr(me,'glow',z if glow is None else glow); attr(me,'var',z+0.08 if var is None else var); attr(me,'seed',z if seed is None else seed); attr(me,'osa',np.tile([0,1,0],(n,1)) if osa is None else osa,'FLOAT_VECTOR')
    if smooth: me.shade_smooth()
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
def dense(s,built=None):
    """The rich mesh of a sculpture, with everything the painter wants to know."""
    (p,n,q,f,G),low,A=built or s.build(); a=A[q]; o=mesh(s.name,p,f,lin(a[:,:3]),a[:,3],a[:,4],a[:,5],a[:,7],a[:,8:11]); attr(o.data,'wear',a[:,6]*s.edge); attr(o.data,'geo',np.concatenate([G[:,:3],np.ones((len(G),1),np.float32)],1),'FLOAT_COLOR'); attr(o.data,'bul',G[:,3]); return o
MALBA=None
def painter():
    """One material for everything: all it needs to know comes with the points of the mesh."""
    global MALBA
    if MALBA: return MALBA
    m=bpy.data.materials.new('malba'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N=t.nodes.new; out=N('ShaderNodeOutputMaterial'); em=N('ShaderNodeEmission'); t.links.new(em.outputs[0],out.inputs[0]); sc=N('ShaderNodeScript'); sc.mode='EXTERNAL'; sc.filepath=D+'/maluj.osl'; assert update_script_node(sc,lambda *a:None),'osl'
    def A(n,s,k,o=False): a=N('ShaderNodeAttribute'); a.attribute_name=n; a.attribute_type='OBJECT' if o else 'GEOMETRY'; t.links.new(a.outputs[k],sc.inputs[s])
    A('c0','c0','Color'); [A(n,n,'Fac') for n in ('kind','glow','var','seed','bul')]; A('wear','hrana','Fac'); A('osa','osa','Vector'); A('geo','geo','Color'); [A('["%s"]'%n if False else n,n,'Fac',True) for n in ('ylo','yhi','jemne','vrch','mat')]
    t.links.new(sc.outputs['Col'],em.inputs[0]); MALBA=m; return m
def paint(o,s,lo=None,hi=None):
    ys=[v.co.y for v in o.data.vertices] if (s.lo is None or s.hi is None) else [0]; o['ylo']=float(min(ys) if s.lo is None else s.lo); o['yhi']=float(max(ys) if s.hi is None else s.hi); o['jemne']=float(s.fine); o['vrch']=float(s.shade); o['mat']=0.; o.data.materials.clear(); o.data.materials.append(painter())
def camera(eye,at,fov=0.5,W=800,H=600):
    s=bpy.context.scene; c=bpy.data.cameras.new('cam'); o=bpy.data.objects.new('cam',c); bpy.context.collection.objects.link(o); c.sensor_fit='VERTICAL'; c.angle=fov; z=(Vector(eye)-Vector(at)).normalized(); x=Vector((0,1,0)).cross(z).normalized(); y=z.cross(x); o.matrix_world=Matrix(((x[0],y[0],z[0],eye[0]),(x[1],y[1],z[1],eye[1]),(x[2],y[2],z[2],eye[2]),(0,0,0,1))); s.camera=o; s.render.resolution_x=W; s.render.resolution_y=H; s.render.resolution_percentage=100; return o
def render(path,spp=24,denoise=True):
    s=bpy.context.scene; s.cycles.samples=spp; s.cycles.use_denoising=denoise; s.render.filepath=path; s.render.image_settings.file_format='PNG'; s.render.film_transparent=False; t=time.time(); bpy.ops.render.render(write_still=True); print('render',path,round(time.time()-t,1),'s',flush=True)
def world(c): w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=(*c,1); b.inputs[1].default_value=1
