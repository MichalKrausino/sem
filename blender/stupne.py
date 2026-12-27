# Four sets for every way of playing: a poor one, the one of the guild, the one of a master and the one out of a legend.
# The guild's armour is carved by hand in zbroj.py and cechy.py. Here it gets other metals, ornaments and shoulders for the rest.
import copy, json, os, colorsys
from ozdoby import *
import zbroj, cechy
from peceni_klic import key
HAND={**zbroj.MODELY,**cechy.MODELY}; MODELY={}; KOTVY=os.path.dirname(os.path.abspath(__file__))+'/mezi/kotvy'; os.makedirs(KOTVY,exist_ok=True)
SLOT=('hlava','trup','pest','pesl','noha')
X=lambda t: [rgb(int(h,16)) for h in t.split()]
# id: shoulders | colours of the guild (main, edge, soft, ...) | the same for the master | for the legend | which of them are main edge soft horn bright | ornaments A B C D | head of the master | head of the legend | stone that shines
T_='''
mars|plat|857a78 b2452c e0c9a8 c02a22 e9dcc0|4c454e d8442a ffcf70 f04a30 fff0d0|2c2530 ff7a2e ffe2a0 ff6a2a 4a3034|0 1 3 4 2|bodec bodec plamen sekera|A@koruna*.62|roh@boky2*1.3 C@vrch*1.1 A@koruna*.6|ff5a30
luna|plat|d8e0ee 35478c f6f9ff 7fb4ff|e8eeff 2434a0 ffe9b0 8fd0ff|1e2a5e bfe6ff ffffff 9fecff|0 1 1 2 2|mesic kamen krystal mesic|krystal@boky2*.8|krystal@koruna*.8 A@zada*1.7|8fd0ff
venuse|hladka|cf7440 3f9c86 f2bd8e|e88a4a 2fc4a0 ffe0b0|2a5a58 ffb070 d8fff4|0 1 1 2 2|civka kamen blesk_ civka|A@boky2*.7|A@boky2*.95 C@zada*1.3|4cf0bd
jupiter|plat|bac6da 4f5fa8 ffdf7a|f0f2f8 3c52c8 ffd24a|26306a ffe070 a8d4ff|0 2 1 2 2|blesk_ bodec blesk_ kridlo|pera@boky*.9|pera@boky*1.35 A@zada*1.2|8f9dff
merkur|hladka|dbe2ee 8d6fc4 fafcff|eef0fa 7a3fd0 ffe6ff|3a2a5c c08cff ffffff|0 1 1 2 2|kapky kamen kapky kridlo|kapky@boky2*.7|A@koruna*.7 C@vrch*.9|c08cff
saturn|plat|66718a aab8d2 d8c48a|3e4660 d8b860 f0e0b0|1c1e2e 8fb0ff e8f0ff|0 1 1 2 2|hodiny_ kamen kruh kruh|kamen@celo*.9|C@zada*1.7 kamen@celo|b8d4ff
slunce|plat|f0b13a d96a24 ffe9a0|ffd050 e8502a fff6d0|fff0c8 ffa02e ffffff|0 1 1 2 2|paprsky bodec plamen paprsky|bodec@koruna*.6|plamen@koruna*.7 paprsky@zada*1.5|ffd24a
vodnik|latka|2a7a48 5fb87a eee9dc 4fae5c b8c4c8 c83a34|1c6a6a 5fd0a0 f6f2e8 3fc8a0 ffd070 e04a5a|123a4a 4fe0c8 d8fff4 2fe6c0 bff8ff ff6a8a|0 4 0 2 4|poklicka listy duse vejir|listy@boky*.8|duse@vrch*1.2 poklicka@boky2*.7|2fe6c0
kost|kosti|e3d6b4 3b2c28 6b5a4c b8a67e|f6ecd0 5a1e2a 8a3a3a d8a84a|34303c 1c3a2a 2a4a38 8affa0|0 3 1 0 0|lebka bodec plamen zebra|bodec@koruna*.7|roh@boky2*1.2 plamen@vrch*1.1|dcff8a
vlk|kozes|6d5d54 4c4a52 4a3226 f0e6cc a8947e|c8c0bc 5a6070 6a2a24 ffffff e8e0dc|2a2228 3a2a34 8a1a1a ffd8c8 5a3a40|0 2 4 3 3|z_vlk celist mesic hreben|celist@celo*.9|hreben@vrch*.9 mesic@zada*1.5|ff3426
garda|epolety|c4ccd8 f0bc3c c22e2a 3a2b2a e6b84a f6f2ea d02c28|f4f6ff 2a46b8 f0f2fa 2a2440 ffd24a ffffff 2f5af0|2a2a3a c8202a 1c1c2a 141420 ffd24a ffe8d0 ff4a3a|0 4 2 5 4|hvezda_ kamen hlaven prapor|hriva_@vrch*1.0|hriva_@vrch*1.35 hvezda_@celo*.9|5c9cff
zrcadlo|strepy|7d8fc0 e6eefb ffffff|a8c0f0 ffe6ff ffffff|1a1e30 cfe0ff ffffff|0 1 0 1 2|strep strep kruh strep|strep@boky2*.7|strep@koruna*.7 kruh@zada*1.4|eef2ff
hlubina|supiny|2f2a58 7a5fc0 d8c8ea|4a1f6a c060d8 ffe0ff|120c24 e04cff ffc8ff|0 1 1 2 2|chapadlo oko oko chapadlo|oko@celo*.8|chapadlo@boky2*1.2 oko@celo|b04cff
cisar|plat|f4c24a b01e34 f2ece0 ffe7a0 3a78e0 e03048|ffd45e 6a1e9a ffffff fff0b8 3ad0e0 ff4a9a|fff4e0 c01850 ffffff ffd24a ff6ad0 8fe0ff|0 3 1 2 3|kamen kamen paprsky paprsky|paprsky@zada*1.1|paprsky@zada*1.6 kamen@koruna*.7|ff4f90
hvezda|kamen|4a4c56 34353e 9ade5a|5a5470 3a3454 b8ff6a|eef4ea a8bca8 8dff4a|0 2 1 2 2|krystal krystal kometa kometa|krystal@koruna*.75|kometa@koruna*.85 kometa@vrch*1.2|9dff4a
blanik|plat|c2ccd8 e2b64e 2c55a0 2f62c0 8b97a8 6a4226|f0c860 fff0c8 1f3fa8 3a6af0 d8a848 5a3420|f6f8ff ffd878 a01830 ffffff dfe8ff 4a2a1c|0 1 2 1 1|stit_ kamen paprsky prapor|pera@boky*.9|kruh@zada*1.5 pera@boky*1.3|ffd27a
zlodej|kuze|3a3f5e 2a2430 6a4fb0 7a5236 a8b2c8 e2b64e|23283a 1a1620 8a4fe0 4a3a5a d8dcf0 ffcf5a|120f1c 0c0a14 b080ff 2a2040 e8d8ff c08cff|0 5 1 4 4|cepel bodec plamen kridlo|pera@boky*.8|plamen@koruna*.75 pera@boky*1.1|9d7bff
umrlec|kuze|4a5240 2c3026 5a5f58 4a3a2c 3c3228 54463a b8a478 5a4632 7f8a86|2f4a3a 1e2a24 6a7068 5a4a3a 4a3a2e 6a543a e8d8a0 6a5236 c8b070|1a221e 101412 3a4a40 2a2a26 24241e 3a3a2e b6ff6a 3a3a2a 9ac88a|1 8 0 6 8|lebka bodec duse zebra|lebka@celo*.62|koruna_@vrch*1.15 duse@boky2|b6ff6a
puskar|plat|4a3020 a83a2c 7d8390 5a5e68 7a4a2a 7a4a28 c98f3c|3a2622 c82a2a a8b0c0 8a5a2e 9a5a30 8a4a28 ffc04a|1c1a22 3a1418 4a4e5c 2a2c38 2a2026 4a2a20 ff9a3c|3 6 1 6 6|hlaven kamen plamen hlaven|kamen@celo*.8|hlaven@boky2*.75 plamen@vrch|ffa040
doktor|kuze|34382c 23261f cdb98c b08a48 434836|22301f 161a14 f0e0b0 e0a848 3a4a2e|14160f 0c0e0a e8ffd8 a8ff3c 2a3420|0 3 1 2 3|banka kamen duse kridlo|pera@boky*.8|pera@boky*1.2 duse@vrch*1.2|a8ff3c
kabala|latka|2b3a86 8d95a3 1c2558 dfe6f4 34427c e8e2cc 3a4ba0|1e2a78 a8b0c8 141c50 ffd870 2a3a90 fff4d8 4a60d0|f0f0fa c8d0e8 3a4a9a 8fc8ff e8ecff ffffff b0c8ff|4 3 0 5 3|deska kamen kruh deska|deska@boky2*.8|kruh@zada*1.7 deska@boky2|9fc4ff
krysar|latka|c03a34 e6b640 5a3a26 8d95a3 8a7a74 b07a42 f4f0e4|8a1f4a ffcf4a 4a2a2a a8a8b8 a89a94 d09a52 ffffff|2e2238 c8a0ff 1e1824 5a5468 cfc4d0 e0c8ff ffe0a0|4 1 0 6 6|z_krysa kamen duse vejir|z_krysa@boky2*.75|koruna_@vrch*.95 z_krysa@boky2*.95|ffc861
strelmistr|kuze|5f6a4a c09a48 54402c 6a5236 3a342c c8402c 71805a|4a3a2a ffb84a 3a2a20 8a5a30 2a2420 f04a2a 6a5638|1e1a1c ff8a2a 141214 3a2a24 100e10 ff5a20 3a3030|1 1 2 1 1|doutnak kamen plamen doutnak|doutnak@boky2*.7|doutnak@boky2*.95 plamen@vrch|ff7a2a
kat|plat|5a1a1e 6a5a5a 2a2022 5a606c 9aa2ae 1c1618|7a1220 7a6a6c 1c1618 3c404c d8dce8 120e10|1a1014 3a2c30 0e0a0c 2a1a20 ff5a64 0a0808|3 4 0 4 4|sekera bodec plamen sekera|bodec@koruna*.62|bodec@koruna*.8 plamen@vrch*1.2|ff3b48
upir|latka|1d1820 a01828 d6cfd4 181418 1a1418 2a222e b01828|1a1424 c01030 efe6ee 120e16 f0ecf4 2a1e38 ffd070|2a0a12 ff2a44 ffffff 0e060a ff6a7a 40101c ffd8dc|0 6 1 2 6|netopyr kamen duse netopyr|kamen@celo*.8|netopyr@boky2*.75 koruna_@vrch*.9|ff2a44
dudak|latka|f2e8d4 8d95a3 8a2a2a 3a2c28 6a4630 2a2022 7a5236 9a6434 4a3026|fff6e0 a8a8b0 1f6a3a 2a2420 8a5a30 1c1a1c 9a6a3e ffc85a 5a3a2a|3a1f5a b0a0d0 ffb84a 1c1430 5a3a7a 100c1c 7a4fb0 ffcf6a 2a1c40|7 7 2 0 7|zvonek kamen kruh pistal|zvonek@boky*.75|zvonek@boky kruh@zada*1.4|ffb84a
bila|latka|e9eef6 c4d2e6 bfe6ff d4e2f0 d8dee8|f6f8ff a8c0e8 8fdcff e4eef8 ffe9b8|a8dcff 4a7ac8 d8f8ff ecfaff 7fe8ff|1 4 0 3 4|krystal kamen duse vejir|krystal@koruna*.55|krystal@koruna*.8 kruh@zada*1.4|bfe4ff
semik|plat|d8c8ac 7a2430 aab2c0 e2b64e 5a4030 4a4038 7c5434 9a2430|f6f0e4 1f3a8a d8e0f0 ffd24a 4a3428 d8b060 f0d8a0 2f5ae0|2a2430 ff8a2e 3a3440 ffb84a 1c1820 ffd27a ff9a3a ff6a1e|2 3 6 3 3|z_kun podkova plamen kridlo|podkova@celo*.62|plamen@vrch*1.3 plamen@zada*1.2|ffe08a
hejkal|drevo|6a5238 4a3826 5f8a34 b8a078 b8482c|7a5a34 5a3a20 e08a2a e8c890 d03a20|2a2a22 1a1c16 5fe07a d8ffd0 8affc0|1 2 2 3 3|paroh listy houby paroh|houby@boky*.8|houby@boky*1.0 listy@koruna*.8|a6ff5a
pytlak|kozes|4f6432 8a6a44 5a4028 8a5c30 9aa4b0 f0e6cc|2f5a2e b08a58 6a3a20 a86a34 ffd070 fff4dc|1a2418 3a3a34 1c1c16 3a4a30 b8ff8a eaffd8|1 4 1 5 4|jelen bodec duse sipy|paroh@boky2*.8|jelen@vrch*.9 paroh@boky2*.9|ffd45a
meluzina|latka|c8eef0 a8e4e6 6fa8bc b8dce4 e4f2f6|e8f8ff c8f0ff 5f8af0 d8ecf8 ffffff|1f2f5a 7fe0ff 2a4a8a a8c8ff cfffff|2 4 0 3 4|vir_ kamen vir_ kridlo|kamen@celo*.8|vir_@vrch*1.4 blesk_@boky2|b8fff0
mnich|latka|8f7048 a9afba e2d4b4 e8dcb8 a07e52 6a4a30|e08a2a c8c4c0 ffe0a0 ffd24a f0a040 8a3a20|f6f0e0 ffe6a0 ffcf5a ffd24a fff8e8 c8a050|5 3 0 2 3|koralky kamen kruh paprsky|kruh@zada*1.0|paprsky@zada*1.5 kruh@zada*1.1|fff0b0
husita|prkna|e6dcc4 8f98a4 9aa4b0 5a3a26 7d8390 7a5430 e2b64e|b8242a c8d0dc b0b8c8 4a2a1c 98a0b0 6a4024 ffd24a|2a262e 5a5660 6a6670 241a18 5a5660 2e221e ffb02e|1 6 0 6 6|paveza bodec kalich prapor|bodec@koruna*.55|kalich@vrch*1.0 bodec@koruna*.7|ffc05a
loutkar|latka|c89058 c8443c 5a3474 7a4e2c f6efe0 e2b64e|e0b070 5a2a9a c83a5a 8a5a34 ffffff ffd24a|2a2230 8a1f4a 1c1428 3a2a3a ffe0f0 ff8ac0|0 5 1 4 5|vahadlo kamen duse vahadlo|kamen@celo*.8|kruh@zada*1.4 kamen@celo|ffd8a0
bruncvik|plat|a8b2c0 c8d0dc f0be4a d08a2a 5a2e22 a8262e|d8b04a ffdc7a fff2d8 e0982e 6a2a2a c01a3a|e8ecff ffffff ffcf5a fff0c0 3a2a4a 3a4ac8|1 2 5 2 2|z_lev kamen paprsky mec_|kamen@celo*.8|paprsky@zada*1.5 kamen@celo|fff2c0
alchymista|kuze|2f6a62 6a4628 8d95a3 cf8a44 3e2a1c 58e8c0 3f8078|1f4a8a 5a3420 a0a8b8 ffc04a 2e1e18 6affd0 3a6ac0|7a1228 2a1a1e c8b8b0 ffd24a 1c1014 ff5a3c b02a3c|3 3 1 2 3|banka ozub plamen banka|banka@boky2*.6|plamen@koruna*.65 ozub@zada*1.4|6affd0
jezibaba|latka|4a2f5e 7a4f96 8fae6a e0c890 2e2430 c8b080 b0a8a0 c07a3a b0483a|2f2a4a b05ad0 a0c070 ffe0a0 1e1a28 e8c880 e0d8d0 ff9a3a e04a3a|1a1420 6a2a8a b8e090 e8dcc0 100c16 d8ccb0 f4f0ff d77bff 8a2a6a|1 7 0 3 3|houby pernik duse vejir|houby@boky*.8|lebka@celo*.7 duse@vrch*1.3|d77bff
hodinar|plat|7a4a2c 24406e e8b850 b0763a f4e8c8|5a2a24 1f2f7a ffd24a e09a4a fff6dc|14162e 2a3a9a ffe08a 8fd8ff eaf6ff|1 2 0 4 2|ozub kamen kruh ozub|ozub@boky*.75|kruh@zada*1.7 ozub@boky|8fd8ff
drak|supiny|3f9a52 b8482c d8a63c f0e6cc 2a6a3c|1f7a5a e0402a ffd24a fff4dc 145a44|221c20 ff5a1e ff8a2e ffe0c0 3a1c18|0 2 1 3 3|z_drak hreben plamen netopyr|bodec@koruna*.62|roh@boky2*1.2 plamen@vrch|ff7a1e
cert|kozes|3a2622 a8341e 3a302c 6a6e78|2a1a1c c8201a 2a2426 ffb04a|140c10 7a0f14 5a4a4a ffd08a|1 3 0 2 3|roh bodec plamen netopyr|bodec@koruna*.6|plamen@koruna*.8 roh@boky*1.2|ff4a1a
'''
class Kin: pass
K={}
for l in T_.strip().split('\n'):
    q=l.split('|'); k=Kin(); k.id=q[0]; k.sh=q[1]; k.src=q[2].split(); k.c={2:X(q[2]),3:X(q[3]),4:X(q[4])}; k.i=[int(v) for v in q[5].split()]; k.o=dict(zip('ABCD',q[6].split())); k.h={3:q[7],4:q[8]}; k.q=int(q[9],16); K[k.id]=k; assert len(k.c[2])==len(k.c[3])==len(k.c[4]),k.id; assert max(k.i)<len(k.src),k.id; [O[v] for v in k.o.values()]
hx=lambda c: int(round(c[0]*255))<<16|int(round(c[1]*255))<<8|int(round(c[2]*255))
POOR=rgb(0x6e5b47); IRON=rgb(0x6d645f)
def poor(p):
    """Rust, undyed cloth, no gold."""
    h,s,v=colorsys.rgb_to_hsv(*p.col); g=float(p.col@[.35,.5,.15])
    if p.kind==METAL: p.col=(IRON*(.55+.75*g)*.8+p.col*.2 if s<.3 else (rgb(0x8a6a4a)*(.5+.7*g))*.7+p.col*.3)*.95; p.var=max(p.var,.16); p.wear=1.6
    elif p.kind in (CLOTH,LEATHER,HAIR,FUR,LEAF,SKIN): p.col=(p.col*.52+np.array([g]*3)*.2+POOR*.28)*.92; p.var=max(p.var,.12)
    elif p.kind in (GEM,CRYSTAL,ICE): p.kind=STONE; p.col=p.col*.35+rgb(0x77747a)*.5
    elif p.kind==SCALE: p.col=p.col*.6+POOR*.3
def paint_(s,k,t):
    """The guild's colours change into those of this set."""
    S=k.c[2]; N=k.c[t] if t>2 else None; seen=set(); P4=k.c[4][k.i[0]]
    for p in s.P+(s.lite or []):
        if id(p) in seen: continue
        seen.add(id(p))
        if p.kind==GLOW: continue
        if t==1: poor(p); continue
        d=[float(abs(p.col-c).sum()) for c in S]; j=int(np.argmin(d))
        if d[j]<.03: p.col=N[j].copy(); p.glow=.13 if t==4 and j==k.i[1] and p.kind in (METAL,CLOTH) else p.glow
        elif hx(p.col)!=0x131219: h,q,v=colorsys.rgb_to_hsv(*p.col); p.col=np.array(colorsys.hsv_to_rgb(h,min(1,q*1.1),min(1,v*1.08))) if t==3 else p.col*.5+P4*.4
        if t==3: p.wear*=.5
def pal(k,t):
    c=k.c[t if t>2 else 2]; a,b,d,n,w=[hx(c[i]) for i in k.i]; so={'latka':CLOTH,'kuze':LEATHER,'kozes':FUR,'supiny':SCALE,'kosti':BONE,'drevo':WOOD,'prkna':WOOD}
    # what the colours are made of is told by the armour itself
    return Pal((METAL if k.sh in ('plat','hladka','epolety','strepy','prkna') or k.id in ('strelmistr','alchymista') else so.get(k.sh,STONE),a),(METAL,b),(CLOTH if k.sh in ('plat','latka','epolety','hladka','kosti','prkna','strepy') else so.get(k.sh,STONE),d),n=(BONE,n),q=(GEM,k.q),w=(METAL,w))
# ── where on the body ──
def body(s):
    """Points of the skin, remembered by what the thing is made of."""
    h=key(s); f='%s/%s.npy'%(KOTVY,h)
    if os.path.exists(f):
        try: return np.load(f)
        except Exception: pass
    N,t=s.N,s.tris; s.N=58; s.tris=0; p=s.build()[0][0]; s.N,s.tris=N,t; p=p[::max(1,len(p)//2600)].astype(np.float32); g=f+'.%d.npy'%os.getpid(); np.save(g,p); os.replace(g,f); return p
def surf(V,c,d,w=.93,q0=72):
    """Where the skin is in that direction; thin things that stick out of it do not count."""
    d=unit(d); q=V-np.asarray(c,float); l=np.linalg.norm(q,axis=1); m=(q@d)/np.maximum(l,1e-6)>w
    return np.asarray(c,float)+d*(float(np.percentile(l[m],q0)) if m.any() else .2)
OUT={'bodec','krystal','kamen','hlaven','doutnak','houby','roh','beran','paroh','chapadlo','oko','civka','hreben','kometa','cepel','sekera','sipy','hriva_','kozich_','listy','netopyr'}
def put(s,V,slot,name,place,k,P):
    f=O[name]; o=name in OUT; sd=(1,-1)
    if slot=='hlava':
        c=(0,.2,0)
        if place=='boky': L=[(surf(V,c,(e,.32,-.12)),(e,.75,-.15) if o else (e*.55,1,-.25),(0,0,1),e) for e in sd]
        elif place=='boky2': L=[(surf(V,c,(e*.72,.75,-.05)),(e*.62,1,-.1) if o else (e*.3,1,-.15),(0,0,1),e) for e in sd]
        elif place=='vrch': L=[(surf(V,c,(0,1,-.05),.97,88),(0,1,-.12),(0,0,1),1)]
        elif place=='celo': L=[(surf(V,c,(0,.5,1)),(0,.55,1) if o else (0,1,.05),(0,1,.2) if o else (0,.1,1),1)]
        elif place=='zada': L=[(np.array([0,.2,-.2])+(surf(V,c,(0,.25,-1))-np.array([0,.2,-.2]))*.55,(0,1,-.3),(0,.3,1),1)]
        elif place=='koruna': L=[(surf(V,c,(.66*sin(a),.8,.66*cos(a)-.04),.96),(.42*sin(a),1,.42*cos(a)),(sin(a),0,cos(a)),1 if sin(a)>=0 else -1) for a in np.linspace(0,2*pi,6,endpoint=False)+.52]
    elif slot=='trup':
        c=(0,.08,0)
        if place=='klice': L=[(surf(V,c,(e*.62,.5,.75)),(e*.5,.45,.9) if o else (e*.1,1,.2),(0,1,0) if o else (0,.1,1),e) for e in sd]
        elif place=='hrdlo': L=[(surf(V,c,(0,.84,.62)),(0,.5,1) if o else (0,1,.22),(0,1,0) if o else (0,.1,1),1)]
        elif place=='limec': L=[(surf(V,c,(e*.4,.95,-.45)),(e*.5,1,-.45),(0,0,1),e) for e in sd]
        elif place=='zada': L=[(np.array([e*.13,.16,-.2]),(e*.35,1,-.75) if name in ('kridlo','netopyr') else (e*.6,.9,-.75),(0,.6,1),e) for e in sd]
        elif place=='zada1': L=[(np.array([0,.12,-.24]),(0,1,-.55),(0,.45,1),1)]
        elif place=='pas': L=[(surf(V,(0,0,0),(0,-.7,1)),(0,.1,1) if o else (0,1,.1),(0,1,0) if o else (0,0,1),1)]
    elif slot in ('pest','pesl'):
        c=(0,-.1,0)
        if place=='hrbet': L=[(surf(V,c,(0,.05,1)) if slot=='pest' else np.array([0,.02,.17]),(0,.35,1) if o else (0,1,.45),(0,1,0) if o else (0,.1,1),1)]
        elif place=='manzeta': L=[(np.array([.165*sin(a),.07,.165*cos(a)]),(.9*sin(a),.75,.9*cos(a)),(sin(a),0,cos(a)),1) for a in (-1.25,0,1.25,pi)]
        elif place=='strana': L=[(np.array([.17,.04,0]),(1,.55,0) if o else (.35,1,0),(1,0,0),1)]
    elif slot=='noha':
        c=(0,.1,0)
        if place=='pata': L=[(surf(V,c,(0,.55,-1)),(0,.8,-.9),(0,0,1),1)]
        elif place=='kotnik': L=[(surf(V,c,(e,.7,-.35)),(e*.75,.9,-.55),(0,0,1),e) for e in sd]
        elif place=='spicka': L=[(surf(V,c,(0,.7,1)),(0,1,.55),(0,0,1),1)]
    else:
        c=(.08,.05,0)
        if place=='vrch': L=[(surf(V,c,(.3,1,0)),(.42,1,0) if o else (.22,1,-.05),(0,0,1),1)]
        elif place=='vrch3': L=[(surf(V,c,(.34,.9,z)),(.45,1,z*.7),(0,0,1),1) for z in (-.75,0,.75)]
        elif place=='vrch2': L=[(surf(V,c,(.1,1,z)),(.25,1,z*.8),(0,0,1),1) for z in (-.6,.6)]
        elif place=='vne': L=[(surf(V,c,(1,.32,0)),(1,.45,0) if o else (.25,1,0),(0,0,1) if o else (1,.1,.25),1)]
        elif place=='vpred': L=[(surf(V,c,(.35,.45,e)),(.35,.5,e) if o else (.1,1,e*.15),(0,1,0) if o else (0,0,e),1) for e in sd]
    for p,d,g,e in L: p=np.asarray(p,float); at(s,p-unit(np.asarray(p)-np.asarray(c))*.012,d,g,e); f(s,P,k)
    s.frame()
def spec(s,V,slot,t,k,P):
    for w in t.split():
        n,r=w.split('@'); r,z=(r.split('*')+['1'])[:2]; put(s,V,slot,k.o.get(n,n),r,float(z),P)
# ── shoulders ──
def rim(s,m,y,rx,rz,x=.1,t=.02): M(s,m,.004); s.tor((x,y,0),rx,t).scale(1,1,rz/rx)
def shell(s,k,P,t):
    R=(.86,1.,1.12,1.24)[t-1]; a,b,c=P.a,P.b,P.c; rx,ry,rz=.25*R,.2*R,.275*R; dome=lambda m,x,y,q,cut,g=.012,z=1.: (M(s,m,g),s.ell((x,y,0),rx*q,ry*q*z,rz*q).cut((0,-1,0),cut)); sh=k.sh
    if sh in ('plat','epolety','prkna'):
        for i in reversed(range(min(3,t))): q=1-.09*i; y=.09-.085*i; dome(a,.1+.022*i,y,q,.02+.0*i); rim(s,b,y-.022,rx*q*1.0,rz*q*1.0,.1+.022*i,.018)
        M(s,b,.004); s.tub([(-.12*R,.16*R,0,.018),(.1,.09+ry*1.0,0,.024),(.1+rx*.85,.13*R,0,.018)]); [s.sph((.1+rx*.98*sin(a1),.095,rz*.98*cos(a1)),.018) for a1 in (.35,1.1,2.05,2.8)]
        if sh=='epolety': M(s,(ROPE,b[1]),.002,.8); [s.cap((.1+rx*1.0*sin(a1),.06,rz*1.0*cos(a1)),(.1+rx*1.12*sin(a1),-.09*R,rz*1.1*cos(a1)),.017,.013) for a1 in np.linspace(.15,2.99,11)]
        if sh=='prkna': M(s,(WOOD,0x7a5430 if t<4 else 0x3a2a22),.003); [s.prs((.1+rx*(.55+.1*j),.1+ry*.72,(j-1.5)*.14*R),[(-.15*R,-.06*R),(.15*R,-.06*R),(.15*R,.06*R),(-.15*R,.06*R)],.018,.006).rot(-90,0,0).rot(0,-24,0) for j in range(4)]
    elif sh=='hladka': dome(a,.1,.08,1.,.05,.04); rim(s,b,.03,rx,rz); (t>1 and (dome(a,.13,.0,.88,.03,.03),rim(s,b,-.03,rx*.88,rz*.88,.13,.015)))
    elif sh=='kuze':
        dome(c,.1,.08,1.,.09,.014,.92); M(s,b if t>1 else (ROPE,0xb89c6a),.004); s.tor((.1,-.008,0),rx*.99,.015).scale(1,1,rz/rx); M(s,(LEATHER,0x3a2c22),.004); [s.tub([(-.1*R,.17*R,z,.016),(.1,.085+ry*.93,z*1.05,.018),(.1+rx*.86,.09*R,z,.016)]) for z in (-.1*R,.1*R)]
        if t>1: dome(a if a[0]!=LEATHER else c,.13,.13,.78,.0,.012,.95); rim(s,b,.128,rx*.78,rz*.78,.13,.014)
    elif sh=='latka':
        M(s,(CLOTH,c[1]),.02,.8); s.ell((.1,.05,0),rx,ry*1.05,rz).cut((0,-1,0),.1).folds(9,.012); M(s,b if t>1 else (ROPE,0xb89c6a),.004); s.tor((.1,-.045,0),rx*.95,.017).scale(1,1,rz/rx)
        if t>1: M(s,(CLOTH,a[1]) if a[0]==CLOTH else a,.014,.7); s.ell((.11,.11,0),rx*.76,ry*.82,rz*.78).cut((0,-1,0),.0); rim(s,b,.108,rx*.76,rz*.78,.11,.013)
        if t>2: M(s,b,.003); [s.lat((.1+rx*.97*sin(a1),-.1,rz*.97*cos(a1)),[(.006,.05),(.012,.04),(.02,.0),(.012,-.03),(.002,-.06)]) for a1 in np.linspace(.2,2.94,7)]
    elif sh=='kozes':
        M(s,(FUR,c[1] if c[0]==FUR else a[1]),.03,1.); [s.ell((.1+rx*.62*x,.07+ry*.5*y,rz*.62*z),rx*.52,ry*.56,rz*.44) for x,y,z in ((-.3,.5,.4),(-.3,.5,-.4),(.45,.35,.55),(.45,.35,-.55),(.9,-.15,.0),(.1,.75,0),(.75,-.2,.75),(.75,-.2,-.75))]; M(s,(LEATHER,0x4a3226),.006); s.tub([(-.12*R,.19*R,.0,.022),(.1,.09+ry*.95,0,.024),(.12+rx*1.0,.03,0,.02)]); M(s,b,.004); s.sph((.1,.105+ry*.98,0),.03)
    elif sh=='supiny':
        dome(a,.1,.07,1.,.08,.012)
        for i in range(2 if t<3 else 3):
            for j in range(5-i): u=(j-(4-i)/2)*.52; M(s,a if (i+j)%2 else P.c if P.c[0]==SCALE else a,.004,.8); q=1.04-.05*i; s.prs((.1+rx*q*cos(u)*(.92-.3*i),.03+.1*i*R,rz*q*sin(u)*(.95-.16*i)),spline([(-.075*R,.05*R),(.075*R,.05*R),(.06*R,-.05*R),(0,-.11*R),(-.06*R,-.05*R)],3),.02,.01).rot(0,90-math.degrees(u),0).rot(-22-18*i,0,0)
        rim(s,b,-.02,rx*.95,rz*.95,.1,.015)
    elif sh=='kosti':
        dome(P.n,.1,.07,.94,.06,.014); [ (M(s,P.n,.004,.8),s.tub([(-.06*R,.2*R,z*R,.02),(.1,.1+ry*.98,z*1.2*R,.026),(.1+rx*1.02,.04,z*1.35*R,.022),(.1+rx*1.05,-.1*R,z*1.2*R,.008)])) for z in (-.16,0,.16)]; rim(s,b,.0,rx*.94,rz*.94,.1,.015)
    elif sh=='drevo':
        M(s,(WOOD,a[1]),.012,1.2); s.rok((.1,.05,0),1.,12,.08,.37).scale(rx,ry*1.05,rz); [s.tub([(-.12*R,.12*R,z*R,.03),(.1,.09+ry*.9,z*1.1*R,.04),(.12+rx,.0,z*1.25*R,.03),(.14+rx*1.06,-.12*R,z*R,.006)]) for z in (-.17,.02,.19)]; M(s,(LEAF,b[1]),.006,.9); [s.ell((.1+rx*.5*x,.1+ry*.8,rz*.5*z),.07*R,.035*R,.075*R) for x,z in ((-.4,.5),(.4,-.6),(.2,.2))]
    elif sh=='kamen': M(s,(STONE,a[1]),.008,1.); s.rok((.1,.06,0),1.,14,.05,.53).scale(rx*1.02,ry*1.1,rz*1.02); s.rok((.24,.02,.1),1.,11,.05,.2).scale(rx*.5,ry*.6,rz*.45); M(s,P.q,.0,.4); [s.cry((.1+rx*.8*x,.05+ry*.6*y,rz*.7*z),.03*R,.11*R,.04*R,5).turn(along((x,y+.4,z))) for x,y,z in ((.9,.3,.5),(.8,.5,-.6),(-.4,.9,.7))]
    elif sh=='strepy': dome(a,.1,.07,.96,.06,.006); [ (M(s,P.w if j%2 else a,.0,.2),s.prs((.1+rx*.5*cos(u),.06+ry*.62,rz*.72*sin(u)),[(-.08*R,-.06*R),(.05*R,-.08*R),(.09*R,.03*R),(.0,.12*R),(-.09*R,.05*R)],.016,.004).rot(-62,90-math.degrees(u),0)) for j,u in enumerate(np.linspace(-1.5,1.5,6))]; rim(s,b,.0,rx*.96,rz*.96,.1,.013)
PAD={1:'',2:'A@vrch*.78',3:'A@vrch*1.1 B@vpred*.7',4:'A@vrch*1.45 C@vrch2*.8 B@vne*1.0'}
PADX={('mars',2):'A@vrch3*.7',('mars',3):'A@vrch3*1.0',('mars',4):'A@vrch3*1.3 C@vne*1.0',('kabala',4):'A@vrch3*1.0 C@vrch*1.1',('kabala',3):'A@vrch3*.8',('hvezda',4):'A@vrch3*1.0 C@vrch*1.3',('drak',4):'A@vpred*.0 A@vrch*1.6 C@vrch2*.8 B@vne',('venuse',4):'A@vrch*1.35 A@vrch2*.8',('kat',3):'A@vrch*1.1 B@vne*.8',('zlodej',2):'A@vrch*.62',('puskar',2):'A@vrch*.9',('puskar',3):'A@vrch2*.95',('puskar',4):'A@vrch2*1.15 C@vne',('cisar',2):'koruna_@vrch*.72',('cisar',3):'koruna_@vrch*1.0 A@vne*.8',('cisar',4):'C@vrch*1.0 koruna_@vrch*1.1',('mnich',2):'A@vpred*.7',('mnich',3):'A@vpred*.9 C@vrch*.8',('mnich',4):'A@vpred*1.0 C@vrch*1.2',('saturn',3):'A@vrch*1.0 B@vne*1.1',('slunce',2):'A@vrch*.7',('strelmistr',3):'A@vrch2*.85',('strelmistr',4):'A@vrch2*1.1 C@vrch*1.1'}
def rameno(k,t):
    def g():
        s=Soch('rameno_%s%s'%(k.id,'' if t==2 else t),190,int((900,1150,1450,1750)[t-1])); s.px=(130,146,150,156)[t-1]; s.skup='zbroj'; P=pal(k,t); shell(s,k,P,t)
        if t==1:
            for p in s.P: poor(p)
            V=body(s); at(s,surf(V,(.08,.05,0),(.35,1,.5)),(.3,1,.5)); O['zaplata'](s,P,1.1); s.frame()
        else: V=body(s); w=PADX.get((k.id,t),PAD[t]); spec(s,V,'rameno',' '.join(q for q in w.split() if not q.endswith('*.0')),k,P)
        return s
    return g
BODY={3:'B@hrdlo*.75',4:'D@zada*1.05 B@hrdlo*.85'}; BODYX={('drak',3):'B@hrdlo*.6',('hodinar',4):'D@zada1*1.9 B@hrdlo*0.86',('saturn',4):'D@zada1*2.0 B@hrdlo*0.86',('luna',4):'D@zada1*2.0 B@hrdlo*0.86',('slunce',4):'D@zada1*1.7',('mnich',4):'D@zada1*1.8',('cisar',4):'D@zada1*1.5 B@hrdlo*0.92',('dudak',4):'D@zada1*1.35 B@hrdlo*0.80',('kost',4):'D@zada1*1.5 lebka@hrdlo*0.69',('umrlec',4):'D@zada1*1.4 B@hrdlo*0.69',('loutkar',4):'D@zada1*1.6 B@hrdlo*0.80',('kabala',4):'D@zada*1.2 kruh@zada1*1.5',('hvezda',4):'D@zada*1.4 B@hrdlo*0.69',('pytlak',4):'D@zada*1.1 B@hrdlo*0.69',('puskar',4):'D@zada*1.35 B@hrdlo*0.80',('strelmistr',4):'D@zada*1.2 B@hrdlo*0.80',('zrcadlo',4):'D@zada*1.4',('zrcadlo',3):'B@hrdlo*0.46',('hlubina',4):'D@zada*1.5 oko@hrdlo*0.69',('vlk',4):'D@zada1*1.7',('vlk',3):'B@hrdlo*0.69',('venuse',4):'D@zada*1.3 B@hrdlo*0.80',('alchymista',4):'D@zada*1.2 B@hrdlo*0.57',('alchymista',3):'B@hrdlo*0.48',('vodnik',3):'listy@hrdlo*0.80',('vodnik',4):'D@zada*1.5 listy@hrdlo*0.92',('semik',3):'kamen@hrdlo*0.80',('semik',4):'D@zada*1.05 kamen@hrdlo*0.92',('jezibaba',3):'B@hrdlo*0.63',('hejkal',4):'D@zada*1.7 B@hrdlo*0.92'}
FIST={3:'B@manzeta*.6',4:'B@manzeta*.75 C@hrbet*.7'}; FISTX={('pernik',3):'kamen@manzeta*.6'}
FOOT={3:'B@pata*.6',4:'C@pata*.8 B@kotnik*.6'}; BIGB={'ozub','pernik','podkova','listy','oko','celist','hreben','strep'} # too wide for a small place
def kus(n,slot,k,t):
    def g():
        s=HAND[n](); s.name='%s%d'%(n,t); s.frame(); s.both(False); s.mode=0; V=body(HAND[n]()) if t>2 else None; paint_(s,k,t); P=pal(k,t); s.tris=int(s.tris*{1:.86,3:1.16,4:1.36}[t])
        if t==1:
            if slot in ('pest','pesl') and k.id not in ('puskar','dudak'): at(s,(0,-.0,0),(0,1,0)); O['provaz'](s,P,1.02)
            if slot=='noha': at(s,(0,.17,-.035),(0,1,0)); O['provaz'](s,P,.86)
            if slot=='trup': W=body(HAND[n]()); [ (at(s,surf(W,(0,.0,0),d),d,(0,1,0)),O['zaplata'](s,P,z)) for d,z in (((.75,-.35,.75),.8),((-.7,.35,.8),.7))]
            s.frame()
        else:
            w={'hlava':k.h[t],'trup':BODYX.get((k.id,t),BODY[t]),'pest':FIST[t],'pesl':FIST[t].split()[0],'noha':FOOT[t]}[slot]
            if slot in ('pest','pesl','noha') and k.o['B'] in BIGB: w=w.replace('B@','kamen@' if k.o['B'] not in ('strep','celist') else 'bodec@')
            spec(s,V,slot,w,k,P)
        return s
    return g
for k in K.values():
    MODELY['rameno_'+k.id]=rameno(k,2)
    for t in (1,3,4):
        MODELY['rameno_%s%d'%(k.id,t)]=rameno(k,t)
        for sl in SLOT:
            n='%s_%s'%(sl,k.id)
            if n in HAND: MODELY['%s%d'%(n,t)]=kus(n,sl,k,t)
def cele(out,ids,view='front'):
    """The whole dress side by side: python nahled.py out.png stupne:cele mars,luna"""
    import nahled; from zaklad import reset,world,dense,paint,bpy,Matrix,render; reset(); world((.07,.065,.085)); L=ids.split(','); W=[(i,t) for i in L for t in (1,2,3,4)]; cols=8; rows=(len(W)+cols-1)//cols
    A=rot(38 if view=='game' else 12,-24 if view!='back' else 156,0); cell=2.3
    for j,(i,t) in enumerate(W):
        sf='' if t==2 else str(t); o0=np.array([(j%cols-(cols-1)/2)*cell,((rows-1)/2-j//cols)*cell-.15,0.])
        for n,p,m in (('hlava',(0,.5,.05),1),('trup',(0,0,0),1),('pest',(.66,-.5,.14),1),('pest',(-.66,-.5,.14),-1),('rameno',(.5,.3,0),1),('rameno',(-.5,.3,0),-1),('noha',(.24,-1.05,.05),1),('noha',(-.24,-1.05,.05),-1)):
            if n=='pest' and m<0 and 'pesl_'+i in HAND: n='pesl'
            f=(MODELY.get('%s_%s%s'%(n,i,sf)) or HAND.get('%s_%s'%(n,i)));
            if not f: continue
            s=f(); s.N=min(s.N,92); s.tris=0; b=s.build(); o=dense(s,b); a4=np.eye(4); a4[:3,:3]=A@np.diag([m,1,1])*.9; a4[:3,3]=o0+A@np.array(p)*.9; o.matrix_world=Matrix([list(r) for r in a4]); paint(o,s)
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); cam.type='ORTHO'; cam.ortho_scale=max(cols,rows)*cell; co.location=(0,0,20); sc=bpy.context.scene; sc.camera=co; q=1800; sc.render.resolution_x=q; sc.render.resolution_y=int(q*rows/cols); render(out,6)
# ── frames of the heart, only for pictures: tied with a rope, set by a master, winged ──
def srdce_(t):
    def g():
        s=Soch('srdce_ram%d'%t,190,900); s.px=200; s.skup='obraz'; A=(METAL,0xe0b050); B=(METAL,0xffe2a0); s.B=np.array([1.,0,0]); s.side=1
        if t==1: M(s,(METAL,0x8d857c),.004); s.tor((0,0,0),.43,.034); s.tor((0,0,0),.43,.026).rot(90,0,0); M(s,(ROPE,0xe8dcc0),.004,1.); [s.tor((0,0,0),.436+.012*i,.024).rot(90,86+7*i,0) for i in range(3)]; s.tub([(.0,-.43,.03,.03),(.05,-.56,.05,.026),(.02,-.68,.04,.01)]); [s.tor((0,y,0),.09,.026) for y in (.41,.45)]
        else:
            M(s,A,.004); [s.tor((0,0,0),.43,.034).rot(90,a,0) for a in (0,90)]; s.tor((0,0,0),.43,.04); M(s,B,.004); P=Pal(A,B,(CLOTH,0xffffff),w=B,q=(GEM,0xffffff)); [s.sph((.43*sin(a),0,.43*cos(a)),.062) for a in (0,pi/2,pi,-pi/2)]
            for a in (pi/4,3*pi/4,-pi/4,-3*pi/4): at(s,(.43*sin(a),.0,.43*cos(a)),(sin(a),.25,cos(a))); O['bodec'](s,P,.62 if t==3 else .8)
            at(s,(0,.42,0),(0,1,0)); O['koruna_'](s,P,1.0 if t==3 else 1.2); at(s,(0,-.44,0),(0,-1,0)); O['bodec'](s,P,.7)
            if t==4: at(s,(0,-.16,-.2),(0,1,-.1)); O['kruh'](s,P,2.1); [ (at(s,(e*.4,.06,-.08),(e*.75,1,-.2),(0,.1,1),e),O['pera'](s,P,1.5)) for e in (1,-1)]
        s.frame(); return s
    return g
for t in (1,3,4): MODELY['srdce_ram%d'%t]=srdce_(t)
