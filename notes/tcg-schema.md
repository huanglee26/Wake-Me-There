# Card data for a future trading card game

Every monster, monster move and skill can be read as plain card data from `combat.js`:

- `cardMonster(id, lv)`: id, name, element, tier, region, role, shape, lv, hp, atk, mag, def, spd, shields, weak[], moves[]
- `cardMove(move)`: name, kind, element, power, target (one or all), effects[], cost (1 to 4), text
- `cardSkill(id)`: id, name, kind, element, power, target, hits, cost, cls[] (classes that use it at full strength), effects[], text

Effects are small objects: `{st, ch}` (a status and its chance), `{implant}`, `{pierce}`, `{brk}`, `{exec}`, `{conduct}`,
`{catalyst}`, `{enrage}`, `{reveal}`, `{drain}`, `{multi}`, `{charge}`, `{hits}`.

Statuses: poison, burn, sleep, freeze, stun, blind, silence, charm, slow, soaked, exposed, enraged.
Reactions: soaked + thunder (Conduct), soaked + ice (Flash Freeze), soaked + fire (Steam), burn + ice or frozen + fire (Melt),
burn + wind (Wildfire), poison + fire (Toxic Blast), stunned or asleep + dark (Nightmare), exposed + light (Judged).
Roles: hunter, guardian, healer, hexer, trickster, skirmisher, charger.
