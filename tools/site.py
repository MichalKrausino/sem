# The finished page in site/: everything that changes lives in a folder named by its content, so an update never mixes with an old copy.
import glob, hashlib, json, os, shutil, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); subprocess.run(['sh','tools/build.sh'],check=True)
out='site'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out); F=sorted(f for f in os.listdir('dist/web') if f not in ('index.html','fonts.css')); H=hashlib.sha256()
for f in F: H.update(f.encode()); H.update(open('dist/web/'+f,'rb').read())
v=H.hexdigest()[:10]; os.makedirs(f'{out}/{v}'); [shutil.copy('dist/web/'+f,f'{out}/{v}/{f}') for f in F]; shutil.copytree('web/ikony',out+'/ikony')
head='''<meta name="sw" content="1">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="ikony/ikona-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="ikony/ikona-180.png">
<meta property="og:title" content="Šém">
<meta property="og:description" content="Jsi golem složený z toho, co vytěžíš. Rozpadni se na kusy a slož se jinde.">
<meta property="og:image" content="ikony/ikona-512.png">'''+f'\n<link rel="preload" href="{v}/svet.bin" as="fetch" crossorigin>'
open(out+'/index.html','w').write(open('web/index.html').read().replace('%BASE%',v+'/').replace('%HEAD%',head))
json.dump({'id':'./','name':'Šém','short_name':'Šém','description':'Jsi golem složený z toho, co vytěžíš.','lang':'cs','dir':'ltr','start_url':'./','scope':'./','display':'fullscreen','display_override':['fullscreen','standalone'],'orientation':'landscape','background_color':'#0c0e15','theme_color':'#0c0e15','categories':['games'],'icons':[{'src':'ikony/ikona-192.png','sizes':'192x192','type':'image/png'},{'src':'ikony/ikona-512.png','sizes':'512x512','type':'image/png'},{'src':'ikony/ikona-maska.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open(out+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
files=['./','manifest.webmanifest']+[f'{v}/{f}' for f in F]+['ikony/'+os.path.basename(p) for p in sorted(glob.glob('web/ikony/*.png'))]; open(out+'/sw.js','w').write(open('web/sw.js').read().replace('%V%',v).replace('%FILES%',json.dumps(files))); open(out+'/.nojekyll','w').write(''); open(out+'/verze.txt','w').write(v)
print(v,'%.1f MB'%(sum(os.path.getsize(p) for p in glob.glob(out+'/**',recursive=True) if os.path.isfile(p))/1048576),'hra.js %d kB'%(os.path.getsize(f'{out}/{v}/hra.js')//1024))
