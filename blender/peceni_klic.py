# Print of a sculpture: the same shapes and colours give the same key, so nothing is baked twice.
import hashlib, os, numpy as np
VER=open(os.path.dirname(os.path.abspath(__file__))+'/verze.txt').read().strip()
def key(s):
    h=hashlib.sha1(VER.encode()); h.update(repr((s.name,s.N,s.tris,s.fine,s.nw,s.edge,s.dens,s.shade,s.lo,s.hi,s.ground,s.px,s.under)).encode())
    for p in s.P: h.update(p.vec().tobytes()); h.update(np.array(p.q or [0],np.float32).tobytes())
    for p in (s.lite or []): h.update(p.vec().tobytes()); h.update(np.array(p.q or [0],np.float32).tobytes())
    if getattr(s,'back',None) is False: h.update(b'zada')
    return h.hexdigest()[:16]
