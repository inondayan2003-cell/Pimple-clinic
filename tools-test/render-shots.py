# Renders the SVG snapshots from snap.tsx; <use> is expanded inline because resvg cannot draw it.
import re, subprocess, sys, glob
for f in sorted(glob.glob('/tmp/shots/l*.svg')):
    if '_x' in f: continue
    s = open(f).read()
    m = None if '--noloupe' in sys.argv else re.search(r'<use xlink:href="#(scene-\d+)"[^>]*>(</use>)?', s)
    if m:
        sid = m.group(1)
        start = s.index(f'<g id="{sid}"')
        # find matching end of this <g>
        depth, i = 0, start
        for t in re.finditer(r'<(/?)g\b[^>]*?(/?)>', s[start:]):
            if t.group(2): continue
            depth += -1 if t.group(1) else 1
            if depth == 0: end = start + t.end(); break
        scene = s[start:end].replace(f'id="{sid}"', '').replace('id="zc-', 'id="lz-')
        scene = re.sub(r' clip-path="url\(#lz-[^"]*"', '', scene)
        scene = re.sub(r' filter="url\(#f-goo\)"', '', scene)
        s = s[:m.start()] + scene + s[m.end():]
    if '--noloupe' in sys.argv and 'class="loupe"' in s:
        i = s.index('class="loupe"'); s = s[:s.rfind('<g', 0, i)] + '</svg>'
    out = f.replace('.svg', '_x.svg'); open(out, 'w').write(s)
    r = subprocess.run(['node', 'tools-test/rsv.mjs', out], capture_output=True, text=True)
    print(f, (r.stdout + r.stderr).strip()[-40:])
