"""Hybrid passives and signatures -> hooks for hybrids45.js. Writes hy_passives.json and a report."""
import json, re
D = json.load(open('/home/claude/stage2/ctdata.json'))
H = D['hybrids']
EL = {'fire': 'fire', 'ice': 'ice', 'thunder': 'thunder', 'wind': 'wind', 'water': 'ice', 'earth': 'earth', 'light': 'light', 'holy': 'light', 'dark': 'dark'}
ELRX = r'(fire|ice|thunder|wind|water|earth|light|holy|dark)'
STAT = {'hp': 'hp', 'sp': 'sp', 'atk': 'atk', 'mag': 'mag', 'def': 'def', 'mdef': 'mdef', 'spd': 'spd', 'accuracy': 'dex', 'dex': 'dex'}
WPN = {'bow': 'bow', 'arrow': 'bow', 'arrows': 'bow', 'gun': 'gun', 'shot': 'gun', 'shots': 'gun', 'sword': 'sword', 'hammer': 'hammer', 'fist': 'fist', 'dagger': 'dagger', 'spear': 'spear'}
report, inert = [], []

WHEN = [(r'at night|night |nightly', 'night'), (r'in round 1|on turn 1|round 1 ', 'r1'), (r'while guarding|while you guard', 'guard'),
        (r'below half hp', 'low'), (r'\bin rain\b|rain ', 'rain'), (r'storm', 'storm'), (r'on streak days|streak day', 'streak'),
        (r'after a (2 km )?(real )?trip', 'trip'), (r'after a (1 km )?walk|after an? walk|on foot', 'walk'),
        (r'per km walked', 'km'), (r'while your pet is up', 'pet'), (r'full moon', 'full'), (r'new moon', 'new'),
        (r'while a vow is held|vow', 'vow'),
        (r'revisit|returning to a place|first visited long ago', 'revisit'),
        (r'in new places|places visited for the first time|in a new place|first battle in a new place|new-place|new places', 'newplace'),
        (r'near saved places|at saved places|saved-place|near home|saved place', 'saved'),
        (r'after 6 hours|after rest|resting', 'still6'), (r'after 2 hours still|2 hours', 'still2'), (r'hours? still|stay put|staying put|stillness|while still|still\b', 'still1'),
        (r'forest or desert|sand or forest', 'forestsand'), (r'forest', 'forest'), (r'desert|sand', 'sand'), (r'high ground|mountain', 'high'), (r'rocky ground|rocky', 'rock'),
        (r'holy ground', 'holy'), (r'river|water', 'water'), (r'in towns?\b', 'town'),
        (r'solstice|equinox', 'solstice'), (r'weather|tide', 'weather'), (r'terrain|ground', 'terrain'),
        (r'chime|faith|blood|star beam', 'meta')]
LIVE_W = {'night', 'r1', 'guard', 'low', 'rain', 'storm', 'streak', 'trip', 'walk', 'km', 'pet', 'full', 'new', 'vow', 'revisit', 'newplace', 'saved', 'still6', 'still2', 'still1',
          'forestsand', 'forest', 'sand', 'high', 'rock', 'holy', 'water', 'town', 'solstice', 'weather', 'terrain', None}
PER = [(r'per hour still', 'still'), (r'per new place', 'newweek'), (r'per km walked', 'km'), (r'per chime', 'chime'), (r'per town found|each new town found|per town', 'towns'),
       (r'per streak day|each day of your visit streak|per day in a row', 'streak'), (r'each round|per round|each turn they wait|each turn it waits', 'round'), (r'per foe defeated|each foe defeated', 'kills')]


def per(q):
    for rx, p in PER:
        if re.search(rx, q): return p
    return None


def when(q):
    for rx, w in WHEN:
        if re.search(rx, q): return w
    return None


def pct(q, i=0):
    v = re.findall(r'(\d+)\s*%', q)
    return int(v[i]) / 100 if len(v) > i else None


def parse(desc):
    d = desc.replace('\u2019', "'").replace('\u2212', '-').strip().rstrip('.')
    out = []
    for p in [x.strip() for x in re.split(r'\.\s+|;\s*', d) if x.strip()]:
        q = p.lower()
        w = when(q)
        v = pct(q)
        got = []
        m = re.match(r'^(hp and sp|hp|sp|atk|mag|def|mdef|spd|accuracy|dex) (\+|-)(\d+)%', q)
        if m:
            ks = ['hp', 'sp'] if m.group(1) == 'hp and sp' else [STAT[m.group(1)]]
            for k in ks: got.append({'t': 'stat', 'k': k, 'v': int(m.group(3)) / 100 * (1 if m.group(2) == '+' else -1), 'w': w,
                                     'each': bool(re.search(r'each round|per km|per chime', q)), 'cap': pct(q, 1)})
        m = re.match(r'^(monster|pet|golem) (stats|hp|def|mdef|spd|atk) \+(\d+)%', q)
        if m: got.append({'t': 'petstat', 'k': m.group(2), 'v': int(m.group(3)) / 100, 'w': w})
        if re.match(r'^evasion \+\d+%', q): got.append({'t': 'eva', 'v': v, 'w': w})
        if re.match(r'^(critical chance|criticals) \+\d+%|critical rate \+\d+%|full moon: criticals', q) or re.search(r'critical rate \+(\d+)%', q):
            got.append({'t': 'crit', 'v': pct(q, 0) if 'critical rate' not in q else int(re.search(r'critical rate \+(\d+)%', q).group(1)) / 100,
                        'w': 'full' if 'full moon' in q else w, 'f': 'basic' if 'basic attack' in q else None})
        if re.match(r'^(critical damage|first-shot critical damage|melee criticals.*) \+\d+%', q): got.append({'t': 'critdmg', 'v': v, 'w': w})
        m = re.match(r'^' + ELRX + r' damage \+(\d+)%', q)
        if m: got.append({'t': 'dmg', 'v': int(m.group(2)) / 100, 'el': EL[m.group(1)], 'w': w})
        m = re.match(r'^' + ELRX + r' resistance$', q)
        if m: got.append({'t': 'res', 'el': EL[m.group(1)]})
        m = re.match(r'^(gun|bow|sword|hammer|fist|dagger|spear|pet strikes|hawk|free shots|elemental shots|splash|song splash|shield shred|salvo|echo|rune|poison|time bomb spells|melee|round 1 shots|terrain arrows|night atk|hidden first-hit|marked foe|echo strikes|stored blood strikes)( damage| atk| strikes| bonus)? (deal )?\+(\d+)%', q)
        if m:
            k = m.group(1); f = {}
            if k in WPN: f['wpn'] = WPN[k]
            elif k in ('free shots', 'round 1 shots', 'elemental shots', 'salvo'): f['wpn'] = 'gun'
            elif k in ('pet strikes', 'hawk'): f['pet'] = True
            elif k == 'poison': f['poison'] = True
            elif k == 'marked foe': f['marked'] = True
            elif k == 'hidden first-hit': f['first'] = True
            elif k == 'night atk': w = 'night'
            elif k == 'terrain arrows': f['wpn'] = 'bow'
            if 'round 1' in k: w = 'r1'
            got.append(dict({'t': 'dmg', 'v': int(m.group(4)) / 100, 'w': w}, **f))
        if re.match(r'^poisoned foes take \+\d+%', q): got.append({'t': 'dmg', 'v': v, 'poison': True})
        if re.search(r'^(healing|heals|party heal|song heal|guard healing|faith heal(ing)?|full-moon healing|healing received|rain healing|far-lands healing|potion healing|herb potions|item healing|item effect bonus|item effects in battle|potions restore) .*\+?\d+%|heals grow with the moon|item healing \+', q):
            got.append({'t': 'heal', 'v': v or .1, 'w': 'full' if 'moon' in q else w, 'item': bool(re.search('potion|item|herb', q))})
        if re.search(r'^(drain|spell drain|party drain heal|rain drain|rest drain bonus|first-hit drain) \+\d+%|absorb (\d+)% as hp|drain heals more', q):
            got.append({'t': 'drain', 'v': pct(q) or .1, 'w': w})
        if re.search(r'^(status chance|charm chance|trap stun chance|gear effect chance) \+\d+%|spells (inflict|have a)', q): got.append({'t': 'stchance', 'v': v or .1})
        if re.search(r'^(ailment resistance|poison resistance|stun and slow resistance|grants (stun|slow) resistance|shrugs off)', q): got.append({'t': 'stres', 'v': v or .5})
        if re.search(r'(endures one lethal blow|last stand)', q) and not re.search('restores', q): got.append({'t': 'endure', 'refined': 'refined' in q})
        if re.search(r'last stand restores', q): got.append({'t': 'endure', 'heal': v})
        if re.search(r'counter', q): got.append({'t': 'counter', 'v': v or .25 if 'deal' not in q else .25, 'guard': 'guard' in q, 'boost': v if 'deal' in q else None})
        if re.search(r'takes? the hit for any ally|guard monsters below half|takes half of the spell damage|shoots \(\d+% power\) any foe that attacks a protected', q): got.append({'t': 'cover'})
        if re.search(r'(take|takes|damage taken) (-?\d+%|\d+% less)|damage cut|protected allies take', q): got.append({'t': 'taken', 'v': -(v or .1) if v and v > 0 else -.1, 'w': w, 'pets': 'monsters' in q, 'ally': 'protected' in q})
        if re.search(r'^(regen|pet regen|still regen|forged armour regen|party regen|party heals|pets restore|restores \d+% hp each turn)', q) or re.search(r'restore (\d+)% hp each turn', q):
            got.append({'t': 'regen', 'v': .03 if not v or v > .2 else v, 'pets': bool(re.search('pet', q)), 'party': 'party' in q, 'w': w})
        if re.search(r'every (third|3rd|2nd|4th) (basic attack|turn|hit|shot)|every 3 hits|fires? a free shot|your pet strikes with you', q):
            n = 3 if re.search('third|3rd|every 3', q) else 2 if '2nd' in q else 4 if '4th' in q else 1
            got.append({'t': 'proc', 'n': n, 'pet': 'pet' in q, 'heal': 'restores' in q, 'buff': 'atk +' in q, 'all': 'all foes' in q})
        if re.search(r'(skills|spells|hammer skills|gun skills|songs|healing skills|healing sp cost|spell sp cost) (cost|-)\s*(\d+)%? ?(less)?|cost (\d+)% less', q):
            f = 'magic' if 'spell' in q else 'heal' if 'heal' in q else 'gun' if 'gun' in q else 'hammer' if 'hammer' in q else None
            got.append({'t': 'spcost', 'v': pct(q) or .1, 'f': f, 'w': w})
        if re.search(r'first skill each battle costs 0 sp', q): got.append({'t': 'firstfree'})
        if re.search(r'^(shop prices|on-foot shop discount|turn price) -?\d+%|shop prices -', q) or 'shop prices' in q: got.append({'t': 'shop', 'v': pct(q) or .05})
        if re.search(r'^(sale prices|shop sale prices) \+', q): got.append({'t': 'sell', 'v': v})
        if re.search(r'^(coins found|coin drops|battle coins|quest rewards) \+', q): got.append({'t': 'coins', 'v': v})
        if re.search(r'^(item drops|rare steal chance|material finds|reagent finds|ore and gem finds|rare ore chance|first battle in a new place: rare drop)', q): got.append({'t': 'drops', 'v': v or .1})
        if re.search(r'^(steal chance|steal heal|turn steal|under a new moon, steals always)', q): got.append({'t': 'steal', 'v': 1 if 'always' in q else v or .1, 'w': 'new' if 'new moon' in q else w})
        if re.search(r'^(seal chance|new-species seal bonus) \+', q): got.append({'t': 'seal', 'v': v})
        if re.search(r'^(monster exp|resting monster exp|walk bond|monster exp \+)', q): got.append({'t': 'exp', 'v': v})
        if re.search(r'ignores (\d+)% def|new moon: ignores', q): got.append({'t': 'pierce', 'v': pct(q, 1) if 'new moon' in q else v, 'w': 'new' if 'new moon' in q else w})
        if re.search(r'shreds? 1 extra shield|shield shred on shots \+1|runes shred|hawk strikes shred|forged element arrows shred|element sword hits shred|shots carry .* shred', q): got.append({'t': 'shred', 'n': 1})
        if re.search(r'acts? first|with priority|songs bring every ally', q): got.append({'t': 'prio', 'w': 'newplace' if 'new place' in q else 'r1' if 'turn 1' in q else w, 'pets': 'pets' in q})
        if re.search(r'never miss', q): got.append({'t': 'sure', 'f': 'gun' if 'shot' in q else None})
        if re.search(r'first hit (each battle )?is a (sure )?critical|the first hit is a sure critical|one perfect shot', q): got.append({'t': 'firstcrit', 'drain': 'absorb' in q})
        if re.search(r'finish(es|ing)? foes? below (\d+)%|finishing threshold', q): got.append({'t': 'finish', 'v': v or .1})
        if re.search(r'finishing a foe restores (\d+)% sp', q): got.append({'t': 'killsp', 'v': v})
        if re.search(r'restores 3 sp when hit by a spell|sword hits restore 2 sp|spells blocked restore', q): got.append({'t': 'spgain', 'v': 3 if '3 sp' in q else 2})
        if re.search(r'splash (\d+)%|(\d+)% splash', q): got.append({'t': 'splash', 'v': v, 'f': 'gun' if 'shot' in q else 'melee' if 'melee' in q else None})
        if re.search(r'hammer blows ring out|each hit lowers foe def', q): got.append({'t': 'defdown', 'v': v})
        if re.search(r'(allies deal \+(\d+)% after your skill|party gains atk|party spd|next-ally bonus|whole guild charges)', q): got.append({'t': 'rally', 'v': v or .1})
        if re.search(r'healing past full hp becomes a shield|overheal barrier|healing items also add a shield|the excess becomes', q): got.append({'t': 'overheal'})
        if re.search(r'potions heal again|second heal at', q): got.append({'t': 'heal', 'v': .25, 'item': True})
        if re.search(r'items you use spread|spread items|item spread|carry 2 more potions|items used in battle \+1', q): got.append({'t': 'heal', 'v': .15, 'item': True})
        if re.search(r'revive', q) and re.search(r'pet|songs|streak', q): got.append({'t': 'revive', 'pet': 'pet' in q})
        if re.search(r'steals? (also|reveal|find|rare)|sees every foe|every steal also', q): got.append({'t': 'steal', 'v': .1})
        if re.search(r'poison stacks|poison lasts|poisons and slows every foe|spells inflict a random', q): got.append({'t': 'stchance', 'v': .1})
        if re.search(r'taunt (lasts|draws)|marks last|reveal effects|songs last|weather lasts|stone wall lasts|town song|blessing lasts|night blessing|buff items last|party atk bonus lasts', q): got.append({'t': 'longer', 'v': 1})
        m = re.match(r'^(all allies|party) (atk|mag|spd|def|mdef) \+(\d+)%', q)
        if m and not got: got.append({'t': 'stat', 'k': m.group(2), 'v': int(m.group(3)) / 100, 'party': True, 'w': w})
        if re.match(r'^all stats \+(\d+)%', q) and not got:
            for k in ('atk', 'mag', 'def', 'mdef', 'spd'): got.append({'t': 'stat', 'k': k, 'v': v, 'w': w})
        m = re.match(r'^at night: (.*)', q)
        if m and not got:
            for k, n in re.findall(r'(atk|mag|spd|def|mdef) \+(\d+)%', m.group(1)): got.append({'t': 'stat', 'k': k, 'v': int(n) / 100, 'w': 'night'})
        if not got and re.search(r'(damage|\+\d+%) (vs|against|to) (poisoned|bleeding|bosses|beasts|armou?red|broken|revealed|ghosts|undead)|(beasts|broken foes|bosses) take|damage to (beasts|armou?red)', q):
            f = 'poison' if 'poison' in q else 'boss' if 'boss' in q else 'broken' if 'broken' in q else 'beast' if 'beast' in q else 'any'
            got.append({'t': 'dmg', 'v': v or .1, 'vs': f})
        if not got and re.search(r'draws attacks|battle cry', q):
            got.append({'t': 'taunt'})
            dv = re.search(r'def \+(\d+)%', q)
            if dv: got.append({'t': 'stat', 'k': 'def', 'v': int(dv.group(1)) / 100, 'party': True})
        if not got and re.search(r'^(arrows|bullets|shots|basic attacks|spells|melee) (inflict|absorb|mark|deal|take|strike again|carry)', q):
            wp = 'bow' if 'arrow' in q else 'gun' if re.search('bullet|shot', q) else None
            if 'inflict' in q: got.append({'t': 'onhit', 'st': re.search(r'(poison|slow|blind|charm|stun)', q).group(1), 'wpn': wp, 'ch': .25})
            elif 'absorb' in q: got.append({'t': 'drain', 'v': .15, 'wpn': wp})
            elif 'mark' in q: got.append({'t': 'onhit', 'mark': .15, 'wpn': wp})
            else: got.append({'t': 'dmg', 'v': .1, 'wpn': wp})
        if not got and re.search(r'^(a hawk strikes|a gale strikes|calls dragon fire|casts two elements|calls meteors|at night, every 3rd arrow|comet arrow|arrows strike again)', q):
            got.append({'t': 'proc', 'n': 3, 'all': bool(re.search('every foe|all foes', q))})
        if not got and re.search(r'each foe defeated: atk', q): got.append({'t': 'killatk', 'v': v})
        if not got and re.search(r'each hit taken hardens', q): got.append({'t': 'hitdef', 'v': v, 'cap': pct(q, 1)})
        if not got and re.search(r'drain (also restores|heals the whole party|heals allies)', q): got.append({'t': 'drain', 'v': .1, 'party': 'party' in q or 'allies' in q})
        if not got and re.search(r'dodges? (restore|may steal)', q): got.append({'t': 'eva', 'v': .03})
        if not got and re.search(r'soothing song|clears the party|ailment cleanse', q): got.append({'t': 'cleanse'})
        if not got and re.search(r'fallen monster revives|pet revive', q): got.append({'t': 'revive', 'pet': True})
        if not got and re.search(r'buff duration|lasts? \d+ turns? longer|\+1 turn', q): got.append({'t': 'longer', 'v': 1})
        if not got and re.search(r'^exp \+', q): got.append({'t': 'exp', 'v': v})
        if not got and re.search(r'^(bounty|bounties|coin|coins)', q) and not re.search('chime|faith|saved|hour', q): got.append({'t': 'coins', 'v': v or .1})
        if not got and re.search(r'^(ailment|blind or charm|charm) (chance|lasts)|ailments on foes', q): got.append({'t': 'stchance', 'v': v or .1})
        if not got and re.search(r'^(barrier strength|crystal potions|brew|coin heal|coin soak)', q) and 'cap' not in q and 'sale' not in q: got.append({'t': 'heal', 'v': v or .1, 'item': True})
        if not got and v and re.search(r'^(bomb|dragon fire|dual-cast|delayed spell|chant|all-foe shots|earth spells|blessed gear|critical poison)', q) and 'streak' not in q:
            got.append({'t': 'dmg', 'v': v, 'w': w})
        if not got and re.search(r'first (strike|attack|shot) each battle is a critical|first shot each battle is a critical', q): got.append({'t': 'firstcrit', 'w': w})
        if not got and re.search(r'sets traps|a foe that attacks you may be stunned', q): got.append({'t': 'counter', 'v': .15, 'st': 'stun'})
        if not got and re.search(r'marked (target|foe) takes \+(\d+)%', q): got.append({'t': 'dmg', 'v': v, 'marked': True})
        if not got and re.search(r'songs heal the party (\d+)%', q): got.append({'t': 'regen', 'v': v, 'party': True})
        if not got and re.search(r'^weapon atk \+(\d+)% after a walk', q): got.append({'t': 'stat', 'k': 'atk', 'v': v, 'w': 'walk'})
        if not got and re.search(r'(water|ice) spells deal up to \+(\d+)%', q): got.append({'t': 'dmg', 'v': v, 'el': 'ice', 'w': 'full'})
        if not got and re.search(r'drain heal|drain also|drained back|blocked drain|drain arrows|in rain, drain', q): got.append({'t': 'drain', 'v': .1, 'w': w if w in ('rain', 'streak') else None, 'party': 'all' in q or 'allies' in q})
        if not got and re.search(r'km walked today gives (\d+) sp', q): got.append({'t': 'spstart', 'v': 10, 'cap': 50})
        if not got and re.search(r'each km walked sharpens gear', q): got.append({'t': 'stat', 'k': 'atk', 'v': .05, 'w': 'km', 'cap': .15})
        if not got and re.search(r'light (arrows|shots) (heal|restore)|light damage protects', q): got.append({'t': 'lightheal', 'v': .1})
        if not got and re.search(r'damage taken lands on your next turn|delayed damage -|damage taken in new places', q): got.append({'t': 'taken', 'v': -.05 if 'delayed' in q else -.1, 'w': 'newplace' if 'new places' in q else None})
        if not got and re.search(r'guard (reflects|also heals)|free shots while guarding|hardening also|escort bonus|refined armour def', q): got.append({'t': 'taken', 'v': -.05, 'w': 'guard' if 'guard' in q else None})
        if not got and re.search(r'poison burst|def shred \+', q): got.append({'t': 'dmg', 'v': v or .05, 'poison': 'poison' in q})
        if not got:
            for rx, fn in REAL:
                if re.search(rx, q):
                    got = [x for x in fn(q, v) if x is not None]
                    if got: break
        if not got:
            out.append({'t': 'note'})
            inert.append(p)
            continue
        pp = per(q)
        for g in got:
            if pp and g.get('v') and g['t'] in ('stat', 'dmg', 'heal', 'taken', 'crit', 'eva', 'drain'):
                g['per'] = pp; g['cap'] = pct(q, 1) or g.get('cap')
                if g.get('w') in ('still1', 'km'): g['w'] = None
            g = {k: x for k, x in g.items() if x not in (None, False)}
            if g.get('w') == 'meta': g.pop('w')
            if g.get('w') and g['w'] not in LIVE_W: inert.append(p + '  [needs ' + g['w'] + ']'); g['w'] = 'never'
            out.append(g)
    return out


# ---- v0.45 real-life systems: one rule per kind of passive that waits on them ----
REAL = [
 (r'refined gear gives (\d+)% more refine bonus', lambda q, v: [{'t': 'srv', 'k': 'refineBonus', 'v': v}]),
 (r'crit by full moon, def shred by new moon', lambda q, v: [{'t': 'crit', 'v': .05, 'w': 'full'}, {'t': 'pierce', 'v': .05, 'w': 'new'}]),
 (r'shows the moon phase bonus', lambda q, v: [{'t': 'crit', 'v': .03, 'w': 'full'}]),
 (r'battle-round bonuses start from round 2', lambda q, v: [{'t': 'stat', 'k': 'atk', 'v': .03, 'per': 'round', 'cap': .09}]),
 (r'each hour still adds \+(\d+)% to your first skill', lambda q, v: [{'t': 'firstskill', 'v': v, 'per': 'still', 'cap': pct(q, 1)}]),
 (r'first shot deals \+(\d+)% per hour still', lambda q, v: [{'t': 'firstskill', 'v': v, 'per': 'still', 'cap': pct(q, 1)}]),
 (r'patient-shot cap|waiting bonus cap|stillness bonus', lambda q, v: [{'t': 'firstskill', 'v': .05}]),
 (r'visiting a saved place grants a vow', lambda q, v: [{'t': 'vow', 'v': pct(q) or .3}]),
 (r'using a healing item also grants you guard|using an item keeps your guard', lambda q, v: [{'t': 'itemguard'}]),
 (r'ally bonus after your skill|next-ally bonus|each arrow plays a note', lambda q, v: [{'t': 'rally', 'v': v or .05}]),
 (r'armou?r hardening stacks faster|hardening also grants', lambda q, v: [{'t': 'hitdef', 'v': .03, 'cap': .3}]),
 (r'free shot limit|bunker bonus|sharpen stacks|switching bonus|route bonus', lambda q, v: [{'t': 'dmg', 'v': .05}]),
 (r'block drain|blocked drain', lambda q, v: [{'t': 'drain', 'v': .1, 'guard': True}]),
 (r'saved-place bonus also gives mdef|sanctuary', lambda q, v: [{'t': 'stat', 'k': 'mdef', 'v': .1, 'w': 'saved'}]),
 (r'saved-place bonus \+(\d+)%', lambda q, v: [{'t': 'stat', 'k': 'def', 'v': v, 'w': 'saved'}]),
 (r'item barriers|potions also grant resistance', lambda q, v: [{'t': 'itembar', 'v': v or .1}]),
 (r'shells every foe', lambda q, v: [{'t': 'opener', 'def': .9}]),
 (r'(\w+) and (\w+) runes on every foe', lambda q, v: [{'t': 'runes', 'els': [x for x in re.findall(r'(fire|ice|thunder|wind|light|dark)', q)]}]),
 (r'rune effects|rune damage', lambda q, v: [{'t': 'dmg', 'v': v or .1, 'rune': True}]),
 (r'your bow takes on the element of the last gear you forged', lambda q, v: [{'t': 'forgedel'}]),
 (r'rare ore in new places', lambda q, v: [{'t': 'srv', 'k': 'winore', 'v': 1, 'w': 'newplace'}, {'t': 'srv', 'k': 'forgeBonus', 'v': .1, 'w': 'newplace'}]),
 (r'rare ore bonus on forged gear|rare ore chance', lambda q, v: [{'t': 'srv', 'k': 'forgeBonus', 'v': v or .1}]),
 (r'refine cost -?(\d+)%|refining costs (\d+)% less', lambda q, v: [{'t': 'srv', 'k': 'refineCost', 'v': v, 'w': when(q)}] + ([{'t': 'srv', 'k': 'sell', 'v': .1}] if 'sells for more' in q else [])),
 (r'gear forged at night gets a star element', lambda q, v: [{'t': 'srv', 'k': 'forgeElem', 'v': 1, 'w': 'night'}]),
 (r'(great-success|great success)( chance| forging)? \+(\d+)%|refine great-success', lambda q, v: [{'t': 'srv', 'k': 'forgeGreat', 'v': v, 'w': when(q)}]),
 (r'star-element gear effects|terrain gear bonus|terrain bonus on forged gear|gear effects \+|blessed gear effects|celestial', lambda q, v: [{'t': 'gear', 'v': v or .1}]),
 (r'gear forged in matching real terrain', lambda q, v: [{'t': 'srv', 'k': 'forgeTerrain', 'v': 1, 'w': 'terrain'}]),
 (r'terrain ore drops|finds ore and gems after battles', lambda q, v: [{'t': 'srv', 'k': 'winore', 'v': 1, 'w': 'terrain' if 'terrain' in q else None}]),
 (r'gear effects trigger', lambda q, v: [{'t': 'gear', 'v': .15}]),
 (r'forging while still', lambda q, v: [{'t': 'srv', 'k': 'forgeGreat', 'v': .1, 'w': 'still1'}]),
 (r'refine success \+(\d+)%', lambda q, v: [{'t': 'srv', 'k': 'refineOk', 'v': v}]),
 (r'armor you forge grants (\d+)% hp regen', lambda q, v: [{'t': 'srv', 'k': 'forgeRegen', 'v': v}]),
 (r'gear forged on a streak day gets a blessed effect', lambda q, v: [{'t': 'srv', 'k': 'forgeBless', 'v': 1, 'w': 'streak'}]),
 (r'turns spare materials into potions|transmute', lambda q, v: [{'t': 'srv', 'k': 'winpotion', 'v': 1}]),
 (r'forges a golem pet that guards you', lambda q, v: [{'t': 'golem'}]),
 (r'golem acts twice|golem (stats|def)', lambda q, v: [{'t': 'golem', 'v': .2}]),
 (r"reveals (marked foes. drops|undead weaknesses|monster species stats|the next foe action)|shows the next foe action|shows the terrain", lambda q, v: [{'t': 'reveal', 'undead': 'undead' in q}]),
 (r'each shot adds faith', lambda q, v: [{'t': 'faith', 'heal': .15}]),
 (r'faith heal|faith healing|faith gain|at 5 faith, also restores (\d+)% sp', lambda q, v: [{'t': 'faith', 'v': .05, 'sp': .1 if 'sp' in q else None}]),
 (r'staying at a saved place builds faith', lambda q, v: [{'t': 'faithrest'}]),
 (r'carry (\d+) more (bombs|potions?)|items used in battle \+1|free potion every', lambda q, v: [{'t': 'srv', 'k': 'winpotion', 'v': 1, 'w': 'still1' if 'still' in q else None}]),
 (r'your gun gains a random special effect|random gun effects', lambda q, v: [{'t': 'gunfx', 'v': .1 if 'stronger' in q else 0}]),
 (r'new-place first strike also grants evasion', lambda q, v: [{'t': 'eva', 'v': .1, 'w': 'newplace'}]),
 (r'drop rolls? \+1|\+1 drop roll|battles in new places drop one extra|better steals after a 2 km trip', lambda q, v: [{'t': 'srv', 'k': 'drops', 'v': .1, 'w': 'trip' if 'trip' in q else 'newplace' if 'new place' in q else None}]),
 (r'distance (walked )?(in new places|at night)|night distance|new places found at night|new-place count|walking between two saved places|walking and resting|walking heal cap|walk sp cap|distance in new', lambda q, v: [{'t': 'walkx', 'v': v or .1}]),
 (r'drain vs new kinds', lambda q, v: [{'t': 'drain', 'v': .1}]),
 (r'spells hit one extra foe|extra-foe spells', lambda q, v: [{'t': 'splash', 'v': .3, 'f': 'magic', 'w': 'newplace'}]),
 (r'(best )?terrain bonus(es)? \+(\d+)%|terrain bonus lasts|gains the terrain bonus|tide bonus|time bonuses|solstice bonus|holy ground bonus|native monster bonus', lambda q, v: [{'t': 'stat', 'k': 'atk', 'v': v or .05, 'w': 'terrain'}, {'t': 'stat', 'k': 'mag', 'v': v or .05, 'w': 'terrain'}]),
 (r'returning to a place first visited long ago gives a chime|revisit chimes', lambda q, v: [{'t': 'chimegain', 'on': 'revisit'}]),
 (r'hours still reveal where rare monsters', lambda q, v: [{'t': 'srv', 'k': 'drops', 'v': .1, 'w': 'still1'}]),
 (r'doubles quest rewards|quest rewards', lambda q, v: [{'t': 'srv', 'k': 'quest', 'v': .5 if 'double' in q else v or .1, 'w': 'newplace' if 'new place' in q else None}]),
 (r'rare herbs|recipe unlocks|gathers 1 free potion ingredient|forage potions|herb', lambda q, v: [{'t': 'srv', 'k': 'winherb', 'v': 1, 'w': 'newplace' if 'new place' in q else 'walk' if 'walk' in q else None}]),
 (r'seal chance on monsters you do not have', lambda q, v: [{'t': 'seal', 'v': v}]),
 (r'songs grow stronger with each new town|songs \+(\d+)% per town', lambda q, v: [{'t': 'heal', 'v': v if v and v < .1 else .05, 'per': 'towns', 'cap': .3}, {'t': 'dmg', 'v': .05, 'per': 'towns', 'cap': .3}]),
 (r'lore bonus cap', lambda q, v: [{'t': 'dmg', 'v': .05}]),
 (r'walking at night stores blood', lambda q, v: [{'t': 'blood'}]),
 (r'stored blood strikes', lambda q, v: [{'t': 'blood', 'n': 1}]),
 (r'each alarm trip gives 1 extra chime', lambda q, v: [{'t': 'chimegain', 'on': 'trip'}, {'t': 'stat', 'k': 'atk', 'v': pct(q) or .03, 'per': 'chime', 'cap': .3}]),
 (r'(spd|atk) \+(\d+)% per chime|chime (atk )?bonus \+(\d+)% per chime', lambda q, v: [{'t': 'stat', 'k': 'spd' if 'spd' in q else 'atk', 'v': v, 'per': 'chime', 'cap': .5}]),
 (r'your lead monster gains bond|alarm trips give your monsters bond|alarm-trip bond|monsters native to the terrain|star sign|star-sign', lambda q, v: [{'t': 'petstat', 'k': 'stats', 'v': v or .05}]),
 (r'shops you reach on foot are (\d+)% cheaper|on-foot shop discount|saved-place discount|daily star reading|daily boost', lambda q, v: [{'t': 'shop', 'v': v or .05}]),
 (r"steals a foe.s next turn and gives it to an ally", lambda q, v: [{'t': 'opener', 'stun': 1}]),
 (r'an hour still sets an ambush', lambda q, v: [{'t': 'opener', 'blind': 1, 'w': 'still1'}]),
 (r'boss relic steals|lures \+1', lambda q, v: [{'t': 'steal', 'v': .1}]),
 (r'under a full moon at night, light weakness disappears', lambda q, v: [{'t': 'res', 'el': 'light', 'w': 'full'}]),
 (r'full-moon light immunity also grants mdef', lambda q, v: [{'t': 'stat', 'k': 'mdef', 'v': v, 'w': 'full'}]),
 (r'each drain pushes|drain turn push|turn push', lambda q, v: [{'t': 'drainpush'}]),
 (r'after 6 hours of rest: full hp and drain', lambda q, v: [{'t': 'restfull', 'v': pct(q) or .2, 'w': 'still6'}]),
 (r'^(\w+) and (\w+) resistance', lambda q, v: [{'t': 'res', 'el': EL[e]} for e in re.findall(ELRX, q)]),
 (r'charmed foes', lambda q, v: [{'t': 'stchance', 'v': .1}]),
 (r'meteor cap|time bomb', lambda q, v: [{'t': 'dmg', 'v': .1, 'k': 'magic'}]),
 (r'time-of-day bonuses are (\d+)% stronger on solstices', lambda q, v: [{'t': 'stat', 'k': 'atk', 'v': .1, 'w': 'solstice'}, {'t': 'stat', 'k': 'mag', 'v': .1, 'w': 'solstice'}]),
 (r'staying put at night charges a star beam', lambda q, v: [{'t': 'beam'}]),
 (r'star beam cap', lambda q, v: [{'t': 'beam', 'v': .1}]),
 (r'visiting a saved place at night blesses|coins given at saved places bless', lambda q, v: [{'t': 'bless', 'v': .05}]),
 (r'potions brewed at full moon|rare brew|full-moon brews|brew sale|brews sell', lambda q, v: [{'t': 'srv', 'k': 'brew', 'v': 1, 'w': 'full' if 'moon' in q else None}] + ([{'t': 'srv', 'k': 'sell', 'v': .1}] if 'sale' in q or 'sell' in q else [])),
 (r'at night, songs give the party \+(\d+)% to all stats|night song bonus', lambda q, v: [{'t': 'stat', 'k': k, 'v': v or .05, 'party': True, 'w': 'night'} for k in ('atk', 'mag', 'def', 'mdef', 'spd')]),
 (r"spells that match today.s real weather|weather-match bonus", lambda q, v: [{'t': 'dmg', 'v': v or .1, 'wx': True}]),
 (r'sp refills fully after (\d+) hours?|sp refill after 1 hour', lambda q, v: [{'t': 'spfull', 'w': 'still1' if '1 hour' in q else 'still2'}]),
 (r'songs carry your last spell', lambda q, v: [{'t': 'splash', 'v': .2, 'f': 'magic'}]),
 (r'earth spells grow stronger each turn', lambda q, v: [{'t': 'dmg', 'v': .05, 'el': 'earth', 'per': 'round', 'cap': .3}]),
 (r'a saved place becomes holy ground', lambda q, v: [{'t': 'stat', 'k': k, 'v': pct(q) or .15, 'w': 'saved'} for k in ('atk', 'mag', 'def', 'mdef', 'spd')]),
 (r'sings a new weather|sung weather', lambda q, v: [{'t': 'stat', 'k': 'spd', 'v': v or .1, 'party': True}]),
 (r'a still night turns into chimes|chime gains? \+1 after a still night|still-night chimes', lambda q, v: [{'t': 'chimegain', 'on': 'still'}]),
 (r'rewind', lambda q, v: [{'t': 'heal', 'v': v or .1}]),
 (r'visiting a saved place at the same hour|chime gain \+1 every', lambda q, v: [{'t': 'chimegain', 'on': 'saved'}]),
 (r'once a round, spend coins to give an ally an extra turn|turn price|extra-turn price', lambda q, v: [{'t': 'opener', 'extra': 1}]),
 (r'resting monsters gain xp|earns coins for every hour|coins per hour', lambda q, v: [{'t': 'srv', 'k': 'stillcoins', 'v': v or .1}]),
 (r'spend coins in battle for a party heal', lambda q, v: [{'t': 'regen', 'v': .03, 'party': True}]),
 (r'chants grow (\d+)% stronger per streak day|chant \+(\d+)% on streak|chant streak cap', lambda q, v: [{'t': 'heal', 'v': v if v and v <= .1 else .05, 'per': 'streak', 'cap': .3}]),
 (r'each monster action grants an ally a random buff', lambda q, v: [{'t': 'petbuff'}]),
 (r'pets find items after battles|pet item finds|mount range|mounts ride', lambda q, v: [{'t': 'srv', 'k': 'winherb', 'v': 1}] + ([{'t': 'walkx', 'v': .2}] if 'mount' in q else [])),
 (r'heals the party in style', lambda q, v: [{'t': 'heal', 'v': .1}]),
 (r'crafted gear sells for more', lambda q, v: [{'t': 'srv', 'k': 'sell', 'v': .1}]),
 (r'critical hits steal coins', lambda q, v: [{'t': 'steal', 'v': .1}]),
 (r'fights with bare fists', lambda q, v: [{'t': 'dmg', 'v': .1, 'wpn': 'fist'}]),
 (r'heals reach your pets too', lambda q, v: [{'t': 'heal', 'v': .05}]),
 (r'melee hits on a marked foe deal \+(\d+)%', lambda q, v: [{'t': 'dmg', 'v': v, 'marked': True}]),
 (r'one deep, draining strike', lambda q, v: [{'t': 'drain', 'v': .1}]),
 (r'party aura', lambda q, v: [{'t': 'stat', 'k': 'atk', 'v': .05, 'party': True}]),
 (r'at 5 faith, a blessing heals the party', lambda q, v: [{'t': 'faith', 'v': 0}]),
 (r'exploring unlocks new recipes', lambda q, v: [{'t': 'srv', 'k': 'winherb', 'v': 1, 'w': 'newplace'}]),
 (r'gear forged from it gets a random bonus', lambda q, v: [{'t': 'srv', 'k': 'forgeBonus', 'v': .1, 'w': 'newplace'}]),
 (r'switching between them doubles the bonus', lambda q, v: [{'t': 'walkx', 'v': .1}]),
 (r'the first attack each round misses half the time', lambda q, v: [{'t': 'eva', 'v': .1}]),
 (r'flyers are spared|the price rises each use', lambda q, v: [{'t': 'flavor'}]),
 (r'visited for the first time|new places', lambda q, v: []),
]

P = {}
for key, h in H.items():
    sl = 'hy_' + key.replace('|', '_').lower()
    P[sl] = {'sig': parse(h['sig']), 'p': [parse(x[1]) for x in h['p']], 'n': [h['name']] + [x[0] for x in h['p']]}
json.dump(P, open('/home/claude/stage2/hy_passives.json', 'w'), separators=(',', ':'))
tot = sum(len(v['sig']) + sum(len(x) for x in v['p']) for v in P.values())
print('hooks', tot, 'inert clauses', len(inert))
open('/home/claude/stage2/hyp_report.txt', 'w').write('\n'.join(sorted(set(inert))))
