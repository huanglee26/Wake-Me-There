"""Wave 2: the 9 new classes as game data (CatalogW2.java): jobs, their 54 skills (steps for hybrids45.js),
a small old-style tree each (only used before the class tree is on) and their Master classes."""
import json, re
src = open('/home/claude/stage2/hy.py').read().split('\nskills, passives, names')[0]
g = {}; exec(src, g)
C = g['C']; steps_for, kind_of, sp_of = g['steps_for'], g['kind_of'], g['sp_of']
JOBS = [  # job id, key, hp, sp, atk, def, mag, mdef, spd, arms
    ('guardian', 'GD', 130, 30, 11, 15, 4, 10, 7, ['spear', 'hammer']),
    ('cartographer', 'CA', 95, 40, 12, 8, 6, 10, 15, ['bow', 'dagger']),
    ('wayfarer', 'WF', 115, 35, 13, 9, 5, 8, 13, ['spear', 'bow']),
    ('stargazer', 'SG', 85, 60, 5, 6, 16, 13, 10, ['staff', 'bow']),
    ('geomancer', 'GE', 110, 50, 7, 11, 15, 9, 8, ['staff', 'hammer']),
    ('chronomancer', 'CH', 85, 60, 6, 6, 15, 10, 15, ['staff', 'dagger']),
    ('hermit', 'HE', 105, 55, 9, 9, 10, 14, 9, ['staff', 'fist']),
    ('pilgrim', 'PI', 115, 45, 12, 10, 8, 13, 9, ['staff', 'fist']),
    ('bard', 'BA', 90, 60, 8, 7, 13, 9, 14, ['dagger', 'staff']),
]
LV = [1, 3, 6, 9, 14, 20]
# hand fixes where the plan's words need more than the parser reads
FIX = {
 'w2_gd_2': [{'t': 'dmg', 'k': 'hit', 'ty': 'weapon', 'pow': 1.8, 'to': 'one'}, {'t': 'taunt', 'turns': 1, 'cover': False}],
 'w2_gd_4': [{'t': 'taunt', 'turns': 1, 'cover': True}, {'t': 'guard', 'to': 'self'}],
 'w2_gd_5': [{'t': 'buff', 'to': 'self', 'stats': {'def': 1.35, 'mdef': 1.35, 'spd': .85}, 'turns': 3}],
 'w2_gd_6': [{'t': 'barrier', 'to': 'party', 'pct': .25}],
 'w2_ca_2': [{'t': 'dmg', 'k': 'hit', 'ty': ['bow'], 'pow': 1.8, 'to': 'one'}, {'t': 'mark', 'v': .2, 'to': 'one'}],
 'w2_ca_4': [{'t': 'next', 'v': .2, 'to': 'party', 'crit': False}, {'t': 'buff', 'to': 'party', 'stats': {'spd': 1.2}, 'turns': 2}],
 'w2_ca_6': [{'t': 'buff', 'to': 'party', 'stats': {'atk': 1.15, 'mag': 1.15, 'def': 1.15, 'mdef': 1.15, 'spd': 1.15}, 'turns': 3}],
 'w2_wf_2': [{'t': 'heal', 'to': 'self', 'pct': .3}],
 'w2_wf_6': [{'t': 'buff', 'to': 'party', 'stats': {'atk': 1.15, 'def': 1.15, 'spd': 1.1}, 'turns': 3}],
 'w2_sg_2': [{'t': 'heal', 'to': 'ally'}],
 'w2_sg_4': [{'t': 'buff', 'to': 'party', 'stats': {'atk': 1.12, 'mag': 1.12}, 'turns': 3}],
 'w2_ge_3': [{'t': 'rain', 'turns': 3}],
 'w2_ch_1': [{'t': 'extra', 'to': 'ally'}],
 'w2_ch_3': [{'t': 'bomb', 'k': 'magic', 'ty': 'best', 'pow': 3.2, 'to': 'one', 'turns': 2}],
 'w2_ch_4': [{'t': 'rewind', 'to': 'ally'}],
 'w2_ch_5': [{'t': 'extra', 'to': 'self'}, {'t': 'owe'}],
 'w2_ch_6': [{'t': 'stun', 'to': 'one', 'once': True}],
 'w2_he_2': [{'t': 'dmg', 'k': 'hit', 'ty': ['fist'], 'pow': 1.8, 'to': 'one'}],
 'w2_pi_3': [{'t': 'heal', 'to': 'self'}, {'t': 'heal', 'to': 'ally'}],
 'w2_pi_5': [{'t': 'dmg', 'k': 'magic', 'ty': ['light'], 'pow': 1.8, 'to': 'one'}],
 'w2_ba_4': [{'t': 'dmg', 'k': 'magic', 'ty': ['wind'], 'pow': 1.26, 'to': 'all'}],
 'w2_ba_5': [{'t': 'buff', 'to': 'party', 'stats': {'def': 1.2}, 'turns': 3}, {'t': 'regen', 'to': 'party', 'pct': .06, 'turns': 3}],
}
COND = {'w2_ca_6': {'newplace': .5}, 'w2_wf_6': {'km': .05}, 'w2_he_2': {'still': .6}, 'w2_sg_4': {'moon': .4}}
TO = {'w2_gd_4': 'ally', 'w2_ch_1': 'ally', 'w2_ch_4': 'ally', 'w2_sg_2': 'ally', 'w2_pi_3': 'ally', 'w2_ch_3': 'one', 'w2_ch_6': 'one', 'w2_ca_2': 'one'}
SP = {'w2_he_1': 1, 'w2_pi_3': 16, 'w2_wf_2': 10, 'w2_ch_6': 14, 'w2_ch_5': 12, 'w2_ba_6': 6, 'w2_he_5': 10, 'w2_pi_2': 8, 'w2_ch_3': 20, 'w2_pi_6': 34, 'w2_ge_3': 10, 'w2_gd_4': 8}
KIND = {'w2_ch_3': 'magic', 'w2_ch_4': 'heal', 'w2_ch_6': 'status', 'w2_ge_3': 'buff', 'w2_he_1': 'heal'}
def tgt(st):
    for q in st:
        if q['t'] in ('dmg', 'bomb', 'st', 'shred', 'debuff', 'mark', 'finish', 'steal', 'stun', 'reveal', 'burst', 'push', 'seal'):
            return 'all' if q.get('to') in ('all', 'rnd') else 'one'
    for q in st:
        if q.get('to') == 'ally': return 'ally'
        if q.get('to') in ('party', 'pets'): return 'party'
    return 'self'
skills, jobs, trees, classes = {}, {}, {}, {}
for (jid, k, hp, sp, atk, df, mg, md, spd, arms) in JOBS:
    c = C[k]; h = {'lead': ' '.join(c['stats'][:2]), 'name': c['name']}; ids = []
    for i, s in enumerate(c['skills']):
        nm, kd, ds = s
        sid = 'w2_' + k.lower() + '_' + str(i + 1)
        st, to, cond, notes = steps_for(ds, h, k + '|' + k, False)
        if sid in FIX: st = FIX[sid]
        if sid in COND: cond = COND[sid]
        to = tgt(st)
        if sid in TO: to = TO[sid]
        sk = {'name': nm.replace('\u2019', "'"), 'kind': KIND.get(sid, kind_of(st)), 'sp': SP.get(sid, sp_of(st, False, to)), 'to': to,
              'd': ds.replace('\u2019', "'"), 'hy': 1, 'a': st, 'w2': k}
        if i == 5 and sid not in ('w2_ba_6',): sk['sp'] = max(sk['sp'], 24)
        if sid == 'w2_ba_6': sk['sp'] = 10
        dm = [q for q in st if q['t'] in ('dmg', 'bomb')]
        if dm:
            sk['pow'] = dm[0]['pow']; ty = dm[0]['ty']
            sk['type'] = '' if ty == 'weapon' else ty if isinstance(ty, str) else ','.join(t for t in ty if t != 'best')
            if sk['type'] == 'best': sk['type'] = ''
        if cond: sk['cond'] = cond
        skills[sid] = sk; ids.append(sid)
    jobs[jid] = {'name': c['name'], 'hp': hp, 'sp': sp, 'atk': atk, 'def': df, 'mag': mg, 'mdef': md, 'spd': spd, 'arms': arms,
                 'skills': [[LV[i], ids[i]] for i in range(6)], 'w2': k}
    st3 = c['stats']; SK = {'HP': 'hp', 'SP': 'sp', 'ATK': 'atk', 'MAG': 'mag', 'DEF': 'def', 'MDEF': 'mdef', 'SPD': 'spd', 'Crit': 'atk', 'DEX': 'spd'}
    nodes = []
    for b, sn in enumerate(st3):
        for q in range(3):
            n = {'id': k.lower() + '_%d%d' % (b, q), 'name': sn + ' +' + str([6, 8, 10][q]) + '%', 'b': b, 'bonus': {SK[sn]: [.06, .08, .1][q]}}
            if q: n['need'] = k.lower() + '_%d%d' % (b, q - 1)
            nodes.append(n)
    trees[jid] = {'branches': [x + ' Path' for x in st3], 'nodes': nodes}
MASTER = {'guardian': ('sentinel', 'Sentinel', {'def': .2, 'hp': .1}, 'Holds the line for the whole party'),
          'cartographer': ('pathfinder', 'Pathfinder', {'spd': .15, 'atk': .1}, 'Reads every road and every weakness'),
          'wayfarer': ('roadmaster', 'Roadmaster', {'hp': .12, 'atk': .12}, 'Grows stronger with every kilometre'),
          'stargazer': ('astrologer', 'Astrologer', {'mag': .2, 'mdef': .1}, 'Calls the stars down on the field'),
          'geomancer': ('earthshaper', 'Earthshaper', {'mag': .15, 'def': .12}, 'Bends the ground and the weather'),
          'chronomancer': ('timeweaver', 'Timeweaver', {'mag': .15, 'spd': .12}, 'Steals and lends turns'),
          'hermit': ('ascetic', 'Ascetic', {'mdef': .18, 'sp': .12}, 'Stillness turned into strength'),
          'pilgrim': ('devotee', 'Devotee', {'hp': .12, 'mdef': .12}, 'Faith that heals and endures'),
          'bard': ('troubadour', 'Troubadour', {'mag': .12, 'spd': .12}, 'Songs that carry the whole party')}
for jid, (cid, nm, bonus, about) in MASTER.items():
    classes[jid] = [{'id': cid, 'name': nm, 'bonus': bonus, 'skill': [x for x in skills if skills[x]['w2'] == jobs[jid]['w2']][5], 'about': about}]
out = {'jobs': jobs, 'skills': skills, 'trees': trees, 'classes': classes}
json.dump(out, open('w2.json', 'w'), indent=1)
txt = json.dumps(out, separators=(',', ':'), ensure_ascii=True)
chunks = [txt[i:i + 20000] for i in range(0, len(txt), 20000)]
jstr = lambda c: '"' + c.replace('\\', '\\\\').replace('"', '\\"') + '"'
J = '/home/claude/wake-me-there/source/app/src/main/java/app/wakemethere/'
open(J + 'CatalogW2.java', 'w').write('''package app.wakemethere;

/** v0.45: Wave 2, the 9 new classes (Guardian, Cartographer, Wayfarer, Stargazer, Geomancer, Chronomancer, Hermit, Pilgrim, Bard):
 *  their jobs, 54 skills (steps that hybrids45.js plays), a small starter tree each and their Master classes. Made by notes/stage3/w2gen.py. */
final class CatalogW2 {
%s
    static String json() { return new StringBuilder()%s.toString(); }
}
''' % ('\n'.join('    static String p%d() { return %s; }' % (i, jstr(c)) for i, c in enumerate(chunks)), ''.join('.append(p%d())' % i for i in range(len(chunks)))))
print(len(skills), 'skills', len(jobs), 'jobs', len(txt), 'bytes')
for s in sorted(skills): print(s, skills[s]['name'], skills[s]['kind'], skills[s]['sp'], skills[s]['to'], skills[s].get('pow', ''))
