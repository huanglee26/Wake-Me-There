import json
A='/home/claude/wake-me-there/source/app/src/main/assets/'
J='/home/claude/wake-me-there/source/app/src/main/java/app/wakemethere/'
P=json.load(open('hy_passives.json'))
open(A+'hybrids-data.js','w').write('/* v0.45: the 190 hybrids\' signatures and passives as battle hooks, made by notes/stage2 hyp.py from the class plan. */\nvar HY_P = '+json.dumps(P,separators=(',',':'),ensure_ascii=True)+';\n')
S=json.load(open('hy_skills.json'))
txt=json.dumps({'skills':S},separators=(',',':'),ensure_ascii=True)
chunks=[]; i=0
while i < len(txt):
    chunks.append(txt[i:i+20000]); i+=20000
def jstr(c): return '"'+c.replace('\\','\\\\').replace('"','\\"')+'"'
body='\n'.join('    static String p%d() { return %s; }'%(k,jstr(c)) for k,c in enumerate(chunks))
open(J+'CatalogHy.java','w').write('''package app.wakemethere;

/** v0.45: the 570 hybrid skills and ultimates (two skills and one Legend ultimate for each of the 190 hybrids).
 *  Made from the class plan by the stage2 generator; hybrids45.js plays each skill's steps ("a"). Split in parts: one string constant holds 64 KB at most. */
final class CatalogHy {
%s
    static String json() { return new StringBuilder()%s.toString(); }
}
''' % (body, ''.join('.append(p%d())'%k for k in range(len(chunks)))))
print(len(txt), len(chunks))
