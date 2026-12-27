# The finished page in site/: every file carries a print of its content in its name, so an update fetches only what has changed and never mixes with an old copy.
import glob, hashlib, json, os, re, shutil, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); subprocess.run(['sh','tools/build.sh'],check=True)
out='site'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out+'/s'); F=sorted(f for f in os.listdir('dist/web') if f not in ('index.html','fonts.css') and not f.startswith('_')); M={}; H=hashlib.sha256()
for f in sorted(F,key=lambda f:f.endswith('.css')): # styles last: they name other files
    d=open('dist/web/'+f,'rb').read()
    if f.endswith('.css'): d=re.sub(rb'url\((["\']?)([\w.-]+)\1\)',lambda m:b'url('+M[m[2].decode()].encode()+b')',d)
    h=hashlib.sha256(d).hexdigest()[:8]; a,b=os.path.splitext(f); M[f]=f'{a}.{h}{b}'; H.update(M[f].encode()); open(f'{out}/s/{M[f]}','wb').write(d)
page=open('web/index.html').read(); sw=open('web/sw.js').read(); H.update(page.encode()+sw.encode()); v=H.hexdigest()[:10]; shutil.copytree('web/ikony',out+'/ikony')
head='''<meta name="sw" content="1">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="ikony/ikona-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="ikony/ikona-180.png">
<meta property="og:title" content="Šém">
<meta property="og:description" content="Jsi golem složený z toho, co vytěžíš. Rozpadni se na kusy a slož se jinde.">
<meta property="og:image" content="ikony/ikona-512.png">'''+f'\n<link rel="preload" href="s/{M["svet.bin"]}" as="fetch" crossorigin>\n<link rel="preload" href="s/{M["uvod.webp"]}" as="image">\n<link rel="preload" href="s/{M["r_logo.webp"]}" as="image">'
page=page.replace('%BASE%','s/').replace('%HEAD%',head).replace('%MAPA%','<script id="soubory" type="application/json">'+json.dumps(M,separators=(',',':'))+'</script>').replace('%hra.css%',M['hra.css']).replace('%hra.js%',M['hra.js']).replace('<html ',f'<html data-v="{v}" ')
open(out+'/index.html','w').write(page)
json.dump({'id':'./','name':'Šém','short_name':'Šém','description':'Jsi golem složený z toho, co vytěžíš.','lang':'cs','dir':'ltr','start_url':'./','scope':'./','display':'fullscreen','display_override':['fullscreen','standalone'],'orientation':'landscape','background_color':'#0c0e15','theme_color':'#0c0e15','categories':['games'],'icons':[{'src':'ikony/ikona-192.png','sizes':'192x192','type':'image/png'},{'src':'ikony/ikona-512.png','sizes':'512x512','type':'image/png'},{'src':'ikony/ikona-maska.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open(out+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
robe=['s/'+M[f] for f in F if re.match(r's_.*\.bin$',f)]; files=['./','manifest.webmanifest']+['s/'+M[f] for f in F if not re.match(r's_.*\.bin$',f)]+['ikony/'+os.path.basename(p)+'?'+hashlib.sha256(open(p,'rb').read()).hexdigest()[:8] for p in sorted(glob.glob('web/ikony/*.png'))]; open(out+'/sw.js','w').write(sw.replace('%V%',v).replace('%FILES%',json.dumps(files)).replace('%ROBE%',json.dumps(robe))); open(out+'/.nojekyll','w').write('')
json.dump({'v':v,'f':sorted(M.values())},open(out+'/verze.json','w'))
print(v,'nap\u0159ed %.1f MB, sady %.1f MB, celkem'%tuple(sum(os.path.getsize(out+'/'+f.split('?')[0]) for f in L if f!='./')/1048576 for L in (files,robe)),'%.1f MB'%(sum(os.path.getsize(p) for p in glob.glob(out+'/**',recursive=True) if os.path.isfile(p))/1048576),'hra.js %d kB'%(os.path.getsize(f'{out}/s/{M["hra.js"]}')//1024))
