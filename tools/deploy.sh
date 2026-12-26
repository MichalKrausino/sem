#!/bin/sh
# Builds everything and puts the finished page on the branch that GitHub Pages serves. Usage: sh tools/deploy.sh "what is new"
# Two versions before stay on the server: a phone that still holds the old page can finish loading it.
set -e
cd "$(dirname "$0")/.."
python3 tools/site.py
W="${WEB:-/home/claude/sem-web}"; R="$(git remote get-url origin)"
[ -d "$W/.git" ] || { mkdir -p "$W"; git -C "$W" init -q -b web; git -C "$W" remote add origin "$R"; git -C "$W" fetch -q --depth 1 origin web 2>/dev/null && git -C "$W" reset -q --hard FETCH_HEAD || true; }
V="$(sed -n 's/.*data-base="\([0-9a-f]*\).*/\1/p' site/index.html)"; touch "$W/verze.txt"; { echo "$V"; grep -v "^$V\$" "$W/verze.txt" || true; } | head -3 > /tmp/verze.txt
for d in "$W"/* ; do b="$(basename "$d")"; grep -q "^$b\$" /tmp/verze.txt || rm -rf "$d"; done
cp -R site/. "$W"/; cp /tmp/verze.txt "$W/verze.txt"
cd "$W"; git add -A
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "${1:-Nová verze}" || echo "beze změny"
git push -q -u origin web 2>&1 | grep -v negotiation | tail -3 || true
git log -1 --format='%h %s'; ls "$W"
