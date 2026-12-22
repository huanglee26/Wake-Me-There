"""Turn the 190 hybrids' skills, ultimates, passives and signatures into game data.

Skills become catalog skills (server + client) with a list of steps ("a") that hybrids45.js runs.
Passives and signatures become hooks ("h") that hybrids45.js applies in battle while the tree is live.
Every clause the rules do not understand is written to a report, with what it was approximated as.
"""
import json, re, sys
D = json.load(open('/home/claude/stage2/ctdata.json'))
H, C = D['hybrids'], D['classes']
EL = {'fire': 'fire', 'ice': 'ice', 'thunder': 'thunder', 'wind': 'wind', 'water': 'ice', 'earth': 'earth', 'light': 'light',
      'holy': 'light', 'dark': 'dark'}
ELRX = r'(fire|ice|thunder|wind|water|earth|light|holy|dark)'
WEAP = {'bow': 'bow', 'gun': 'gun', 'sword': 'sword', 'hammer': 'hammer', 'fist': 'fist', 'dagger': 'dagger', 'spear': 'spear', 'staff': 'staff', 'arrow': 'bow',
        'shot': 'gun', 'shots': 'gun', 'blade': 'sword'}
STATK = {'atk': 'atk', 'mag': 'mag', 'def': 'def', 'mdef': 'mdef', 'spd': 'spd', 'hp': 'hp', 'sp': 'sp', 'accuracy': 'dex', 'evasion': 'eva',
         'critical chance': 'crit', 'dex': 'dex'}
AIL = {'poison': 'poison', 'slow': 'slow', 'blind': 'blind', 'charm': 'charm', 'stun': 'stun', 'sleep': 'sleep', 'silence': 'silence', 'burn': 'burn',
       'freeze': 'freeze'}
report, approx = [], []


def pct(q, i=0):
    v = re.findall(r"(\d+)\s*%", q)
    return int(v[i]) / 100 if len(v) > i else None


def pw(sz, allf, ult):
    p = {'': 1.8, 'heavy': 2.5, 'massive': 3.3}[sz]
    if allf: p *= .7
    if ult: p *= 1.35
    return round(p, 2)


def magicish(h, key):
    a, b = key.split('|')
    return 'MAG' in h.get('lead', '') or ('MAG' in C[a]['stats'][:2] and 'MAG' in C[b]['stats'][:2])


def steps_for(desc, h, key, ult):
    """desc -> (steps, main kind, target, notes)."""
    d = desc.replace('\u2019', "'").strip().rstrip('.')
    parts = [p.strip() for p in re.split(r';|, then |: (?=[A-Z])', d) if p.strip()]
    st, notes, to = [], [], None
    mag = magicish(h, key)
    cond = {}

    def dmg(text):
        t = text.lower()
        m = re.search(r'deals?\s+(?:(\d+)\s+)?(?:a\s+|one\s+)?(heavy|massive)?\s*(precise |guaranteed |delayed |crushing )?(critical )?(.*?)(damage|hits?|shots?|blows?|arrows?|critical|blow|shot|arrow)\b(.*)$', t)
        if not m and re.search(r'(strike|charge|attack|fires? at|calls? (meteors|a comet|a dragon)|throws|flock strikes)', t):
            m = None
            allf = bool(re.search(r'all foes|every foe|each', t))
            n = re.search(r'(\d+) (bombs|times)', t)
            s = {'t': 'dmg', 'k': 'magic' if re.search('meteor|comet|dragon', t) else 'hit', 'ty': 'best' if re.search('meteor|comet|dragon', t) else 'weapon',
                 'pow': pw('massive' if re.search('meteor|comet|dragon', t) else '', allf, ult), 'to': 'all' if allf else 'one'}
            if 'bombs' in t: s.update(ty=['fire'], to='rnd', hits=int(n.group(1)), pow=pw('', False, ult) * .55)
            elif n: s['hits'] = int(n.group(1)); s['pow'] = round(s['pow'] * .5, 2)
            em = re.search(ELRX, t)
            if em: s['ty'] = [EL[em.group(1)]]
            if 'pet' in t or 'monster' in t or 'hawk' in t or 'golem' in t or 'flock' in t: s['pets'] = True
            return s
        if not m: return None
        n, sz, adj, crit, mid, noun, rest = m.groups()
        sz = sz or ('massive' if 'massive' in t else '')
        allf = bool(re.search(r'to (all|every|each)|all foes|every foe|to each|at all', t))
        rnd = 'random foe' in t
        two = 'two foes' in t
        ty = []
        for e in re.findall(ELRX, mid + ' ' + rest): ty.append(EL[e])
        if 'all six elements' in t or 'every terrain' in t or 'all elements' in t: ty = ['fire', 'ice', 'thunder', 'wind', 'light', 'dark']
        if 'two elements' in t or 'different element' in t or '3 elements' in t or 'elemental shots' in t: ty = ['rnd%d' % (2 if 'two' in t else 3)]
        if re.search(r"terrain|weather|ground's|today's|forged element|last spell|best terrain|element-song", t): ty = ty or ['best']
        wt = None
        for w in WEAP:
            if re.search(r'\b' + w + r'\b', mid + ' ' + noun): wt = WEAP[w]; break
        k = 'magic' if ('mag' in mid or (ty and not wt and 'atk' not in mid and mag)) else 'hit'
        if 'coin' in mid: wt = None; ty = []; notes.append('coin damage as ATK damage')
        s = {'t': 'dmg', 'k': k, 'ty': ty or ([wt] if wt else (['best'] if k == 'magic' else 'weapon')), 'pow': pw(sz, allf or rnd, ult), 'to': 'all' if allf else 'rnd' if rnd else 'two' if two else 'one'}
        if wt and ty: s['ty'] = ty  # an elemental bow shot: the element carries the weakness
        if n: s['hits'] = int(n); s['pow'] = round(s['pow'] / max(1, int(n)) * (1.6 if int(n) > 2 else 1.25), 2)
        if n and rnd: s['pow'] = round(pw(sz, True, ult) * 2.4 / max(1, int(n)), 2)
        m2 = re.search(r'and (\d+) shots', t)
        if m2: s['pow'] = round(s['pow'] * .55, 2); s.setdefault('then', []).append({'t': 'dmg', 'k': 'hit', 'ty': ['gun'], 'pow': s['pow'], 'to': 'rnd', 'hits': int(m2.group(1))})
        if 'twice' in t: s['hits'] = 2; s['pow'] = round(s['pow'] * .65, 2)
        if crit or 'critical' in t: s['crit'] = True
        if 'never misses' in t or 'precise' in (adj or '') or 'sure' in t: s['sure'] = True
        if 'priority' in t: s['prio'] = True
        if 'ground foes' in t: notes.append('ground foes: all foes')
        if 'delayed' in (adj or '') or 'after' in t and 'turn' in t: notes.append('delayed: lands now')
        if 'marked foe' in t: s['marked'] = True
        if 'from hiding' in t: s['crit'] = True
        if 'free shot' in t: s.setdefault('then', []).append({'t': 'dmg', 'k': 'hit', 'ty': ['gun'], 'pow': .8, 'to': 'same'})
        return s

    for i, p in enumerate(parts):
        q = p.lower().strip()
        got = []
        m = None
        handled = False
        prevd = ([x for x in st if x['t'] == 'dmg'] or [None])[-1]
        def mod(**kw):
            if prevd is not None: prevd.update(kw)
            return prevd is not None
        m = re.match(r'^ignores (\d+)% def$', q)
        if m and mod(pierce=int(m.group(1)) / 100): continue
        if q == 'restores weapon sharpness': handled = True
        if re.search(r'never misses', q) and mod(sure=True) and re.match(r'^never misses(, ignores def)?$', q):
            if 'ignores' in q: prevd['pierce'] = .5
            continue
        if re.match(r'^absorbs? (hp|\d+% as hp)( from (each|all foes|one foe|each attacker))?( each turn)?$', q) and mod(drain=.5 if '%' not in q else int(re.search(r'(\d+)%', q).group(1)) / 100): continue
        m = re.match(r'^(\d+)% splash to (others|ground foes)$', q)
        if m and mod(splash=int(m.group(1)) / 100): continue
        if re.match(r'^(a free shot at the same foe|the free shot comes now.*)$', q) and prevd is not None:
            prevd.setdefault('then', []).append({'t': 'dmg', 'k': 'hit', 'ty': ['gun'], 'pow': .8, 'to': 'same'}); continue
        if re.match(r'^each shreds a shield$', q) and mod(shred=1): continue
        m = re.match(r'^(heavy|massive)? ?' + ELRX + r'( and ' + ELRX + r')? damage$', q)
        if m and prevd is not None:
            prevd['ty'] = [EL[m.group(2)]] + ([EL[m.group(4)]] if m.group(4) else []); continue
        if re.match(r'^all elements at once$|^3 elements at once$', q) and mod(ty=['fire', 'ice', 'thunder', 'wind', 'light', 'dark']):
            prevd['pow'] = round(prevd['pow'] / 3, 2); continue
        if re.match(r'^(priority after a walk|sure on a new moon|better at new moon|gives it to an ally|cuts it in half|your next sword hit carries its element|it skips 1 later)$', q):
            notes.append('minor: ' + q); continue
        # --- conditions that scale the whole skill ---
        if re.search(r'grows with the moon|bonus by moon phase|by moon phase|sized by moon', q): cond['moon'] = .3; handled = True
        if re.search(r'grows with km walked|per km walked|grows with km', q): cond['km'] = .05; handled = True
        if re.search(r'more at night|heavier at night|at night$', q) and i: cond['night'] = .25; handled = True
        if re.search(r'stronger on streak days|streak', q) and i: cond['streak'] = .2; handled = True
        if re.search(r'per hour still|stronger after rest|more after rest|grows each turn waited|per turn it waits|per round passed', q): cond['wait'] = .1; handled = True
        if re.search(r'more in new places|grows in new places|in a new place|more vs new kinds|double vs new kinds|per new place|new places', q) and i:
            if 'per new place' in q or 'places claimed' in q: cond['newweek'] = .05
            else: cond['newplace'] = .15 if 'double' not in q else 1
            handled = True
        if re.search(r'saved places|holy ground|rocky ground|in rain|sand or forest|ground types|places claimed|towns? today|per town', q):
            k2 = 'saved' if 'saved' in q else 'holy' if 'holy' in q else 'rock' if 'rocky' in q else 'rain' if 'rain' in q else 'forestsand' if 'sand or forest' in q else 'towns' if 'town' in q else 'newplace' if 'places claimed' in q else 'terrain'
            if k2 == 'newplace': k2 = 'newweek'
            cond[k2] = .1 if k2 not in ('towns', 'newweek') else .05; handled = True
        if re.search(r'double vs (undead|beasts)|\+\d+% vs (undead|beasts)', q): cond['vs'] = 'beast' if 'beast' in q else 'undead'; continue
        if re.search(r'costs coins|spends coins|earns coins|coins grow', q) and i: notes.append('coins: none spent'); continue
        if re.search(r'\b(drops?|loot|rare items guaranteed|find an item|finds an item|ore|gems?|quest progress|reagents?)\b', q) and not q.startswith(('deals', 'steals')):
            got.append({'t': 'loot'}); st += got; continue
        if re.search(r'seal chance \+(\d+)%', q):
            got.append({'t': 'seal', 'v': int(re.search(r'(\d+)%', q).group(1)) / 100, 'to': 'all' if 'all foes' in q else 'one'}); st += got; continue
        # --- damage ---
        if re.match(r'(deals?|you and|every (pet|monster|ally) attacks?|your (pets?|monsters?|lead|golem|hawk)|a flock|calls?|throws|shoots|fires|counterattacks|you and every)', q) and \
                re.search(r'damage|hit|shot|blow|arrow|critical|strike|attack|charge|meteor|comet|bomb|fire', q) and not re.search(r'guard you|taunt', q):
            s = dmg(q)
            if s:
                if q.startswith(('your pet', 'your monster', 'your lead', 'your golem', 'your hawk', 'every pet', 'every monster', 'you and')): s['pets'] = True
                if 'every ally attacks' in q: s.update(t='allatk', to='rnd')
                if 'shoots every foe that attacked' in q or 'fires at every attacker' in q or 'shoots its attacker' in q: s['to'] = 'all'
                got.append(s)
        if re.search(r'absorbs? (hp|\d+% as hp)', q):
            if st and st[-1]['t'] == 'dmg' or got and got[-1]['t'] == 'dmg': (got or st)[-1]['drain'] = .5
            else: got.append({'t': 'dmg', 'k': 'magic' if mag else 'hit', 'ty': 'best' if mag else 'weapon', 'pow': pw('', 'all' in q or 'each' in q, ult),
                              'to': 'all' if re.search('all foes|each', q) else 'one', 'drain': .5})
        if re.search(r'stacks poison|bursts? .*poison', q):
            got.append({'t': 'burst', 'mul': 3 if 'triple' in q else 2, 'to': 'all' if 'all' in q else 'one'})
        # --- ailments ---
        for a in re.findall(r'(?:inflicts?|may inflict|stunned|traps every foe)[^,;]*', q):
            ails = [AIL[x] for x in re.findall(r'(poison|slow|blind|charm|stun|sleep|silence)', a)] or (['stun'] if 'stun' in a else [])
            if 'random ailment' in a: ails = ['rnd']
            if ails:
                ch = .35 if 'may' in a or 'low chance' in a or 'lower chance' in a else .75
                if ' or ' in a: ails = ['|'.join(ails)]
                got.append({'t': 'st', 'st': ails, 'ch': ch, 'to': 'all' if re.search('all foes|every foe|each', a) or 'traps every' in a else 'one'})
        if re.search(r'stun', q) and 'trap' in q and not any(g['t'] == 'st' for g in got): got.append({'t': 'st', 'st': ['stun'], 'ch': .6, 'to': 'all' if 'every' in q else 'one'})
        # --- shields, DEF, marks ---
        m = re.search(r'shreds? (\d+|every|1 extra)? ?shields?', q)
        if m: got.append({'t': 'shred', 'n': 9 if m.group(1) == 'every' else int(m.group(1) or 1) if (m.group(1) or '1').isdigit() else 1, 'to': 'all' if re.search('all foes|on each|each$', q) else 'one'})
        if re.search(r'ignores? (\d+)% def|ignores def|never misses, ignores def', q):
            v = re.search(r'(\d+)% def', q); (got or st or [{}])[-1]['pierce'] = int(v.group(1)) / 100 if v else .5
        if re.search(r'lowers (their )?(atk|def)|def down|lowers def', q):
            v = re.search(r'(\d+)%', q); stat = 'atk' if 'atk' in q else 'def'
            got.append({'t': 'debuff', 'stats': {stat: round(1 - (int(v.group(1)) / 100 if v else .3 if 'sharply' in q else .2), 2)}, 'to': 'all' if 'each' in q or 'their' in q else 'one'})
        m = re.search(r'marks? (one foe|all foes|a foe)(: damage taken \+(\d+)%)?', q)
        if m:
            if 'miss' in q: got.append({'t': 'debuff', 'stats': {'dex': .5}, 'to': 'one'})
            else: got.append({'t': 'mark', 'v': int(m.group(3)) / 100 if m.group(3) else .2, 'to': 'all' if 'all' in m.group(1) else 'one'})
        if re.search(r'finish(es)? (it|every foe) below (\d+)%', q):
            v = int(re.search(r'below (\d+)%', q).group(1)) / 100; got.append({'t': 'finish', 'v': v, 'to': 'all' if 'every' in q else 'one'})
        if re.search(r'reveals?', q): got.append({'t': 'reveal', 'to': 'one' if re.search('one foe|a foe', q) else 'all'})
        if re.search(r'pushes|push', q) and 'cannot' not in q: got.append({'t': 'push', 'to': 'all' if 'each' in q or 'them' in q else 'one'})
        # --- steals ---
        if re.search(r'steals?', q):
            if "turn" in q: got.append({'t': 'stun', 'to': 'all' if 'every' in q else 'one'})
            elif 'buff' in q: got.append({'t': 'stealbuff'})
            else: got.append({'t': 'steal', 'coins': 'coin' in q, 'item': 'item' in q or 'rare' in q or 'best' in q or ('from' in q and 'coin' not in q),
                              'to': 'all' if re.search('every foe|each|all foes|from all', q) else 'one'})
        # --- healing ---
        if re.search(r'restores?|heals?|revives?|fully restores', q) and not re.search('sharpness', q):
            to2 = 'party' if re.search(r'all allies|all your|every|each$|all monsters|and pets', q) else 'self' if re.search('to self|its hp|restores (all )?hp$|restores hp and sp to self', q) else 'pets' if re.search('your (monsters|pets)|every (fallen )?(monster|pet)', q) else 'ally'
            h2 = {'t': 'heal', 'to': to2}
            v = re.search(r'(\d+)% hp', q)
            if v: h2['pct'] = int(v.group(1)) / 100
            if 'sp' in re.sub('spends', '', q).split() or ' sp' in q: h2['sp'] = .3 if 'all sp' not in q else 1
            if re.search(r'(\d+) sp', q): h2['sp'] = .25
            if 'hp' not in q and 'sp' in q and 'restores' in q: h2['onlysp'] = True
            if 'revive' in q: h2['revive'] = True
            if re.search('fully|all hp|full hp', q): h2['full'] = True
            if 'over' in q and 'turn' in q or 'for ' in q and 'turn' in q or 'each turn' in q: h2 = {'t': 'regen', 'to': to2, 'pct': .08, 'turns': 3}
            if 'dispel' in q: h2['dispel'] = True
            if 'lost since' in q: h2['pct'] = .3
            got.append(h2)
        elif re.search(r'dispels?', q): got.append({'t': 'cure', 'to': 'party' if re.search('all allies|every ally', q) else 'ally', 'one': 'one ailment' in q})
        # --- buffs ---
        m = re.search(r'grants? (self|all allies|one ally|your pets|your monsters|all monsters|native monsters|every|allies|each)\b(.*)', q) or \
            re.search(r'^(all allies|evasion|mag|atk) (.*)', q) or re.search(r'restores weapon sharpness: (atk) (.*)', q)
        if m and not re.search(r'extra turn|barrier|regen$|immunity|guard\b|priority|turns now|vow', m.group(2) or ''):
            who = m.group(1); rest = m.group(2) or ''
            whom = 'self' if who in ('self', 'evasion', 'mag', 'atk') else 'ally' if who == 'one ally' else 'pets' if 'monster' in who or 'pet' in who else 'party'
            sts = {}
            for nm, v in re.findall(r'(atk|mag|def|mdef|spd|accuracy|evasion|critical chance|all stats)\s*(?:and\s+(?:atk|mag|def|mdef|spd|accuracy)\s*)?(\+\d+%|up)?', rest if who not in ('evasion', 'mag', 'atk') else who + ' ' + rest):
                pass
            for nm in re.findall(r'\b(atk|mag|def|mdef|spd|accuracy|evasion|critical chance|all stats|every buff|random buff|a buff|stats up)\b', (rest if who not in ('evasion', 'mag', 'atk') else who + ' ' + rest)):
                vals = re.findall(r'\+(\d+)%', rest)
                v = int(vals[0]) / 100 if vals else .2
                if nm in ('all stats', 'every buff', 'stats up'):
                    for k in ('atk', 'mag', 'def', 'mdef', 'spd'): sts[k] = round(1 + (v if vals else .15), 2)
                elif nm in ('random buff', 'a buff'): sts[['atk', 'mag', 'def', 'spd'][hash(rest) % 4]] = 1.2
                else: sts[STATK[nm]] = round(1 + v, 2)
            if sts:
                b = {'t': 'buff', 'to': whom, 'stats': sts}
                tm = re.search(r'for (\d+) turns', rest)
                if tm: b['turns'] = int(tm.group(1))
                if 'at night' in rest: b['night'] = True
                if 'per round passed' in rest: cond['wait'] = .1
                got.append(b)
        if re.search(r'^(all allies deal \+(\d+)%|next ally deals \+(\d+)%|next (shot|spell|hit|skill) (\+\d+%|is a critical)|grants self a vow)', q):
            v = re.search(r'\+(\d+)%', q); got.append({'t': 'next', 'v': int(v.group(1)) / 100 if v else .5, 'to': 'party' if 'all allies' in q else 'ally' if 'ally' in q else 'self', 'crit': 'critical' in q})
        if re.search(r'barrier|ward|the excess becomes', q):
            got.append({'t': 'barrier', 'to': 'ally' if 'one ally' in q else 'self' if 'self' in q else 'party', 'pct': .12 if 'small' in q else .2})
        if re.search(r'resistance|immunity|immune|ignores all damage|take no damage|takes? \d+% less damage|less damage|protects? all|raises a wall|guards all|cuts? .*damage|spends coins to cut', q):
            v = re.search(r'(\d+)% less', q)
            cut = 1 if re.search('immun|ignores all|no damage', q) else int(v.group(1)) / 100 if v else .3 if 'resist' not in q else .25
            tm = re.search(r'for (\d+) turns', q)
            got.append({'t': 'cut', 'v': cut, 'turns': int(tm.group(1)) if tm else 2, 'to': 'self' if re.search(r'^(you and|ignores)', q) and 'allies' not in q else 'party'})
        if re.search(r'evades? (all|every) attacks?|evasion \+(\d+)% for', q): got.append({'t': 'buff', 'to': 'self', 'stats': {'eva': 1.6}, 'turns': 2})
        if re.search(r'regen', q) and not any(g['t'] == 'regen' for g in got):
            tm = re.search(r'for (\d+) turns', q); v = re.search(r'regen (\d+)%', q)
            got.append({'t': 'regen', 'to': 'ally' if 'one ally' in q else 'self' if q.startswith('grants regen') else 'party', 'pct': int(v.group(1)) / 100 if v else .08, 'turns': int(tm.group(1)) if tm else 3})
        if re.search(r'\btaunts?\b|draws attacks|takes every hit|protects one ally|your monsters guard', q):
            tm = re.search(r'(\d+) turns?', q)
            got.append({'t': 'taunt', 'turns': int(tm.group(1)) if tm else 2, 'cover': bool(re.search('protects one|takes every hit|guard you', q))})
        if re.search(r'\bguard\b', q) and re.search('grants? (self|all allies)|guards all', q):
            got.append({'t': 'guard', 'to': 'party' if 'all allies' in q else 'self'})
        if re.search(r'extra turn|attacks twice|turns now|1 extra turn|strikes again next turn|acts? at once|act with priority|moves all allies up|grants one ally priority|acts with priority', q):
            got.append({'t': 'extra', 'to': 'party' if re.search('all allies|allies|every monster|all your monsters', q) else 'ally' if 'ally' in q else 'self'})
        if re.search(r'^(repeats|every ally repeats|echoes)', q): got.append({'t': 'repeat', 'half': 'half' in q, 'all': 'every ally' in q})
        if re.search(r'reflects?|blocks the next spell', q): got.append({'t': 'reflect', 'turns': 3 if 'for' in q else 1})
        if re.search(r'counter', q) and 'counters each' not in q: got.append({'t': 'counter'})
        if 'counters each' in q: got.append({'t': 'counter', 'all': True})
        if re.search(r'summons|calls a great golem|every monster evolves|they fight for you', q): got.append({'t': 'dmg', 'k': 'hit', 'ty': 'weapon', 'pow': pw('heavy', True, ult), 'to': 'all', 'pets': True}); notes.append('summon: one big strike')
        if re.search(r'uses? (one item|an item|a potion|3 items|a healing item)|turns (one|a) material into a potion|triggers (one|every) gear effect|equips a random gun', q):
            got.append({'t': 'heal', 'to': 'party' if re.search('all allies|every ally|two allies|3 items', q) else 'ally', 'pct': .3 if 'half' in q else .45}); notes.append('item use as a heal')
        m = re.match(r'^spends (\d+)% hp: next hit \+(\d+)%', q)
        if m: got.append({'t': 'hpcost', 'v': int(m.group(1)) / 100}); got.append({'t': 'next', 'v': int(m.group(2)) / 100, 'to': 'self', 'drain': True})
        if re.search(r'timed salvo|fires every gun effect|charged shot', q): got.append({'t': 'dmg', 'k': 'hit', 'ty': ['gun'], 'pow': pw('heavy', True, ult), 'to': 'all'})
        if re.search(r'time-of-day bonus|terrain bonus|dawn, noon and dusk|loot or shop boost', q): got.append({'t': 'buff', 'to': 'party', 'stats': {'atk': 1.15, 'mag': 1.15} if 'dusk' not in q else {'atk': 1.15, 'mag': 1.15, 'def': 1.15}}); notes.append('time/terrain bonus: party ATK/MAG +15%')
        if re.search(r'per round passed', q) and q.startswith('grants self'): got.append({'t': 'buff', 'to': 'self', 'stats': {'atk': 1.15}, 'turns': 3})
        if re.match(r'^deals (the element of today.s weather|two elements at once)', q): got.append({'t': 'dmg', 'k': 'magic' if mag else 'hit', 'ty': ['best'] if 'weather' in q else ['rnd2'], 'pow': pw('', False, ult), 'to': 'one'})
        m = re.match(r'^grants (mag|atk) (\+(\d+)%|up)$|^grants all stats up$', q)
        if m: got.append({'t': 'buff', 'to': 'party' if st and any(x.get('to') == 'party' for x in st) else 'self', 'stats': {m.group(1): round(1 + (int(m.group(3)) / 100 if m.group(3) else .2), 2)} if m.group(1) else {k: 1.15 for k in ('atk', 'mag', 'def', 'mdef', 'spd')}})
        m = re.match(r'^deals (\d+)% to all foes$', q)
        if m: got.append({'t': 'dmg', 'k': 'magic', 'ty': 'best', 'pow': .5, 'to': 'all'})
        if re.search(r'item an extra effect', q): got.append({'t': 'next', 'v': .3, 'to': 'self'}); notes.append('item effect: next action +30%')
        if re.search(r'changes weather', q): got.append({'t': 'buff', 'to': 'party', 'stats': {'mag': 1.1}}); notes.append('weather: party MAG +10%')
        if q == 'spends coins': notes.append('coins: none spent'); handled = True
        if re.match(r'^spends coins: all allies all stats \+(\d+)%', q): got.append({'t': 'buff', 'to': 'party', 'stats': {k: 1.2 for k in ('atk', 'mag', 'def', 'mdef', 'spd')}, 'turns': 3})
        if q == 'every monster acts': got.append({'t': 'dmg', 'k': 'hit', 'ty': 'weapon', 'pow': .8, 'to': 'all', 'pets': True})
        if q == 'each grants an ally a buff': got.append({'t': 'buff', 'to': 'party', 'stats': {'atk': 1.1, 'def': 1.1}})
        if re.search(r'rewinds', q): got.append({'t': 'heal', 'to': 'party', 'pct': .3})
        if re.search(r'changes? the (battle )?(weather|terrain)|sings a new weather', q): got.append({'t': 'buff', 'to': 'party', 'stats': {'atk': 1.1, 'mag': 1.1}}); notes.append('weather: party ATK/MAG +10%')
        if re.search(r'delays? (the next hit|all damage)|next damage arrives', q): got.append({'t': 'cut', 'v': .5, 'turns': 2, 'to': 'ally' if 'one ally' in q else 'party'})
        m = re.match(r'^spends? (all|a) chimes?: (.*)', q)
        if m:
            rest = m.group(2); sts = {}
            for nm in re.findall(r'\b(atk|mag|def|mdef|spd|all stats)\b', rest):
                for k in (['atk', 'mag', 'def', 'mdef', 'spd'] if nm == 'all stats' else [nm]): sts[k] = 1 + (pct(rest) if pct(rest) else .1)
            got.append({'t': 'chimes', 'all': m.group(1) == 'all', 'stats': sts or None, 'extra': 'extra turn' in rest})
        if re.search(r'^\+1 faith|faith each|^\+1 chime', q):
            got.append({'t': 'meta', 'k': 'faith' if 'faith' in q else 'chimes', 'n': 1})
        if re.search(r'bond \+1|faith|chime|star-sign|blessing|lowers one shop', q) and not got: got.append({'t': 'buff', 'to': 'pets' if re.search('monster|bond|star', q) else 'party', 'stats': {'atk': 1.1, 'def': 1.1}}); notes.append(q + ': small buff')
        if re.search(r'^(cannot be (pushed|moved)|all succeed|it skips 1 later|skips next turn|most to the lowest|weaker than|\+\d+% (while|on|per)|pushes each back)', q) or q in ('find an item',):
            notes.append('minor: ' + q); continue
        if got: st += got
        elif not handled:
            report.append(desc + '  ::  ' + p)
    if not st:
        report.append(desc + '  ::  (nothing)')
    # the skill's menu target, from the steps
    def tgt():
        for s in st:
            if s['t'] in ('dmg', 'st', 'shred', 'debuff', 'mark', 'finish', 'steal', 'stun', 'reveal', 'burst', 'push', 'seal'):
                return 'all' if s.get('to') in ('all', 'rnd') or s.get('pets') and s.get('to') != 'one' else 'one'
        for s in st:
            if s.get('to') == 'ally': return 'ally'
            if s.get('to') in ('party', 'pets'): return 'party'
        return 'self'
    return st, tgt(), cond, notes


def kind_of(st):
    for s in st:
        if s['t'] == 'dmg': return s['k']
    for s in st:
        if s['t'] in ('heal', 'regen'): return 'heal'
        if s['t'] in ('st',): return 'status'
    return 'buff'


def sp_of(st, ult, to):
    if ult: return 40
    p = sum(s.get('pow', 0) * s.get('hits', 1) for s in st if s['t'] == 'dmg') * (1.8 if to == 'all' else 1)
    extra = sum(3 for s in st if s['t'] in ('st', 'shred', 'buff', 'debuff', 'mark', 'regen', 'barrier', 'cut', 'taunt', 'extra', 'reveal', 'steal', 'cure'))
    heal = sum(10 for s in st if s['t'] == 'heal') * (1.5 if to == 'party' else 1)
    return int(max(6, min(34, round(4 + p * 4.5 + extra + heal))))


def slug(k): return k.replace('|', '_').lower()


skills, passives, names = {}, {}, {}
for key, h in H.items():
    a, b = key.split('|')
    cls = [c for c in {C[a].get('job'), C[b].get('job')} if c]
    for i, (nm, ds) in enumerate(h['s'] + [h['u']] if False else [tuple(h['s'][0]), tuple(h['s'][1]), tuple(h['u'])]):
        ult = i == 2
        st, to, cond, notes = steps_for(ds, h, key, ult)
        sid = 'hy_' + slug(key) + '_' + ('u' if ult else str(i + 1))
        sk = {'name': nm.replace('\u2019', "'"), 'kind': kind_of(st), 'sp': sp_of(st, ult, to), 'to': to, 'd': ds.replace('\u2019', "'"), 'hy': 1, 'a': st}
        dm = [s for s in st if s['t'] == 'dmg']
        if dm:
            sk['pow'] = dm[0]['pow']
            ty = dm[0]['ty']; sk['type'] = ty if isinstance(ty, str) else ','.join(t for t in ty if not t.startswith('rnd') and t != 'best') or ('weapon' if ty == 'weapon' else 'best')
            if sk['type'] == 'weapon': sk['type'] = ''
        if cond: sk['cond'] = cond
        if ult: sk['ult'] = 1
        if notes: approx.append(sid + ' ' + nm + ': ' + '; '.join(notes))
        skills[sid] = sk
    names[key] = h['name']
json.dump(skills, open('/home/claude/stage2/hy_skills.json', 'w'), separators=(',', ':'))
print(len(skills), 'skills;', len(report), 'clauses not understood;', len(approx), 'approximated')
open('/home/claude/stage2/hy_report.txt', 'w').write('\n'.join(report) + '\n\n--- approximated ---\n' + '\n'.join(approx))
