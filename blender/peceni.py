# Bakes sculptures: light mesh with its own patch of painted picture. Everything is remembered in mezi/, only what changed is baked again.
#   python peceni.py [part/of] [name,name…]
import sys, os, json, hashlib, time, glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from zaklad import *
import cv2; from soch import _F, _I
MEZI=D+'/mezi'; os.makedirs(MEZI,exist_ok=True)
rd=lambda f: open(f,'rb').read()
VER=open(D+'/verze.txt').read().strip()
def key(s):
    h=hashlib.sha1(VER.encode()); h.update(repr((s.name,s.N,s.tris,s.fine,s.nw,s.edge,s.dens,s.shade,s.lo,s.hi,s.ground,s.px,s.under)).encode())
    for p in s.P: h.update(p.vec().tobytes()); h.update(np.array(p.q or [0],np.float32).tobytes())
    for p in (s.lite or []): h.update(p.vec().tobytes()); h.update(np.array(p.q or [0],np.float32).tobytes())
    if getattr(s,'back',None) is False: h.update(b'zada')
    return h.hexdigest()[:16]
def corners(p,f,lim=62):
    """Normals of corners: soft across gentle bends, hard over edges."""
    a,b,c=p[f[:,0]],p[f[:,1]],p[f[:,2]]; fn=np.cross(b-a,c-a); ar=np.linalg.norm(fn,axis=1); un=fn/np.maximum(ar,1e-12)[:,None]; n=len(f); V=f.ravel(); order=np.argsort(V,kind='stable'); st=np.searchsorted(V[order],np.arange(len(p)+1)); out=np.zeros((n*3,3),np.float32); cl=math.cos(lim*pi/180)
    ang=np.zeros((n,3)); P=[a,b,c]
    for i in range(3): u=P[(i+1)%3]-P[i]; v=P[(i+2)%3]-P[i]; ang[:,i]=np.arccos(np.clip((u*v).sum(1)/np.maximum(1e-12,np.linalg.norm(u,axis=1)*np.linalg.norm(v,axis=1)),-1,1))
    w=(ang*ar[:,None]).ravel()
    for v in range(len(p)):
        k=order[st[v]:st[v+1]]
        if not len(k): continue
        U=un[k//3]; M=(U@U.T>cl)*w[k][None,:]; s=M@U; out[k]=s/np.maximum(np.linalg.norm(s,axis=1),1e-9)[:,None]
    return out.reshape(n,3,3)
def unwrap(p,f,margin):
    me=bpy.data.meshes.new('lo'); me.from_pydata(p.tolist(),[],f.tolist()); me.update(); o=bpy.data.objects.new('lo',me); bpy.context.collection.objects.link(o); me.uv_layers.new(name='uv'); bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.12,island_margin=0.,area_weight=0.,correct_aspect=False,scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True,margin_method='ADD',margin=margin,shape_method='CONCAVE' if len(f)<2600 else 'CONVEX'); bpy.ops.object.mode_set(mode='OBJECT'); uv=np.zeros(len(f)*6,np.float32); me.uv_layers[0].data.foreach_get('uv',uv); return o,uv.reshape(-1,3,2)
def bakeimg(lo,hi,W,H,spp,ext,name):
    im=bpy.data.images.new(name,W,H,alpha=True,float_buffer=True); im.colorspace_settings.name='Non-Color'; m=lo.data.materials[0]; t=m.node_tree; n=t.nodes.get('cil') or t.nodes.new('ShaderNodeTexImage'); n.name='cil'; n.image=im; t.nodes.active=n; n.select=True; s=bpy.context.scene; s.cycles.samples=spp; bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo; bpy.ops.object.bake(type='EMIT',use_selected_to_active=True,cage_extrusion=ext,max_ray_distance=ext*2.4,margin=0,use_clear=True); a=np.zeros(W*H*4,np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(H,W,4)
def bake(s,verbose=True):
    t0=time.time(); k=key(s); out='%s/%s.npz'%(MEZI,s.name)
    if os.path.exists(out):
        try:
            if str(np.load(out)['klic'])==k: return False
        except Exception: pass
    if not bpy.context.scene.cycles.shading_system or not bpy.data.worlds: reset(); world((0,0,0))
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
    b=s.build(); (p,nn,q,fq,G),(lp,ln,lf,lk),A=b
    e1=lp[lf[:,1]]-lp[lf[:,0]]; e2=lp[lf[:,2]]-lp[lf[:,0]]; cr=np.cross(e1,e2); ar=np.linalg.norm(cr,axis=1); keep=ar>1e-10
    if s.under: y0=lp[:,1].min(); H=lp[:,1].max()-y0; keep&=~((cr[:,1]/np.maximum(ar,1e-12)<-.6)&(lp[lf][:,:,1].max(1)<y0+.12*H+.03)) # nobody sees the underside of what stands on the ground
    if getattr(s,'back',False): keep&=~(cr[:,2]/np.maximum(ar,1e-12)<-.45) # nor the back of a wall
    pl=getattr(s,'planar',False)
    if pl: keep&=cr[:,2]/np.maximum(ar,1e-12)>.35
    lf=lf[keep]; area=float(ar[keep].sum()/2); side=math.sqrt(area*s.px**2/.62); lo,uv=unwrap(lp,lf,2.2/max(48,side)); uv=lp[lf][:,:,:2].astype(np.float32)/max(1.,float(np.abs(lp).max())*2)+.5 if pl else uv; ua=uv[:,1]-uv[:,0]; ub=uv[:,2]-uv[:,0]; uvA=abs(ua[:,0]*ub[:,1]-ua[:,1]*ub[:,0]).sum()/2; scale=s.px*math.sqrt(area/max(uvA,1e-9)); mn=uv.reshape(-1,2).min(0); mx=uv.reshape(-1,2).max(0); W,H=[max(16,int(math.ceil(v*scale/4+1)*4)) for v in (mx-mn)]
    U=(uv-mn)*scale+2.; U/=(W,H); data=U.astype(np.float32).ravel(); lo.data.uv_layers[0].data.foreach_set('uv',data); N=corners(lp,lf); m=bpy.data.materials.new('lo'); m.use_nodes=True; lo.data.materials.append(m); lo.data.shade_smooth()
    hi=dense(s,b); paint(hi,s); ext=.02*max(.5,float((p.max(0)-p.min(0)).max())**.7)+.006; a=bakeimg(lo,hi,W,H,s.spp,ext,'a'); hi['mat']=1.; hi.update_tag(); bpy.context.view_layer.update(); c=bakeimg(lo,hi,W//2,H//2,1,ext,'c'); c=cv2.resize(c,(W,H),interpolation=cv2.INTER_NEAREST); mask=(a[:,:,3]>.5); rgbx=srgb(a[:,:,:3]); em,sh=c[:,:,0],c[:,:,1]; al=np.where(em>.04,128+np.clip(em,0,1)*127,np.clip(sh,0,1)*127)
    img=np.concatenate([np.clip(rgbx*255+.5,0,255),al[:,:,None]],2).astype(np.uint8)
    if not mask.all() and mask.any(): lab=cv2.distanceTransformWithLabels((~mask).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1]; idx=np.zeros(lab.max()+1,np.int64); yy,xx=np.nonzero(mask); idx[lab[yy,xx]]=yy*W+xx; img=img.reshape(-1,4)[idx[lab]].reshape(H,W,4)
    # corners to vertices
    kd=A[np.maximum(lk,0),3][lf.ravel()]; C=np.concatenate([lp[lf].reshape(-1,3),N.reshape(-1,3),U.reshape(-1,2),kd[:,None]],1).astype(np.float32); Q=np.round(np.concatenate([C[:,:3]*2e4,C[:,3:6]*100,C[:,6:8]*8192,C[:,8:]],1)).astype(np.int64); _,first,inv=np.unique(Q,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); order=np.argsort(first); rank=np.empty_like(order); rank[order]=np.arange(len(order)); v=C[first[order]]; idx=rank[inv].astype(np.int32)
    far=np.zeros(len(lf)*3,np.int32); nf=SO.so_far(_F(np.ascontiguousarray(lp)),len(lp),_I(np.ascontiguousarray(lf.astype(np.int32))),len(lf),max(24,int(len(lf)*.4)),_I(far)); far=far[:nf*3]; one=np.zeros(len(lp),np.int64)-1; one[lf.ravel()]=idx; far=one[far].astype(np.int32)
    np.savez_compressed(out,klic=k,pos=v[:,:3],nor=v[:,3:6],uv=v[:,6:8],kind=v[:,8].astype(np.uint8),idx=idx,far=far,img=img,skup=s.skup,rad=0.)
    if verbose: print('%-18s %5d tri %4dx%-4d %.1fs'%(s.name,len(lf),W,H,time.time()-t0),flush=True)
    return True
