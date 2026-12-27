# Paints the pictures of the interface: every one from the same sculptures as in the game, only bigger and without haste.
#   python obrazky.py                    what changed; needs obrazky.json (tools/obrazky.ts)
#   python obrazky.py start,of,name…     these again
import sys, os, json, time, hashlib, subprocess, re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); D=os.path.dirname(os.path.abspath(__file__)); OUT=D+'/../assets'; S=256
PAS=re.compile(r'^vec-(hlava|trup|pesti|nohy|srdce)_([a-z]+[1-4])$'); PO=D+'/mezi/obr'; MEM=D+'/mezi/obrazky.json'; VER='1' # way of painting pictures
if len(sys.argv)>1 and sys.argv[1]=='dilnik': from zaklad import *
def work(names):
    import svet, cv2; from PIL import Image; from soch import _F; import peceni
    J=json.load(open(D+'/obrazky.json')); R=svet.models(); reset(); world((0,0,0)); C={}
    def geo(n):
        if n not in C:
            if len(C)>60: C.clear()
            s=R[n](); s.N=min(s.N,190); s.tris=0; s.clip=0.; b=s.build(); C[n]=(s,b)
        return C[n]
    def one(k,v):
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
        for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
        lo=np.full(3,9.); hi=np.full(3,-9.); O=[]
        for b in v['bits']:
            if b.get('k') not in R: continue
            s,g=geo(b['k']); (p,n,q,f,G),_,A=g; A=A.copy(); o=b['o'] or {}; t=lin(rgb(o.get('tint',0xffffff)).astype(np.float32)); gl=lin(rgb(o.get('glow',0xffffff)).astype(np.float32)); g3=A[:,3]==GLOW
            c=lin(A[:,:3]); c=np.where((g3|(A[:,4]>.5))[:,None],c*gl,c*t); gem=np.isin(A[:,3],(CRYSTAL,GEM,ICE))
            if o.get('own') and gem.any(): c=np.where(gem[:,None],np.clip(c*1.05+gl*.06,0,1),c)
            if o.get('own') and o.get('metal',0)>.5: A[:,3]=np.where(np.isin(A[:,3],(STONE,CLAY,BRICK)),METAL,A[:,3])
            A[:,:3]=srgb(c); ob=dense(s,((p,n,q,f,G),None,A)); paint(ob,s); M=np.eye(4); M[:3]=np.array(b['m']).reshape(3,4); ob.matrix_world=Matrix([list(r) for r in M]); w=p@M[:3,:3].T+M[:3,3]; lo=np.minimum(lo,w.min(0)); hi=np.maximum(hi,w.max(0)); O.append(ob)
        c=(lo+hi)/2; r=max(.05,max(hi[0]-lo[0],hi[1]-lo[1],(hi[2]-lo[2])*.8)/2)*1.1*v.get('fit',1); fov=.5; d=r/math.tan(fov/2)+r*.4; eye=(c[0]+d*.12,c[1]+d*.3,c[2]+d*.94); camera(eye,c,fov,S,S); sc=bpy.context.scene; sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'; sc.camera.data.clip_end=100; sc.view_settings.view_transform='Standard'
        def shoot(path,spp): sc.cycles.samples=spp; sc.cycles.use_denoising=False; sc.render.filepath=path; bpy.ops.render.render(write_still=True); return cv2.cvtColor(cv2.imread(path,cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA).astype(np.float32)/255
        T='/tmp/obr_%d.png'%os.getpid(); a=shoot(T,14); [ob.__setitem__('mat',1.) for ob in O]; [ob.update_tag() for ob in O]; bpy.context.view_layer.update(); e=shoot(T,3)[:,:,0]*(a[:,:,3]>.5); al=a[:,:,3]; rgb_=a[:,:,:3]
        # light from inside spills over, a dark line holds the shape together
        hot=np.clip((e-.35)/.3,0,1)[:,:,None]; mx=rgb_.max(2,keepdims=True); rgb_=rgb_*(1-hot)+hot*mx*(rgb_/np.maximum(mx,1e-3))**3. # what glows keeps its colour
        em=(e>.55).astype(np.float32)[:,:,None]*rgb_; halo=cv2.GaussianBlur(em,(0,0),9)*.9+cv2.GaussianBlur(em,(0,0),3)*.35; rgb_=1-(1-rgb_)*(1-np.clip(halo,0,1)); ha=np.clip(halo.max(2),0,1); ou=cv2.GaussianBlur(cv2.dilate(al,np.ones((5,5),np.uint8)),(0,0),1.1); A2=np.maximum(al,np.clip(ou*.85,0,1)); A3=np.maximum(A2,ha*.8); hc=halo/np.maximum(ha[:,:,None],1e-3); base=rgb_*al[:,:,None]+np.array([.05,.035,.06])*(1-al[:,:,None])*(A2>.02)[:,:,None]; k0=np.clip((A3-A2)/np.maximum(A3,1e-3),0,1)[:,:,None]; col=base*(1-k0)+hc*k0
        im=np.clip(np.concatenate([col,A3[:,:,None]],2)*255+.5,0,255).astype(np.uint8); im=Image.fromarray(im,'RGBA')
        if PAS.match(k): im.resize((208,208),Image.LANCZOS).save('%s/%s.png'%(PO,k),compress_level=3)
        else: im.save('%s/o_%s.webp'%(OUT,k),quality=88,method=6)
    for i,k in enumerate(names):
        t=time.time()
        try: one(k,J[k]); print('obr %-26s %2d dílů %.1fs'%(k,len(J[k]['bits']),time.time()-t),flush=True)
        except Exception as ex: print('CHYBA',k,repr(ex),flush=True)
        if i%50==49: reset(); world((0,0,0))
if __name__=='__main__':
    a=sys.argv[1:]; os.makedirs(OUT,exist_ok=True); os.makedirs(PO,exist_ok=True)
    if a and a[0]=='dilnik': work(a[1].split(',')); os._exit(0)
    import svet, peceni; J=json.load(open(D+'/obrazky.json')); R=svet.models(); H={}; memo=json.load(open(MEM)) if os.path.exists(MEM) else {}
    def otisk(v):
        N=[q['k'] for q in v['bits'] if q.get('k') in R]
        for n in N:
            if n not in H: H[n]=peceni.key(R[n]())
        return hashlib.sha1((VER+json.dumps(v,sort_keys=True)+''.join(H[n] for n in N)).encode()).hexdigest()[:12]
    K={k:otisk(v) for k,v in J.items()}; L=[k for k in J if (any(k.startswith(q) for q in a[0].split(',')) if a else memo.get(k)!=K[k] or not os.path.exists('%s/%s.png'%(PO,k) if PAS.match(k) else '%s/o_%s.webp'%(OUT,k)))]; print('namalovat',len(L),'z',len(J),flush=True); t=time.time()
    for f in os.listdir(OUT):
        if f.startswith('o_') and not f.startswith('o_sada-') and (f[2:-5] not in J or PAS.match(f[2:-5])): os.remove(OUT+'/'+f)
    P=[subprocess.Popen([sys.executable,__file__,'dilnik',','.join(L[i::2])],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,env={**os.environ,'OMP_NUM_THREADS':'1','VLAKEN':'1'}) for i in range(2) if L[i::2]]; import threading
    def rd(q):
        for l in q.stdout:
            if l.startswith(('obr','CHYBA','chybí')): print(l.rstrip(),flush=True)
            if l.startswith('obr '): k=l.split()[1]; memo[k]=K[k]; json.dump(memo,open(MEM,'w'))
    T=[threading.Thread(target=rd,args=(q,)) for q in P]; [x.start() for x in T]; [x.join() for x in T]; print('obrázky',len(L),round(time.time()-t),'s')
    # the five pieces of a set lie side by side in one strip
    from PIL import Image; S5={}; [S5.setdefault(m[2],[]).append(k) for k in J for m in [PAS.match(k)] if m]; old=memo.get('pasy',{}); new={}
    for g,ks in S5.items():
        ks=['vec-%s_%s'%(q,g) for q in ('hlava','trup','pesti','nohy','srdce')]; f='%s/o_sada-%s.webp'%(OUT,g); st=''.join(memo.get(k,'?') for k in ks)
        if not all(os.path.exists('%s/%s.png'%(PO,k)) for k in ks): continue
        new[g]=st
        if old.get(g)==st and os.path.exists(f): continue
        c=Image.new('RGBA',(1040,208)); [c.paste(Image.open('%s/%s.png'%(PO,k)),(208*i,0)) for i,k in enumerate(ks)]; c.save(f,quality=82,method=6)
    for f in os.listdir(OUT):
        if f.startswith('o_sada-') and f[7:-5] not in S5: os.remove(OUT+'/'+f)
    memo['pasy']=new; json.dump(memo,open(MEM,'w')); print('pásů',len(new),'%.2f MB'%(sum(os.path.getsize(OUT+'/'+f) for f in os.listdir(OUT) if f.startswith('o_sada-'))/1e6))
