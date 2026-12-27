# Everything in the world: which shapes there are, where they belong, baking on two workers, packing into pages and the file for the game.
#   python svet.py            bake what changed, pack, write assets/
#   python svet.py bez        only pack
import sys, os, json, struct, gzip, subprocess, importlib, time, glob, re, io
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); D=os.path.dirname(os.path.abspath(__file__)); OUT=D+'/../assets'; P=2048
from soch import *
from soch import _I
MOD=('golem','zbroj','cechy','stupne','pomucky','kusy','kulisy','tvorove','dilna','stavby')
def models():
    """name -> function that gives the sculpture."""
    R={}
    for m in MOD:
        M=importlib.import_module(m)
        for n,f in M.MODELY.items(): R[n]=f
    def lean(f): # small on the screen, so half the triangles do
        def g(): s=f(); s.tris=int(max(60,s.tris*LEAN.get(s.skup,.72))); s.px*=.92 if s.skup=='tvor' else 1.; return s
        return g
    return {n:lean(f) for n,f in R.items()}
LEAN={'zbroj':.62,'tvor':.6,'spol':.8,'dilna':.8}
def worker(names):
    import peceni; R=models(); peceni.reset(); peceni.world((0,0,0)); k=0
    for n in names:
        try: k+=peceni.bake(R[n]())
        except Exception as e: print('CHYBA',n,repr(e),flush=True)
        if k and k%40==0: peceni.reset(); peceni.world((0,0,0))
    print('hotovo',k,flush=True)
def pack(items,order):
    """items: name -> (w,h); returns name -> (page,x,y), number of pages. Tries several ways and keeps the tightest."""
    import rectpack as rp
    best=None; tot=sum(w*h for w,h in items.values())
    for algo in (rp.MaxRectsBssf,rp.MaxRectsBaf,rp.MaxRectsBlsf):
        for srt in (rp.SORT_AREA,rp.SORT_LSIDE,rp.SORT_SSIDE,rp.SORT_PERI):
            k=rp.newPacker(mode=rp.PackingMode.Offline,bin_algo=rp.PackingBin.BFF,pack_algo=algo,sort_algo=srt,rotation=False); [k.add_rect(w,h,n) for n,(w,h) in items.items()]; k.add_bin(P,P,count=float('inf')); k.pack(); R={r[5]:(r[0],r[1],r[2]) for r in k.rect_list()}; n=len(k)
            if len(R)<len(items): continue
            last=sum(items[q][0]*items[q][1] for q,v in R.items() if v[0]==n-1); m=(n,last)
            if best is None or m<best[0]: best=(m,R,n)
    return best[1],best[2]
def whose(n):
    """Which bundle of the wardrobe a thing hangs in: all pieces of one set together, things of their own alone."""
    from stupne import K; m=re.match(r'^(hlava|trup|pest|pesl|noha|rameno)_([a-z]+)([134]?)$',n); return m[2]+(m[3] or '2') if m and m[2] in K else n
def geo(k,z):
    """Triangles and points in the order in which they are used, the light version too; sizes of the shape."""
    o1=z['idx'].astype(np.int32).copy(); SO.so_order(_I(o1),len(o1),len(z['pos'])); u1,f1=np.unique(o1,return_index=True); od=u1[np.argsort(f1)]; rk=np.full(len(z['pos']),0,np.int64); rk[od]=np.arange(len(od)); z['idx']=rk[o1]; o2=z['far'].astype(np.int32).copy(); SO.so_order(_I(o2),len(o2),len(z['pos'])); z['far']=rk[o2]; [z.__setitem__(q,z[q][od]) for q in ('pos','nor','uv','kind')]
    p=z['pos']; assert len(p)<65536,k; return p,float(np.abs(p).max())*1.0001
def verts(z,e,x,y,W,H):
    p=z['pos']; h,w=z['img'].shape[:2]; q=np.zeros(len(p),np.dtype([('p','<i2',3),('g','<u2'),('n','i1',3),('k','u1'),('u','<u2',2)])); q['p']=np.round(p/e*2047)*16; q['n']=np.round(z['nor']*31)*4; q['k']=z['kind']; q['u'][:,0]=np.minimum(8191,np.round((x+z['uv'][:,0]*w)/W*8192))*8; q['u'][:,1]=np.minimum(8191,np.round((y+z['uv'][:,1]*h)/H*8192))*8; return q
def streams(VB,IB):
    """Streams that press well: differences from the vertex before, high and low bytes apart."""
    zz=lambda d: ((d.astype(np.int16)<<1)^(d.astype(np.int16)>>15)).astype(np.uint16); pl=lambda u: (u>>8).astype(np.uint8).tobytes()+(u&255).astype(np.uint8).tobytes(); S1=[[],[],[]]; S2=[[],[]]; N=[[],[],[]]; K=[]; X=[]
    for q in VB:
        for c in range(3): S1[c].append(zz(np.diff(q['p'][:,c].astype(np.int32)//16,prepend=0))); N[c].append(np.diff(q['n'][:,c].astype(np.int16)//4,prepend=0).astype(np.int8).astype(np.uint8))
        for c in range(2): S2[c].append(zz(np.diff(q['u'][:,c].astype(np.int32)//8,prepend=0)))
        K.append(q['k'])
    for a in IB: a=a.astype(np.int64); hw=np.maximum.accumulate(np.concatenate([[-1],a[:-1]])); X.append(zz((hw+1-a)))
    return b''.join(pl(np.concatenate(c)) for c in S1+S2)+b''.join(np.concatenate(c).tobytes() for c in N)+np.concatenate(K).tobytes()+pl(np.concatenate(X))
sizes=lambda p: [round(float(np.linalg.norm(p,axis=1).max()),4)]+[round(float(c),4) for c in p.min(0)]+[round(float(c),4) for c in p.max(0)]
def hang(Z,worn):
    """The wardrobe: one file for every set, brought in only when somebody wears it. Shapes first, then their paintings, colours beside shine."""
    import cv2; from PIL import Image
    B={}; [B.setdefault(whose(k),[]).append(k) for k in worn]; f0=D+'/mezi/satna.json'; mem=json.load(open(f0)) if os.path.exists(f0) else {}; cv=ci=0; out={}
    for f in glob.glob(OUT+'/s_*'):
        n=os.path.basename(f); n[2:-4] in B and n.endswith('.bin') or os.remove(f)
    for g,L in B.items():
        L.sort(); f='%s/s_%s.bin'%(OUT,g); st='2'+''.join(str(Z[k]['klic']) for k in L); out[g]=L
        if mem.get(g,[0])[0]==st and os.path.exists(f): cv=max(cv,mem[g][1]); ci=max(ci,mem[g][2]); continue
        J=[]; VB=[]; IB=[]; W=[]; v0=i0=wo=0; mv=mi=0
        for k in L:
            z=dict(Z[k]); p,e=geo(k,z); h,w=z['img'].shape[:2]; assert w<=512 and h<=512,(k,w,h); a,far=z['idx'],z['far']; c=np.zeros((h,w+w//2,3),np.uint8); c[:,:w]=z['img'][:,:,:3]; c[:h//2,w:]=cv2.resize(z['img'][:,:,3],(w//2,h//2),interpolation=cv2.INTER_NEAREST)[:,:,None]; c[h//2:,w:]=c[h//2-1:h//2,w:]; o=io.BytesIO(); Image.fromarray(c).save(o,'WEBP',quality=80,method=6); o=o.getvalue()
            J.append([k,v0,len(p),i0,len(a),i0+len(a),len(far),round(e,5)]+sizes(p)+[wo,len(o)]); VB.append(verts(z,e,0,0,P,P)); IB+=[a,far]; W.append(o); v0+=len(p); i0+=len(a)+len(far); wo+=len(o); mv=max(mv,len(p)); mi=max(mi,len(a)+len(far))
        js=json.dumps([v0,i0,J],separators=(',',':')).encode(); q=gzip.compress(streams(VB,IB),9,mtime=0); open(f,'wb').write(struct.pack('<II',len(js),len(q))+js+q+b''.join(W)); mem[g]=[st,mv,mi]; cv=max(cv,mv); ci=max(ci,mi)
    json.dump({g:mem[g] for g in B},open(f0,'w')); S=[os.path.getsize('%s/s_%s.bin'%(OUT,g)) for g in B]; print('šatna    %d sad a věcí, %d tvarů, %.2f MB, nejvíc %d bodů a %d rohů'%(len(B),len(worn),sum(S)/1e6,cv,ci)); return out,[cv,ci]
def assemble():
    import cv2; from PIL import Image
    R=models(); Z={}
    for n in R:
        f=D+'/mezi/%s.npz'%n
        if os.path.exists(f): Z[n]=dict(np.load(f))
        elif not n.startswith('srdce_ram') or n=='srdce_ram': print('chybí',n)
    groups={}; [groups.setdefault(str(z['skup']),[]).append(n) for n,z in Z.items()]; groups.pop('obraz',0); base=0; info={}; J=[]; VB=[]; IB=[]; v0=i0=0
    reg=sorted(g for g in groups if g.startswith('kraj')); worn=[n for n in groups.get('zbroj',[]) if not n.endswith('_hlina')]; groups['stale']=[n for g in groups if g not in reg for n in groups[g] if n not in worn]; robe,caps=hang(Z,worn)
    com=['stale']; plan=[]
    for g in com: pos,n=pack({k:(Z[k]['img'].shape[1],Z[k]['img'].shape[0]) for k in groups[g]},0); plan.append((g,pos,n,base)); info[g]=[base,n]; base+=n
    for g in reg: pos,n=pack({k:(Z[k]['img'].shape[1],Z[k]['img'].shape[0]) for k in groups[g]},0); assert n==1,(g,n); plan.append((g,pos,n,base+(g!='kraj0'))) # the first region builds the workshop too, so its page stays
    for f in glob.glob(OUT+'/atlas*'): os.remove(f)
    for g,pos,n,b in plan:
        im=np.zeros((n,P,P,4),np.uint8); im[...,:3]=90; use=0
        for k,(i,x,y) in pos.items(): t=Z[k]['img']; h,w=t.shape[:2]; im[i,y:y+h,x:x+w]=t; use+=w*h
        for i in range(n): nm='atlas_%s'%(g if g.startswith('kraj') else b+i); Image.fromarray(im[i,:,:,:3]).save('%s/%s.webp'%(OUT,nm),quality=82,method=6); m=cv2.resize(im[i,:,:,3],(P//2,P//2),interpolation=cv2.INTER_NEAREST); Image.fromarray(m).convert('RGB').save('%s/%s_m.webp'%(OUT,nm),quality=80,method=6)
        print('%-8s %3d tvarů, %d stran, zaplněno %d %%'%(g,len(pos),n,100*use/(n*P*P)))
        for k,(i,x,y) in pos.items():
            z=Z[k]; p,e=geo(k,z); a,f=z['idx'],z['far']; J.append([k,v0,len(p),i0,len(a),i0+len(a),len(f),round(e,5)]+sizes(p)+[b+i]); VB.append(verts(z,e,x,y,P,P)); IB+=[a,f]; v0+=len(p); i0+=len(a)+len(f)
    flat={}
    for n in ('plast',):
        if n in Z: z=Z[n]; g=[q for q in plan if n in q[1]][0]; i,x,y=g[1][n]; h,w=z['img'].shape[:2]; m=np.ones(len(z['pos']),bool); A1=np.c_[z['pos'][m,:2],np.ones(m.sum())]; U1=np.c_[(x+z['uv'][m,0]*w)/P,(y+z['uv'][m,1]*h)/P]; sol=np.linalg.lstsq(A1,U1,rcond=None)[0]; flat[n]=[g[3]+i]+[round(float(v),7) for v in sol[:,0]]+[round(float(v),7) for v in sol[:,1]]; print('plocha',n,'chyba',float(abs(A1@sol-U1).max()*P))
    js=json.dumps([info,base,J,[int(g[4:]) for g in reg],flat,sorted(os.path.basename(f)[2:-5] for f in glob.glob(OUT+'/o_*.webp')),robe,caps],separators=(',',':')).encode(); js+=b' '*((-4-len(js))%4+0); raw=struct.pack('<III',len(js),v0,i0)+js+streams(VB,IB)
    with open(OUT+'/svet.bin','wb') as f: f.write(gzip.compress(raw,9,mtime=0))
    print('vrcholů %d, trojúhelníků %d, svet.bin %.2f MB, atlasy %.2f MB, stálých stran %d'%(v0,sum(j[4] for j in J)//3,os.path.getsize(OUT+'/svet.bin')/1e6,sum(os.path.getsize(f) for f in glob.glob(OUT+'/atlas*'))/1e6,base))
if __name__=='__main__':
    a=sys.argv[1:]
    if a and a[0]=='dilnik': worker(a[1].split(',')); os._exit(0)
    if not a or a[0]!='bez':
        L=[n for n in models() if not a or any(n==q or n.startswith(q) for q in a[0].split(','))]; t=time.time(); pr=[subprocess.Popen([sys.executable,__file__,'dilnik',','.join(L[i::2])],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,env={**os.environ,'OMP_NUM_THREADS':'1','VLAKEN':'1'}) for i in range(2) if L[i::2]]; import threading
        def rd(q):
            for l in q.stdout:
                if not l.startswith(('00:','Info','Read','  ')) and l.strip(): print(l.rstrip(),flush=True)
        T=[threading.Thread(target=rd,args=(q,)) for q in pr]; [x.start() for x in T]; [x.join() for x in T]; print('pečení',round(time.time()-t),'s')
    if len(a)<2: assemble()
