#!/bin/sh
# Builds everything and puts the finished page on the branch that GitHub Pages serves. Usage: sh tools/deploy.sh "what is new"
# The files of two versions before stay on the server: a phone that still holds the old page can finish loading it.
set -e
cd "$(dirname "$0")/.."
python3 tools/site.py
W="${WEB:-/home/claude/sem-web}"; R="$(git remote get-url origin)"
[ -d "$W/.git" ] || { mkdir -p "$W"; git -C "$W" init -q -b web; git -C "$W" remote add origin "$R"; git -C "$W" fetch -q --depth 1 origin web 2>/dev/null && git -C "$W" reset -q --hard FETCH_HEAD || true; }
python3 - "$W" <<'E'
import json, os, shutil, sys
W=sys.argv[1]; p=W+'/verze-vse.json'; L=json.load(open(p)) if os.path.exists(p) else []; new=json.load(open('site/verze.json')); L=[new]+[q for q in L if q['v']!=new['v']]; L=L[:3]; keep={f for q in L for f in q['f']}
os.makedirs(W+'/s',exist_ok=True); [os.remove(W+'/s/'+f) for f in os.listdir(W+'/s') if f not in keep]
for d in os.listdir(W): # folders of the first versions go away once three newer ones are out
    if os.path.isdir(W+'/'+d) and len(d)==10 and all(c in '0123456789abcdef' for c in d) and len(L)>=3: shutil.rmtree(W+'/'+d)
shutil.copytree('site',W,dirs_exist_ok=True); json.dump(L,open(p,'w')); print('soubor\u016f',len(new['f']),'verz\u00ed',len(L))
E
cd "$W"; rm -f verze.txt; git add -A
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "${1:-Nová verze}" || echo "beze změny"
git push -q -u origin web 2>&1 | grep -v negotiation | tail -3 || true
git log -1 --format='%h %s'; du -sh s | cut -f1
