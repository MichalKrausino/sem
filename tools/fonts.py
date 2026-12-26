# Cuts the typefaces to the letters Czech needs. Result: dist/web/fonts.css and small files.
import os
P='/home/claude/pk/node_modules/@fontsource/'; O='dist/web/'; os.makedirs(O, exist_ok=True); css=[]
from fontTools.ttLib import TTFont
from fontTools import subset
CH=''.join(chr(c) for c in range(0x20,0x7f))+'áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽäöüß„“‚‘–—…·×→←★•°\u00a0'
for fam,d,ws in (('New Rocker','new-rocker',(400,)),('Eczar','eczar',(500,700,800))):
    for w in ws:
        for s,name in (('latin','a'),('latin-ext','b')):
            f=TTFont(f'{P}{d}/files/{d}-{s}-{w}-normal.woff2'); have=set(f.getBestCmap()); o=subset.Options(); o.flavor='woff2'; o.layout_features=['kern','liga','lnum','tnum','ccmp','mark','mkmk','locl']; f.flavor=None; t=f'/tmp/_{d}{w}{name}.ttf'; f.save(t); f=subset.load_font(t,o); q=subset.Subsetter(o); u=[ord(c) for c in CH if ord(c) in have]; q.populate(unicodes=u); q.subset(f); n=f'{d}-{w}-{name}.woff2'; subset.save_font(f,O+n,o); css.append(f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:block;src:url({n}) format('woff2');unicode-range:{','.join(f'U+{c:X}' for c in sorted(u))}}}")
open(O+'fonts.css','w').write('\n'.join(css)); print(len(css),'fonts',sum(os.path.getsize(O+f) for f in os.listdir(O) if f.endswith('woff2'))//1024,'kB')
