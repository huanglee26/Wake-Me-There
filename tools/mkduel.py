import re
s=open('/home/claude/tcgproto/index.html').read()
s=s.replace('url(art/card2/','url(../art/card2/')
s=s.replace('url(art/mon/${m.id}.webp)','url(${monArt(m.id)})')
s=s.replace('url(art/mon/${id}.webp)','url(${monArt(id)})')
s=s.replace('backgroundImage: `url(art/mon/${f.id}.webp)`','backgroundImage: `url(${monArt(f.id)})`')
s=s.replace('d.style.backgroundImage = `url(art/mon/${lead[0]}.webp)`','d.style.backgroundImage = `url(${monArt(lead[0])})`')
s=s.replace('D.art = `url(art/mon/${u.id}.webp)`','D.art = `url(${monArt(u.id)})`')
assert 'art/mon/' not in s
s=s.replace('url(art/sup/','url(../art/support/')
s=s.replace('`url(art/mat/${mat}.webp)`','`url(../art/duel/mat/${mat}.webp)`').replace('`url(art/mat/${mat}_p.webp)`','`url(../art/duel/mat/${mat}_p.webp)`')
s=s.replace('`url(art/table/${table}.webp)`','`url(../art/duel/table/${table}.webp)`')
s=s.replace('url(art/table/guild.webp)','url(../art/duel/table/guild.webp)').replace('url(art/table/guild_p.webp)','url(../art/duel/table/guild_p.webp)')
s=s.replace('background:center/100% 100% url(art/back/you.webp);','background:center/100% 100% var(--backY);')
s=s.replace('.pile.deckp.foe{background-image:url(art/back/foe.webp)}','.pile.deckp.foe{background-image:var(--backF)}')
s=s.replace('style="background-image:url(art/back/${P === G.you ? "you" : "foe"}.webp)"','style="background-image:var(${P === G.you ? "--backY" : "--backF"})"')
s=s.replace('''`<div class="slotsm trap fd" ${mine ? `data-trap="${i}"` : ""} style="--bk:url(art/back/${mine ? "you" : "foe"}_h.webp)" aria-label="Face-down trap"></div>`''','''`<div class="slotsm trap fd" ${mine ? `data-trap="${i}"` : ""} aria-label="Face-down trap"><i class="fdb" style="background-image:var(${mine ? "--backY" : "--backF"})"></i></div>`''')
assert 'art/back/' not in s, [s[m.start()-80:m.start()+40] for m in re.finditer('art/back/',s)]
assert 'url(art/' not in s, [s[m.start()-60:m.start()+40] for m in re.finditer('url\\(art/',s)]
s=s.replace('.slotsm.trap.fd{background:#1a0f08 center/100% 100% no-repeat var(--bk)!important;','.slotsm.trap.fd{position:relative;overflow:hidden;background:#1a0f08!important;')
s=s.replace('</style>','''
.slotsm.trap.fd{container-type:size}
.slotsm.trap.fd .fdb{position:absolute;left:50%;top:50%;width:100cqh;height:100cqw;transform:translate(-50%,-50%) rotate(90deg);background:center/100% 100% no-repeat}
#leave{position:fixed;left:4px;top:4px;z-index:30;width:24px;height:24px;font-size:13px!important;padding:0;border-radius:50%;border:1px solid #c9933f;background:#1e130ae6;color:#f3e7cc;font:700 16px/1 system-ui;display:none}
body.ingame #leave{display:block}
</style>''',1)
s=s.replace('function mkPlayer(deckKey, side) {','''function monArt(id) { const m = DATA.monsters[id]; return "../art/hd/" + ((m && m.art) || id) + ".webp"; }
const SETUP = (() => { try { return window.parent !== window && window.parent.DUEL_SETUP ? window.parent.DUEL_SETUP : null; } catch (e) { return null; } })();
let FOEKEY = "B";
function mkPlayer(deckKey, side) {''',1)
s=s.replace('lead = (DATA.decks[pick === "A" ? "B" : "A"] || {}).mon;','lead = (DATA.decks[FOEKEY] || {}).mon;',1)
old='''  const foeKey = pick === "A" ? "B" : "A";
  G = {rules: r, turn: 1, log: [], field: null, over: false, perks: window.DUEL_PERKS || {}, foeName: foeKey === "B" ? "Kael the Ember" : "Marisol of the Tide"};'''
assert old in s
s=s.replace(old,'''  const foeKey = SETUP ? "foe" : pick === "A" ? "B" : "A"; FOEKEY = foeKey;
  if (SETUP) { pick = "you"; Object.assign(r, SETUP.rules || {}); }
  G = {rules: r, turn: 1, log: [], field: null, over: false, perks: (SETUP && SETUP.perks) || {}, foeName: SETUP ? SETUP.foeName : foeKey === "B" ? "Kael the Ember" : "Marisol of the Tide"};''',1)
old='''  $("overt").textContent = winner === G.you ? "Victory" : "Defeat"; $("overs").textContent = why; $("over").style.display = "flex";'''
assert old in s
s=s.replace(old,old+'''
  G.result = {won: winner === G.you, kos: G.you.ko, foeKos: G.ai.ko, turns: G.turn, why, rev: G.rev || {}};
  if (SETUP) { $("again").textContent = "Continue"; document.body.classList.remove("ingame"); }''',1)
old='''$("again").onclick = () => { $("over").style.display = "none"; $("start").style.display = "flex"; drawStart(); };'''
assert old in s
s=s.replace(old,'''$("again").onclick = () => {
  if (SETUP) { try { window.parent.duelDone(G.result || {won: false}); } catch (e) {} return; }
  $("over").style.display = "none"; $("start").style.display = "flex"; drawStart();
};''',1)
old='''fetch("data.json").then(r => r.json()).then(d => {'''
assert old in s
s=s.replace(old,'''if (SETUP) {
  DATA = SETUP.data;
  const R = document.documentElement.style;
  R.setProperty("--backY", `url(../art/card2/back_${SETUP.backY || "classic"}.webp)`); R.setProperty("--backF", `url(../art/card2/back_${SETUP.backF || "burgundy"}.webp)`);
  applyMat(SETUP.mat || "guildhall", SETUP.table || "guild");
  $("start").style.display = "none"; document.body.classList.add("ingame");
  const lv = document.createElement("button"); lv.id = "leave"; lv.textContent = "✕"; lv.title = "Leave the duel";
  lv.onclick = () => { if (G && !G.over && confirm("Leave the duel? It counts as a loss.")) { if (window.pvpGuestLeave) pvpGuestLeave(); finish(G.ai, "You left the duel."); } };
  document.body.append(lv);
  setTimeout(() => (SETUP.pvp && SETUP.pvp.role === "guest" && window.pvpGuestStart) ? pvpGuestStart() : newGame(), 50);
} else fetch("data.json").then(r => r.json()).then(d => {''',1)
s=s.replace('const HAND_MAX = 8;','const HAND_MAX = 8; window.DUELT = () => ({G, finish, DATA});',1)
# v0.49: friend duels (tools/duel-pvp.js) run inside the engine's block, so they can replace its functions (aiTurn, render, playCard...)
_pv=open('/home/claude/wake-me-there/tools/duel-pvp.js').read().replace('"use strict";','')
_i=s.rindex('}\n</script>')
s=s[:_i]+'// ---- friend duels ----\n'+_pv+'\n'+s[_i:]
open('/home/claude/wake-me-there/source/app/src/main/assets/duel/index.html','w').write(s)
print('ok', len(s))
