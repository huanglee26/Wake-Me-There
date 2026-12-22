/* v0.45 preview: class tree data for Warrior, Mage, Thief and Cleric and their 6 hybrids (from the class network plan). */
var CT_DATA = {
"classes": {
"W": {
"name": "Warrior",
"weapons": "Sword, axe, spear",
"stats": [
"HP",
"ATK",
"DEF"
],
"specials": [
[
"Iron Will",
"Endures one lethal blow per battle"
],
[
"Counter",
"10% chance to counterattack when hit"
]
],
"real": [],
"skills": [
[
"Power Slash",
"hit",
"Deals heavy ATK damage to one foe"
],
[
"Cleave",
"hit",
"Deals ATK damage to two foes"
],
[
"Pierce",
"hit",
"Deals ATK damage that ignores part of DEF"
],
[
"Guard Up",
"buff",
"Grants self DEF up for 3 turns"
],
[
"War Cry",
"buff",
"Grants all allies ATK +10% for 3 turns"
],
[
"Dragoon’s Leap",
"hit",
"Leaps out of reach; lands next turn for heavy ATK damage"
]
],
"cap": "Warlord’s Body",
"ring": 0
},
"M": {
"name": "Mage",
"weapons": "Staff",
"stats": [
"MAG",
"SP",
"MDEF"
],
"specials": [
[
"Element Mastery",
"Weakness damage +10%"
],
[
"Mana Flow",
"Restores 5% SP each turn"
]
],
"real": [],
"skills": [
[
"Fire",
"magic",
"Deals Fire damage to one foe"
],
[
"Ice",
"magic",
"Deals Ice damage to one foe"
],
[
"Thunder",
"magic",
"Deals Thunder damage to one foe"
],
[
"Focus",
"buff",
"Next spell +50%"
],
[
"Meteor",
"magic",
"Deals Fire damage to all foes"
],
[
"Arcane Nova",
"magic",
"Deals non-elemental MAG damage to all foes"
]
],
"cap": "Archmage’s Mind",
"ring": 10
},
"T": {
"name": "Thief",
"weapons": "Dagger, bow",
"stats": [
"SPD",
"Crit",
"ATK"
],
"specials": [
[
"Light Fingers",
"Steal chance +15%"
],
[
"Evasion",
"Evasion +5%"
]
],
"real": [],
"skills": [
[
"Swift Strike",
"hit",
"Deals quick ATK damage with Priority"
],
[
"Steal",
"steal",
"Steals an item from one foe"
],
[
"Arrow Rain",
"hit",
"Deals ATK damage to all foes"
],
[
"Venom Edge",
"hit",
"Deals ATK damage; inflicts Poison"
],
[
"Smoke Step",
"buff",
"Evades the next attack"
],
[
"Shadow Cut",
"hit",
"Strikes from hiding for a guaranteed critical"
]
],
"cap": "Phantom",
"ring": 7
},
"C": {
"name": "Cleric",
"weapons": "Staff, spear",
"stats": [
"MAG",
"MDEF",
"SP"
],
"specials": [
[
"Healer’s Grace",
"Healing +10%"
],
[
"Holy Ward",
"Grants Dark resistance"
]
],
"real": [],
"skills": [
[
"Heal",
"heal",
"Restores HP to one ally"
],
[
"Holy Light",
"magic",
"Deals Light damage to one foe"
],
[
"Purify",
"cure",
"Dispels ailments"
],
[
"Blessing",
"heal",
"Restores HP to all allies"
],
[
"Revive",
"revive",
"Revives a fallen ally"
],
[
"Sanctuary",
"heal",
"Grants all allies regen for 3 turns"
]
],
"cap": "Saint’s Light",
"ring": 14
}
},
"hybrids": {
"W|T": {
"name": "Swashbuckler",
"legend": "Corsair King",
"role": "Fast duelist",
"sig": "Critical hits steal coins. The first strike each battle is a critical.",
"s": [
[
"Riposte",
"Counterattacks the next hit with a critical"
],
[
"Feint",
"Inflicts Blind on one foe; next hit is a critical"
]
],
"p": [
[
"Swagger",
"Critical chance +10%"
],
[
"Fast Fingers",
"Steal chance +10% on criticals"
],
[
"Duelist's Flair",
"Critical damage +15%"
]
],
"u": [
"Corsair King's Broadside",
"Deals critical hits to all foes; Steals coins from each"
]
},
"W|M": {
"name": "Spellblade",
"legend": "Arcane Blademaster",
"role": "Melee caster",
"sig": "Basic attacks carry the element of your last spell.",
"s": [
[
"Elemental Edge",
"Deals sword damage of your last spell's element"
],
[
"Spell Parry",
"Blocks the next spell; your next sword hit carries its element"
]
],
"p": [
[
"Arcane Grip",
"Spells cost 10% less SP after a sword hit"
],
[
"Mana Edge",
"Sword hits restore 2 SP"
],
[
"Elemental Mastery",
"Element sword hits Shred 1 extra shield on weakness"
]
],
"u": [
"Arcane Blademaster's Rite",
"Deals 4 sword hits, each of a different element"
]
},
"W|C": {
"name": "Paladin",
"legend": "Holy Crusader",
"role": "Holy tank",
"sig": "Holy Blade, Last Stand. Light damage protects allies.",
"s": [
[
"Holy Blade",
"Deals Light ATK damage; grants allies a small barrier"
],
[
"Last Light",
"Restores HP to one ally; deals Light damage to one foe"
]
],
"p": [
[
"Last Stand",
"Endures one lethal blow per battle"
],
[
"Crusader's Faith",
"Dark resistance"
],
[
"Unbroken Oath",
"Last Stand restores 20% HP"
]
],
"u": [
"Holy Crusade",
"Deals heavy Light damage to all foes; Restores HP to all allies"
]
},
"T|M": {
"name": "Illusionist",
"legend": "Master of Mirages",
"role": "Trickster caster",
"sig": "Spells have a 25% chance to inflict Blind or Charm.",
"s": [
[
"Mirage",
"Inflicts Blind or Charm on one foe"
],
[
"Phantasm",
"Inflicts Charm on one foe; deals MAG damage"
]
],
"p": [
[
"Sleight of Mind",
"Status chance +10%"
],
[
"Illusory Step",
"Evasion +5%"
],
[
"Grand Illusion",
"Blind or Charm chance +5%"
]
],
"u": [
"Master of Mirages",
"Inflicts Blind and Charm on all foes"
]
},
"T|C": {
"name": "Inquisitor",
"legend": "Grand Inquisitor",
"role": "Holy rogue",
"sig": "Every steal also restores 5% HP to all allies.",
"s": [
[
"Holy Theft",
"Steals an item; Restores HP to all allies"
],
[
"Penitent Blade",
"Deals Light damage; Steals an item"
]
],
"p": [
[
"Righteous Hands",
"Steal heal +3%"
],
[
"Holy Fingers",
"Light resistance"
],
[
"Saint's Thief",
"Steals also Dispel one ailment from an ally"
]
],
"u": [
"Grand Inquisition",
"Deals Light damage to all foes; Steals from each"
]
},
"M|C": {
"name": "Sage",
"legend": "Grand Sage",
"role": "Dual caster",
"sig": "Casts two elements at once. Party aura.",
"s": [
[
"Dual Cast",
"Deals two elements at once to one foe"
],
[
"Twin Blessing",
"Restores HP to all allies; grants MAG +10%"
]
],
"p": [
[
"Sage's Aura",
"All allies MAG +5%"
],
[
"Wisdom",
"SP +5%"
],
[
"Sage's Insight",
"Dual-cast second element +15%"
]
],
"u": [
"Grand Convergence",
"Deals heavy damage of all six elements to all foes"
]
}
}
};
