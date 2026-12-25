#!/usr/bin/env python3
"""Fails when two page scripts declare the same global name.

Every script in source/app/src/main/assets shares one global scope, so a `var X`, `let X`, `const X`, `class X`
or `function X` at the top level of one file silently replaces another file's X. (v0.67: dganim.js's `var DGA`
replaced dgart.js's dungeon themes and every dungeon drew an empty floor.) Wrapping is fine and is not flagged:
`X = function () { ... }` reassigns a name another file declared, which is how this project extends code.

Usage: python3 tools/check_globals.py            # report clashes; exit 1 if any are new
       python3 tools/check_globals.py --baseline # accept today's clashes as known (writes tools/globals_known.txt)
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', 'source', 'app', 'src', 'main', 'assets')
KNOWN = os.path.join(HERE, 'globals_known.txt')
DECL = re.compile(r'^(?:var|let|const)\s+(.+)|^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(|^class\s+([A-Za-z_$][\w$]*)')

def names_in_var(rest):
    """Names declared by one top-level var/let/const statement: `a = 1, b, c = f(x, y)` -> a, b, c."""
    out, depth, cur, i = [], 0, '', 0
    for ch in rest:
        if ch in '([{': depth += 1
        elif ch in ')]}': depth -= 1
        if ch == ';' and depth == 0: break
        if ch == ',' and depth == 0: out.append(cur); cur = ''
        else: cur += ch
    out.append(cur)
    names = []
    for part in out:
        m = re.match(r'\s*([A-Za-z_$][\w$]*)', part)
        if m: names.append(m.group(1))
    return names

def scan():
    decl = {}
    for f in sorted(os.listdir(ASSETS)):
        if not f.endswith('.js'): continue
        src = open(os.path.join(ASSETS, f), encoding='utf-8', errors='replace').read()
        src = re.sub(r'/\*.*?\*/', lambda m: '\n' * m.group(0).count('\n'), src, flags=re.S)  # block comments
        for n, line in enumerate(src.split('\n'), 1):
            m = DECL.match(line)  # top level only: the line starts at column 0
            if not m: continue
            names = names_in_var(m.group(1)) if m.group(1) else [m.group(2) or m.group(3)]
            for name in names: decl.setdefault(name, []).append('%s:%d' % (f, n))
    # a name declared twice in the SAME file is that file's own business; across files it is a clash
    return {k: v for k, v in decl.items() if len({x.split(':')[0] for x in v}) > 1}

def main():
    clashes = scan()
    if '--baseline' in sys.argv:
        open(KNOWN, 'w').write('# names declared in more than one script on purpose (or before this check); one per line\n' + ''.join(k + '\n' for k in sorted(clashes)))
        print('%d known clashes written to %s' % (len(clashes), os.path.relpath(KNOWN))); return 0
    known = set()
    if os.path.exists(KNOWN): known = {l.strip() for l in open(KNOWN) if l.strip() and not l.startswith('#')}
    new = {k: v for k, v in clashes.items() if k not in known}
    for k in sorted(new): print('CLASH  %-24s declared in %s' % (k, ', '.join(new[k])))
    if new:
        print('\n%d global name(s) declared in more than one script. Rename yours (a prefix of your own), or wrap the other' % len(new))
        print('file\'s name with  name = function () {...}  instead of declaring it again.')
        return 1
    print('No new global name clashes (%d known, %d scripts checked).' % (len(clashes), len([f for f in os.listdir(ASSETS) if f.endswith('.js')])))
    return 0

if __name__ == '__main__': sys.exit(main())
