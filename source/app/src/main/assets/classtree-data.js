/* v0.45 stage 2: class tree data for the 11 current classes and their 55 hybrids (generated from the class network plan). */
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
     "buff",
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
     "buff",
     "Grants all allies regen for 3 turns"
    ]
   ],
   "cap": "Saint’s Light",
   "ring": 14
  },
  "AR": {
   "name": "Archer",
   "weapons": "Bow",
   "stats": [
    "SPD",
    "ATK",
    "Crit"
   ],
   "specials": [
    [
     "Eagle Eye",
     "Critical damage +15%"
    ],
    [
     "First Arrow",
     "Damage +20% on turn 1"
    ]
   ],
   "real": [],
   "skills": [
    [
     "Aimed Shot",
     "hit",
     "Deals precise ATK damage to one foe"
    ],
    [
     "Volley",
     "hit",
     "Deals ATK damage to all foes"
    ],
    [
     "Pinning Shot",
     "hit",
     "Deals ATK damage; inflicts Slow"
    ],
    [
     "Hunter’s Mark",
     "buff",
     "Marks one foe: damage taken up"
    ],
    [
     "Gale Arrow",
     "magic",
     "Deals Wind damage that pierces DEF"
    ],
    [
     "Hundred Arrows",
     "hit",
     "Deals heavy ATK damage to all foes"
    ]
   ],
   "cap": "Hawk’s Heart",
   "ring": 4
  },
  "VA": {
   "name": "Vampire",
   "weapons": "Dagger, staff",
   "stats": [
    "ATK",
    "MAG",
    "HP"
   ],
   "specials": [
    [
     "Night Power",
     "Damage +10% at night"
    ],
    [
     "Blood Thirst",
     "Absorb healing +20%"
    ]
   ],
   "real": [],
   "skills": [
    [
     "Blood Bite",
     "hit",
     "Deals ATK damage; absorbs HP"
    ],
    [
     "Bat Swarm",
     "magic",
     "Deals Dark damage to all foes"
    ],
    [
     "Night Veil",
     "buff",
     "Grants Evasion up at night"
    ],
    [
     "Crimson Feast",
     "hit",
     "Absorbs HP from all foes"
    ],
    [
     "Mist Form",
     "buff",
     "Avoids all damage for 1 turn"
    ],
    [
     "Blood Moon",
     "magic",
     "Deals heavy Dark damage to all foes"
    ]
   ],
   "cap": "Ancient Blood",
   "ring": 8
  },
  "TA": {
   "name": "Tamer",
   "weapons": "Whip",
   "stats": [
    "HP",
    "ATK",
    "SPD"
   ],
   "specials": [
    [
     "Monster Bond",
     "Monster stats +10%"
    ],
    [
     "Seal Sense",
     "Seal chance +10%"
    ]
   ],
   "real": [],
   "skills": [
    [
     "Whip Lash",
     "hit",
     "Deals whip damage to one foe"
    ],
    [
     "Beast Bond",
     "heal",
     "Restores HP to your monsters"
    ],
    [
     "Pack Howl",
     "buff",
     "Grants your monsters ATK up"
    ],
    [
     "Stampede",
     "buff",
     "Your monsters deal damage to all foes"
    ],
    [
     "Tame",
     "debuff",
     "Inflicts Charm; seal chance up"
    ],
    [
     "Alpha Call",
     "buff",
     "All your monsters act at once"
    ]
   ],
   "cap": "Wild Sovereign’s Call",
   "ring": 17
  },
  "ME": {
   "name": "Merchant",
   "weapons": "Axe, dagger, fist",
   "stats": [
    "ATK",
    "SPD",
    "HP"
   ],
   "specials": [
    [
     "Haggler",
     "Shop prices −15%"
    ],
    [
     "Lucky Coin",
     "Better loot; coin drops +25%"
    ]
   ],
   "real": [],
   "skills": [
    [
     "Coin Toss",
     "hit",
     "Deals coin damage to one foe"
    ],
    [
     "Appraise",
     "hit",
     "Deals damage and reveals one foe’s items"
    ],
    [
     "Gold Rush",
     "steal",
     "Steals coins"
    ],
    [
     "Invest",
     "buff",
     "Coins grow each turn"
    ],
    [
     "Bribe",
     "buff",
     "Pays coins: one foe skips its turn"
    ],
    [
     "Jackpot",
     "hit",
     "Deals massive damage that scales with coins"
    ]
   ],
   "cap": "Merchant Prince’s Fortune",
   "ring": 19
  },
  "AP": {
   "name": "Apothecary",
   "weapons": "Staff, dagger",
   "stats": [
    "MAG",
    "SP",
    "MDEF"
   ],
   "specials": [
    [
     "Item Lore",
     "Item healing +50%"
    ],
    [
     "Herb Finder",
     "Gathers Reagents after battle"
    ]
   ],
   "real": [],
   "skills": [
    [
     "Brew Tonic",
     "heal",
     "Restores HP to one ally"
    ],
    [
     "Toxic Flask",
     "debuff",
     "Inflicts Poison on one foe"
    ],
    [
     "Healing Mist",
     "heal",
     "Restores HP to all allies"
    ],
    [
     "Panacea",
     "cure",
     "Dispels all ailments"
    ],
    [
     "Smoke Bomb",
     "debuff",
     "Inflicts Blind on all foes"
    ],
    [
     "Elixir of Life",
     "revive",
     "Fully restores and revives one ally"
    ]
   ],
   "cap": "Philosopher’s Stone",
   "ring": 16
  },
  "GU": {
   "name": "Gunner",
   "weapons": "Gun",
   "stats": [
    "ATK",
    "Crit",
    "SPD"
   ],
   "specials": [
    [
     "Armour Piercer",
     "Shots ignore 10% of DEF"
    ],
    [
     "Quick Reload",
     "First shot each battle costs 0 SP"
    ]
   ],
   "real": [],
   "skills": [
    [
     "Snipe",
     "hit",
     "Deals heavy ATK damage to one foe"
    ],
    [
     "Scatter Shot",
     "hit",
     "Deals ATK damage to all foes"
    ],
    [
     "Flash Round",
     "debuff",
     "Inflicts Blind on one foe"
    ],
    [
     "Overdrive",
     "hit",
     "Deals ATK damage in a rapid burst"
    ],
    [
     "Reload Rush",
     "buff",
     "Grants an extra turn"
    ],
    [
     "Dead Eye",
     "hit",
     "Deals a guaranteed critical shot to one foe"
    ]
   ],
   "cap": "Gunslinger’s Nerve",
   "ring": 3
  },
  "BS": {
   "name": "Blacksmith",
   "weapons": "Hammer",
   "stats": [
    "ATK",
    "DEF",
    "HP"
   ],
   "specials": [
    [
     "Master Refiner",
     "Refine success +10%"
    ],
    [
     "Seal Forger",
     "Forge 1 extra Seal Card per day"
    ]
   ],
   "real": [],
   "skills": [
    [
     "Forge Strike",
     "hit",
     "Deals heavy hammer damage to one foe"
    ],
    [
     "Temper",
     "buff",
     "Grants weapon ATK up for 3 turns"
    ],
    [
     "Sunder",
     "hit",
     "Deals ATK damage; lowers DEF"
    ],
    [
     "Masterwork",
     "hit",
     "Deals massive damage to one foe"
    ],
    [
     "Anvil Guard",
     "buff",
     "Grants self DEF up; reflects 10% of damage"
    ],
    [
     "Meteor Hammer",
     "hit",
     "Deals crushing damage to all foes"
    ]
   ],
   "cap": "Living Forge",
   "ring": 2
  }
 },
 "hybrids": {
  "W|BS": {
   "name": "Forge Knight",
   "legend": "Steel Titan",
   "role": "Armored tank",
   "sig": "Refined gear gives 50% more refine bonus.",
   "lead": "HP and ATK",
   "s": [
    [
     "Tempered Strike",
     "Deals heavy ATK damage; Shreds 1 shield"
    ],
    [
     "Quench Strike",
     "Deals ATK damage; grants self DEF +15% for 2 turns"
    ]
   ],
   "p": [
    [
     "Forge-Hardened",
     "DEF +10% while wearing refined armour"
    ],
    [
     "Fitted Plate",
     "Refined armour DEF +5% more"
    ],
    [
     "Steel Heart",
     "Endures one lethal blow per battle if wearing refined armour"
    ]
   ],
   "u": [
    "Titan’s Anvil",
    "Deals massive damage to all foes; Shreds 2 shields on each"
   ]
  },
  "W|GU": {
   "name": "Gunblade",
   "legend": "Gunblade Sovereign",
   "role": "Hybrid striker",
   "sig": "Every third basic attack fires a free shot.",
   "lead": "HP and ATK",
   "s": [
    [
     "Blade Shot",
     "Deals a sword hit, then a free shot at the same foe"
    ],
    [
     "Trigger Slash",
     "Deals a sword hit; the free shot comes now, not on the 3rd attack"
    ]
   ],
   "p": [
    [
     "Steady Trigger",
     "Critical chance +8% on basic attacks"
    ],
    [
     "Gun Kata",
     "Free shots deal +15%"
    ],
    [
     "Loaded Edge",
     "Critical hits also fire a free shot"
    ]
   ],
   "u": [
    "Sovereign’s Salvo",
    "Deals 3 sword hits and 3 shots to random foes"
   ]
  },
  "W|AR": {
   "name": "Warden",
   "legend": "Forest Sentinel",
   "role": "Skirmisher",
   "sig": "Arrows mark a foe. Melee hits on a marked foe deal +25%.",
   "lead": "HP and SPD",
   "s": [
    [
     "Hunter’s Lunge",
     "Deals ATK damage; +25% on a marked foe"
    ],
    [
     "Pinning Lunge",
     "Deals ATK damage; inflicts Slow on a marked foe"
    ]
   ],
   "p": [
    [
     "Ranger’s Footing",
     "SPD +8% after an arrow hits"
    ],
    [
     "Marked Prey",
     "Marks last 1 turn longer"
    ],
    [
     "Hunter’s Instinct",
     "Melee criticals on a marked foe +15%"
    ]
   ],
   "u": [
    "Sentinel’s Verdict",
    "Marks all foes, then deals heavy ATK damage to each"
   ]
  },
  "W|T": {
   "name": "Swashbuckler",
   "legend": "Corsair King",
   "role": "Fast duelist",
   "sig": "Critical hits steal coins. The first strike each battle is a critical.",
   "lead": "HP and SPD",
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
     "Duelist’s Flair",
     "Critical damage +15%"
    ]
   ],
   "u": [
    "Corsair King’s Broadside",
    "Deals critical hits to all foes; Steals coins from each"
   ]
  },
  "W|VA": {
   "name": "Blood Lord",
   "legend": "Crimson Monarch",
   "role": "Drain bruiser",
   "sig": "One deep, draining strike. Drain heals more below half HP.",
   "lead": "HP and ATK",
   "s": [
    [
     "Crimson Cleave",
     "Deals heavy ATK damage; Absorbs 30% as HP"
    ],
    [
     "Blood Price",
     "Spends 10% HP: next hit +50% and Absorbs it all"
    ]
   ],
   "p": [
    [
     "Blood Frenzy",
     "ATK +10% below half HP"
    ],
    [
     "Sanguine Hide",
     "DEF +10% below half HP"
    ],
    [
     "Endless Thirst",
     "Drain also restores 5% SP"
    ]
   ],
   "u": [
    "Monarch’s Feast",
    "Deals massive damage to all foes; Absorbs 30% as HP"
   ]
  },
  "W|M": {
   "name": "Spellblade",
   "legend": "Arcane Blademaster",
   "role": "Melee caster",
   "sig": "Basic attacks carry the element of your last spell.",
   "lead": "HP and MAG",
   "s": [
    [
     "Elemental Edge",
     "Deals sword damage of your last spell’s element"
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
    "Arcane Blademaster’s Rite",
    "Deals 4 sword hits, each of a different element"
   ]
  },
  "W|C": {
   "name": "Paladin",
   "legend": "Holy Crusader",
   "role": "Holy tank",
   "sig": "Holy Blade, Last Stand. Light damage protects allies.",
   "lead": "HP and MAG",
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
     "Crusader’s Faith",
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
  "W|AP": {
   "name": "Battle Medic",
   "legend": "Field Marshal",
   "role": "Front-line healer",
   "sig": "Using a healing item also grants you Guard.",
   "lead": "HP and MAG",
   "s": [
    [
     "Field Dressing",
     "Restores HP to one ally; grants self Guard"
    ],
    [
     "Battlefield Tonic",
     "Uses a healing item on all allies at half strength"
    ]
   ],
   "p": [
    [
     "Combat Triage",
     "Healing items +20% on allies below half HP"
    ],
    [
     "Tough Medic",
     "DEF +5% after using an item"
    ],
    [
     "Field Kit",
     "Items used in battle +1 free each battle"
    ]
   ],
   "u": [
    "Field Marshal’s Command",
    "Restores HP to all allies; grants all allies ATK up"
   ]
  },
  "W|TA": {
   "name": "Beastrider",
   "legend": "Warlord of the Wilds",
   "role": "Mounted fighter",
   "sig": "Your pet strikes with you whenever you use a skill.",
   "lead": "HP and ATK",
   "s": [
    [
     "Mounted Charge",
     "You and your pet deal ATK damage to one foe"
    ],
    [
     "Trample",
     "You and your pet deal ATK damage to all foes"
    ]
   ],
   "p": [
    [
     "Steed Bond",
     "Pet stats +10%"
    ],
    [
     "Rider’s Seat",
     "Evasion +5% while your pet is up"
    ],
    [
     "Wild Charge",
     "Pet strikes deal +15%"
    ]
   ],
   "u": [
    "Warlord of the Wilds",
    "You and every monster charge all foes"
   ]
  },
  "W|ME": {
   "name": "Guild Master",
   "legend": "Trade Emperor",
   "role": "Commander",
   "sig": "The whole guild charges: allies deal +10% after your skill.",
   "lead": "HP and ATK",
   "s": [
    [
     "Rally the Guild",
     "Grants all allies ATK up; deals ATK damage"
    ],
    [
     "Hire Help",
     "Spends coins: one ally attacks twice"
    ]
   ],
   "p": [
    [
     "Guild Dues",
     "Battle coins +10%"
    ],
    [
     "Guild Ties",
     "All allies ATK +3%"
    ],
    [
     "Trade Emperor’s Due",
     "Ally bonus after your skill +5%"
    ]
   ],
   "u": [
    "Trade Emperor’s Charge",
    "Every ally attacks a random foe at once"
   ]
  },
  "BS|GU": {
   "name": "Artillerist",
   "legend": "Siege Master",
   "role": "Siege gunner",
   "sig": "Shells every foe.",
   "lead": "ATK and Crit",
   "s": [
    [
     "Shell Volley",
     "Deals gun damage to all foes"
    ],
    [
     "Siege Round",
     "Deals heavy gun damage to one foe; Shreds 2 shields"
    ]
   ],
   "p": [
    [
     "Heavy Rounds",
     "Gun damage +10%"
    ],
    [
     "Forged Barrel",
     "Gun ATK +5%"
    ],
    [
     "Siege Engineer",
     "All-foe shots +15%"
    ]
   ],
   "u": [
    "Siege Master’s Barrage",
    "Deals massive gun damage to all foes; Shreds 2 shields on each"
   ]
  },
  "BS|AR": {
   "name": "Bowyer",
   "legend": "Master Bowyer",
   "role": "Crafted archer",
   "sig": "Your bow takes on the element of the last gear you forged.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Forged Arrow",
     "Deals bow damage of your forged element"
    ],
    [
     "Elemental Fletching",
     "Deals bow damage to all foes of your forged element"
    ]
   ],
   "p": [
    [
     "Bowyer’s Craft",
     "Bow damage +10%"
    ],
    [
     "Fletcher",
     "Bow ATK +5%"
    ],
    [
     "Master Craft",
     "Forged element arrows Shred 1 shield on weakness"
    ]
   ],
   "u": [
    "Master Bowyer’s Volley",
    "Deals heavy bow damage to all foes, 3 elements at once"
   ]
  },
  "BS|T": {
   "name": "Saboteur",
   "legend": "Master Saboteur",
   "role": "Armor breaker",
   "sig": "Shreds 1 extra shield and lowers the DEF of armored foes.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Sabotage",
     "Shreds 2 shields; lowers DEF"
    ],
    [
     "Spike Trap",
     "Shreds 1 shield on all foes"
    ]
   ],
   "p": [
    [
     "Weak Points",
     "Damage to armoured foes +10%"
    ],
    [
     "Wrecker",
     "Shield shred damage +10%"
    ],
    [
     "Demolition Expert",
     "Broken foes take +10% damage"
    ]
   ],
   "u": [
    "Master Saboteur",
    "Shreds every shield on one foe; DEF down sharply"
   ]
  },
  "BS|VA": {
   "name": "Bloodforger",
   "legend": "Crimson Forgemaster",
   "role": "Blood weapons",
   "sig": "Each foe defeated: ATK +2% for the rest of the battle.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Blood Temper",
     "Deals ATK damage; Absorbs HP; ATK +5%"
    ],
    [
     "Crimson Edge",
     "Deals ATK damage; ATK +5% per foe defeated this battle"
    ]
   ],
   "p": [
    [
     "Bloodforged",
     "ATK +2% more per foe defeated"
    ],
    [
     "Blood Rite",
     "HP +5%"
    ],
    [
     "Forge of Blood",
     "Drain heal +10% for each foe defeated"
    ]
   ],
   "u": [
    "Crimson Forgemaster",
    "Deals massive damage to all foes; Absorbs HP"
   ]
  },
  "BS|M": {
   "name": "Runesmith",
   "legend": "Rune Lord",
   "role": "Rune caster",
   "sig": "Fire and thunder runes on every foe.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Rune Strike",
     "Deals Fire and Thunder damage to one foe"
    ],
    [
     "Rune Ward",
     "Grants all allies a Fire and Thunder ward"
    ]
   ],
   "p": [
    [
     "Runecarver",
     "Rune effects +15%"
    ],
    [
     "Rune Lore",
     "Rune damage +10%"
    ],
    [
     "Rune Master",
     "Runes Shred 1 shield on weakness"
    ]
   ],
   "u": [
    "Rune Lord’s Seal",
    "Deals heavy Fire and Thunder damage to all foes"
   ]
  },
  "BS|C": {
   "name": "Relicsmith",
   "legend": "Divine Forgemaster",
   "role": "Blessed forger",
   "sig": "Armor you forge grants 3% HP regen each turn.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Blessed Hammer",
     "Deals Light damage; Restores HP to one ally"
    ],
    [
     "Holy Forge",
     "Grants one ally DEF up and regen for 3 turns"
    ]
   ],
   "p": [
    [
     "Hallowed Steel",
     "Forged armour regen +1%"
    ],
    [
     "Sacred Steel",
     "Light resistance"
    ],
    [
     "Reliquary Armour",
     "Forged armour regen +1% more"
    ]
   ],
   "u": [
    "Divine Forgemaster",
    "Deals Light damage to all foes; grants all allies regen"
   ]
  },
  "BS|AP": {
   "name": "Transmuter",
   "legend": "Grand Transmuter",
   "role": "Material alchemist",
   "sig": "Turns spare materials into potions after battles.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Transmute",
     "Turns one material into a potion in battle"
    ],
    [
     "Alchemic Hammer",
     "Deals ATK damage; turns a drop into a potion"
    ]
   ],
   "p": [
    [
     "Alchemic Yield",
     "Transmute output +1"
    ],
    [
     "Smelter",
     "Material finds +1"
    ],
    [
     "Philosopher’s Anvil",
     "Transmuted potions are rare"
    ]
   ],
   "u": [
    "Grand Transmutation",
    "Restores HP and SP to all allies"
   ]
  },
  "BS|TA": {
   "name": "Golemancer",
   "legend": "Grand Golemancer",
   "role": "Golem maker",
   "sig": "Forges a golem pet that guards you.",
   "lead": "ATK and HP",
   "s": [
    [
     "Golem Slam",
     "Your golem deals heavy damage to one foe"
    ],
    [
     "Golem Guard",
     "Your golem Taunts all foes for 2 turns"
    ]
   ],
   "p": [
    [
     "Iron Bond",
     "Golem stats +15%"
    ],
    [
     "Golem Plating",
     "Golem DEF +15%"
    ],
    [
     "Iron Legion",
     "Golem acts twice each round"
    ]
   ],
   "u": [
    "Grand Golem",
    "Summons a great golem that Taunts and strikes all foes"
   ]
  },
  "BS|ME": {
   "name": "Artificer",
   "legend": "Grand Artificer",
   "role": "Crafter",
   "sig": "Refining costs 30% less. Crafted gear sells for more.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Appraising Blow",
     "Deals ATK damage; Reveals items"
    ],
    [
     "Masterwork Sale",
     "Deals ATK damage; Reveals and Steals coins"
    ]
   ],
   "p": [
    [
     "Trade Secrets",
     "Shop sale prices +10%"
    ],
    [
     "Bulk Materials",
     "Material finds +1"
    ],
    [
     "Merchant Smith",
     "Refine great-success +5%"
    ]
   ],
   "u": [
    "Grand Artificer",
    "Deals massive damage; better loot from all foes"
   ]
  },
  "GU|AR": {
   "name": "Marksman",
   "legend": "Eagle Eye",
   "role": "Sure shot",
   "sig": "Ranged hits never miss. Critical rate +10%.",
   "lead": "ATK and SPD",
   "s": [
    [
     "True Shot",
     "Deals precise gun damage; never misses"
    ],
    [
     "Twin Barrel",
     "Deals 2 precise shots; never misses"
    ]
   ],
   "p": [
    [
     "Keen Sight",
     "Critical damage +10%"
    ],
    [
     "Steady Aim",
     "Accuracy +10%"
    ],
    [
     "Dead Centre",
     "Critical rate +5% more"
    ]
   ],
   "u": [
    "Eye of the Eagle",
    "Deals a guaranteed critical to every foe"
   ]
  },
  "GU|T": {
   "name": "Desperado",
   "legend": "Last Desperado",
   "role": "Quick draw",
   "sig": "Acts first in round 1, and that first shot fires twice.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Quick Draw",
     "Deals 2 shots with Priority"
    ],
    [
     "Fan the Hammer",
     "Deals 4 shots to one foe"
    ]
   ],
   "p": [
    [
     "Gunfighter’s Nerve",
     "SPD +10% in round 1"
    ],
    [
     "Steady Nerve",
     "Evasion +5% in round 1"
    ],
    [
     "High Noon",
     "Round 1 shots +20%"
    ]
   ],
   "u": [
    "Last Desperado",
    "Deals 6 shots to random foes, all with Priority"
   ]
  },
  "GU|VA": {
   "name": "Reaper",
   "legend": "Grim Reaper",
   "role": "Executioner",
   "sig": "Shots absorb HP and finish foes below 15% HP.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Reaping Shot",
     "Deals gun damage; Absorbs HP"
    ],
    [
     "Death Mark",
     "Marks one foe; finishes it below 20% HP"
    ]
   ],
   "p": [
    [
     "Death’s Patience",
     "Finishing threshold +5%"
    ],
    [
     "Grave Hunger",
     "Drain +5%"
    ],
    [
     "Reaper’s Toll",
     "Finishing a foe restores 10% SP"
    ]
   ],
   "u": [
    "Grim Reaper",
    "Finishes every foe below 30% HP"
   ]
  },
  "GU|M": {
   "name": "Spellslinger",
   "legend": "Arcane Gunslinger",
   "role": "Elemental gunner",
   "sig": "Shots carry the element of your last spell and shred 1 shield.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Spell Round",
     "Deals gun damage of your last spell’s element"
    ],
    [
     "Arcane Volley",
     "Deals 3 shots of different elements to random foes"
    ]
   ],
   "p": [
    [
     "Arcane Chamber",
     "Shield shred on shots +1"
    ],
    [
     "Spell Chamber",
     "MAG +5%"
    ],
    [
     "Elemental Clip",
     "Elemental shots +10%"
    ]
   ],
   "u": [
    "Arcane Gunslinger",
    "Deals 6 elemental shots; each Shreds a shield"
   ]
  },
  "GU|C": {
   "name": "Exorcist",
   "legend": "Grand Exorcist",
   "role": "Undead hunter",
   "sig": "Bullets deal Light damage, +30% against ghosts and undead.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Holy Round",
     "Deals Light gun damage; +30% vs undead"
    ],
    [
     "Purify Round",
     "Deals Light damage; Dispels one ailment from an ally"
    ]
   ],
   "p": [
    [
     "Blessed Ammunition",
     "Light damage +10%"
    ],
    [
     "Holy Sight",
     "Reveals undead weaknesses"
    ],
    [
     "Sanctified Barrel",
     "Light shots heal an ally 10% of damage"
    ]
   ],
   "u": [
    "Grand Exorcism",
    "Deals heavy Light damage to all foes; double vs undead"
   ]
  },
  "GU|AP": {
   "name": "Grenadier",
   "legend": "Grand Grenadier",
   "role": "Bomb thrower",
   "sig": "Bomb items hit twice at 65% power each.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Grenade",
     "Deals Fire damage to all foes"
    ],
    [
     "Smoke Grenade",
     "Inflicts Blind on all foes"
    ]
   ],
   "p": [
    [
     "Demolitions",
     "Bomb damage +10%"
    ],
    [
     "Bomb Belt",
     "Carry 2 more bombs in battle"
    ],
    [
     "Cluster Bomb",
     "Bombs splash 25% to other foes"
    ]
   ],
   "u": [
    "Grand Bombardment",
    "Throws 5 bombs at random foes"
   ]
  },
  "GU|TA": {
   "name": "Big Game Hunter",
   "legend": "Apex Hunter",
   "role": "Beast slayer",
   "sig": "+30% damage to beasts and bosses.",
   "lead": "ATK and HP",
   "s": [
    [
     "Big Game Shot",
     "Deals heavy gun damage; +30% vs beasts"
    ],
    [
     "Trophy Shot",
     "Deals heavy gun damage; better drops from beasts"
    ]
   ],
   "p": [
    [
     "Tracker",
     "Critical chance +10% vs bosses"
    ],
    [
     "Hunter’s Pack",
     "Monster stats +5%"
    ],
    [
     "Apex Instinct",
     "Damage +15% vs bosses"
    ]
   ],
   "u": [
    "Apex Hunter",
    "Deals massive damage to one foe; double vs beasts and bosses"
   ]
  },
  "GU|ME": {
   "name": "Arms Dealer",
   "legend": "Arms Baron",
   "role": "Gun trader",
   "sig": "Your gun gains a random special effect each battle.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Special Order",
     "Equips a random gun effect for this battle"
    ],
    [
     "Premium Ammo",
     "Deals heavy gun damage; costs coins"
    ]
   ],
   "p": [
    [
     "Bulk Ammo",
     "Gun skills cost 10% less SP"
    ],
    [
     "Dealer’s Cut",
     "Battle coins +10%"
    ],
    [
     "Arms Baron’s Stock",
     "Random gun effects are stronger"
    ]
   ],
   "u": [
    "Arms Baron’s Arsenal",
    "Fires every gun effect at all foes"
   ]
  },
  "AR|T": {
   "name": "Sniper",
   "legend": "Phantom Marksman",
   "role": "Precision shooter",
   "sig": "One perfect shot from hiding.",
   "lead": "SPD and Crit",
   "s": [
    [
     "Phantom Shot",
     "Deals a critical bow shot from hiding"
    ],
    [
     "Hidden Volley",
     "Deals bow damage to all foes from hiding"
    ]
   ],
   "p": [
    [
     "Concealment",
     "Evasion +10% on turn 1"
    ],
    [
     "Sniper’s Patience",
     "Critical damage +10%"
    ],
    [
     "Ghost Arrow",
     "Ignores 15% DEF"
    ]
   ],
   "u": [
    "Phantom Marksman",
    "Deals one massive shot; never misses, ignores DEF"
   ]
  },
  "AR|VA": {
   "name": "Blood Hunter",
   "legend": "Crimson Hunter",
   "role": "Drain archer",
   "sig": "Arrows absorb HP. +20% against bleeding or poisoned foes.",
   "lead": "SPD and ATK",
   "s": [
    [
     "Blood Arrow",
     "Deals bow damage; Absorbs HP"
    ],
    [
     "Bloodletting",
     "Inflicts Poison; Absorbs HP each turn"
    ]
   ],
   "p": [
    [
     "Bloodscent",
     "Damage +10% vs poisoned foes"
    ],
    [
     "Hunter’s Hunger",
     "Drain +5%"
    ],
    [
     "Crimson Quiver",
     "Drain arrows Shred 1 shield on weakness"
    ]
   ],
   "u": [
    "Crimson Hunt",
    "Deals bow damage to all foes; Absorbs HP from each"
   ]
  },
  "AR|M": {
   "name": "Windwalker",
   "legend": "Storm Archer",
   "role": "Wind archer",
   "sig": "A gale strikes every foe.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Gale Volley",
     "Deals Wind damage to all foes"
    ],
    [
     "Tailwind",
     "Grants all allies SPD +15% for 3 turns"
    ]
   ],
   "p": [
    [
     "Wind Reader",
     "SPD +10%"
    ],
    [
     "Gale Step",
     "Evasion +5%"
    ],
    [
     "Eye of the Storm",
     "Wind damage +15%"
    ]
   ],
   "u": [
    "Storm Archer",
    "Deals heavy Wind and Thunder damage to all foes"
   ]
  },
  "AR|C": {
   "name": "Lightbringer",
   "legend": "Dawnbringer",
   "role": "Holy archer",
   "sig": "Light arrows restore HP to an ally (30% of the damage).",
   "lead": "SPD and MAG",
   "s": [
    [
     "Dawn Arrow",
     "Deals Light bow damage; Restores HP to one ally"
    ],
    [
     "Sunburst",
     "Deals Light damage to all foes; Restores HP to all allies"
    ]
   ],
   "p": [
    [
     "Radiance",
     "Healing +10%"
    ],
    [
     "Dawn Light",
     "MDEF +5%"
    ],
    [
     "Morning Star",
     "Light arrows heal 10% more"
    ]
   ],
   "u": [
    "Dawnbringer",
    "Deals Light damage to all foes; Restores HP to all allies"
   ]
  },
  "AR|AP": {
   "name": "Venom Fletcher",
   "legend": "Serpent Bow",
   "role": "Poison archer",
   "sig": "Arrows inflict Poison. Poisoned foes take +15% damage.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Venom Arrow",
     "Deals bow damage; inflicts Poison"
    ],
    [
     "Toxic Volley",
     "Inflicts Poison on all foes"
    ]
   ],
   "p": [
    [
     "Serpent Craft",
     "Poison damage +15%"
    ],
    [
     "Venom Craft",
     "Poison lasts 1 turn longer"
    ],
    [
     "Hydra Arrow",
     "Poisoned foes take +10% more"
    ]
   ],
   "u": [
    "Serpent Bow",
    "Deals bow damage to all foes; inflicts Poison on each"
   ]
  },
  "AR|TA": {
   "name": "Falconer",
   "legend": "Lord of Hawks",
   "role": "Companion archer",
   "sig": "A hawk strikes after each of your shots.",
   "lead": "SPD and HP",
   "s": [
    [
     "Hawk Strike",
     "You and your hawk strike one foe"
    ],
    [
     "Talon Dive",
     "Your hawk inflicts Blind on one foe"
    ]
   ],
   "p": [
    [
     "Falcon Bond",
     "Hawk damage +15%"
    ],
    [
     "Hawk Eye",
     "Accuracy +10%"
    ],
    [
     "Sky Hunter",
     "Hawk strikes Shred 1 shield"
    ]
   ],
   "u": [
    "Lord of Hawks",
    "A flock strikes all foes 3 times"
   ]
  },
  "AR|ME": {
   "name": "Wayfinder",
   "legend": "Grand Wayfinder",
   "role": "Traveller",
   "sig": "+1 drop roll in battles after a real trip.",
   "lead": "SPD and ATK",
   "s": [
    [
     "Lucky Arrow",
     "Deals bow damage; +1 drop roll"
    ],
    [
     "Merchant’s Arrow",
     "Deals bow damage; Steals coins"
    ]
   ],
   "p": [
    [
     "Trade Routes",
     "Coin drops +10%"
    ],
    [
     "Wayfarer’s Purse",
     "Shop prices -5%"
    ],
    [
     "Fortune’s Quiver",
     "Drop rolls +1 after a real trip"
    ]
   ],
   "u": [
    "Grand Wayfinder",
    "Deals bow damage to all foes; +2 drop rolls"
   ]
  },
  "T|VA": {
   "name": "Nightlord",
   "legend": "Eternal Nightlord",
   "role": "Stealth drainer",
   "sig": "The first hit each battle is a critical that absorbs HP.",
   "lead": "SPD and ATK",
   "s": [
    [
     "Night Ambush",
     "Deals a critical; Absorbs HP"
    ],
    [
     "Vampire Strike",
     "Deals critical damage with Priority; Absorbs HP"
    ]
   ],
   "p": [
    [
     "Darkling",
     "Evasion +5% at night"
    ],
    [
     "Night Fang",
     "Critical chance +5% at night"
    ],
    [
     "Blood Ambush",
     "First-hit drain +10%"
    ]
   ],
   "u": [
    "Eternal Nightlord",
    "Deals critical hits to all foes; Absorbs HP"
   ]
  },
  "T|M": {
   "name": "Illusionist",
   "legend": "Master of Mirages",
   "role": "Trickster caster",
   "sig": "Spells have a 25% chance to inflict Blind or Charm.",
   "lead": "SPD and MAG",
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
   "lead": "SPD and MAG",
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
     "Saint’s Thief",
     "Steals also Dispel one ailment from an ally"
    ]
   ],
   "u": [
    "Grand Inquisition",
    "Deals Light damage to all foes; Steals from each"
   ]
  },
  "T|AP": {
   "name": "Assassin",
   "legend": "Shadow Viper",
   "role": "Poison striker",
   "sig": "Poison stacks, and bursts on a critical hit.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Venom Strike",
     "Deals ATK damage; stacks Poison"
    ],
    [
     "Toxic Burst",
     "Bursts one foe’s Poison at double power"
    ]
   ],
   "p": [
    [
     "Toxic Edge",
     "Poison burst +20%"
    ],
    [
     "Venom Glands",
     "Poison damage +10%"
    ],
    [
     "Viper’s Kiss",
     "Critical Poison bursts +20%"
    ]
   ],
   "u": [
    "Shadow Viper",
    "Bursts all Poison on all foes at triple power"
   ]
  },
  "T|TA": {
   "name": "Trapper",
   "legend": "Master Trapper",
   "role": "Control",
   "sig": "Sets traps: a foe that attacks you may be stunned.",
   "lead": "SPD and HP",
   "s": [
    [
     "Snare",
     "Sets a trap: the next foe to attack is Stunned"
    ],
    [
     "Net Trap",
     "Inflicts Slow on all foes"
    ]
   ],
   "p": [
    [
     "Trapline",
     "Trap Stun chance +10%"
    ],
    [
     "Bait",
     "Lures +1 monster"
    ],
    [
     "Master Snare",
     "Trap Stun lasts 1 turn longer"
    ]
   ],
   "u": [
    "Master Trapper",
    "Traps every foe: all are Stunned"
   ]
  },
  "T|ME": {
   "name": "Smuggler",
   "legend": "Smuggler King",
   "role": "Loot finder",
   "sig": "Steals find rare items. Shop prices −10%.",
   "lead": "SPD and ATK",
   "s": [
    [
     "Contraband",
     "Steals a rare item"
    ],
    [
     "Black Market Deal",
     "Steals coins and an item"
    ]
   ],
   "p": [
    [
     "Black Market",
     "Shop prices -5% more"
    ],
    [
     "Fence",
     "Sale prices +10%"
    ],
    [
     "Smuggler’s Luck",
     "Rare steal chance +5%"
    ]
   ],
   "u": [
    "Smuggler King’s Haul",
    "Steals from every foe; rare items guaranteed"
   ]
  },
  "VA|M": {
   "name": "Warlock",
   "legend": "Lord of the Abyss",
   "role": "Dark caster",
   "sig": "Spells absorb 10% as HP. Dark damage +20%.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Abyss Bolt",
     "Deals Dark MAG damage; Absorbs HP"
    ],
    [
     "Dark Rite",
     "Grants self MAG +20%; Absorbs HP each turn"
    ]
   ],
   "p": [
    [
     "Dark Pact",
     "Dark damage +10%"
    ],
    [
     "Shadow Mind",
     "SP +10%"
    ],
    [
     "Abyssal Pact",
     "Spell drain +5%"
    ]
   ],
   "u": [
    "Lord of the Abyss",
    "Deals massive Dark damage to all foes; Absorbs HP"
   ]
  },
  "VA|C": {
   "name": "Dhampir",
   "legend": "Twilight Saint",
   "role": "Drain healer",
   "sig": "Drain heals the whole party, not just you.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Twilight Drain",
     "Absorbs HP; heals all allies"
    ],
    [
     "Twilight Ward",
     "Grants all allies Light and Dark resistance"
    ]
   ],
   "p": [
    [
     "Half-Blood",
     "Light and Dark resistance"
    ],
    [
     "Half Light",
     "MDEF +5%"
    ],
    [
     "Saint’s Blood",
     "Party drain heal +10%"
    ]
   ],
   "u": [
    "Twilight Saint",
    "Absorbs HP from all foes; heals all allies"
   ]
  },
  "VA|AP": {
   "name": "Plague Doctor",
   "legend": "Plague Lord",
   "role": "Plague caster",
   "sig": "Poisons and slows every foe.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Plague Cloud",
     "Inflicts Poison and Slow on all foes"
    ],
    [
     "Miasma Cloud",
     "Inflicts Blind and Poison on all foes"
    ]
   ],
   "p": [
    [
     "Miasma",
     "Poison damage +10%"
    ],
    [
     "Plague Mask",
     "Poison resistance"
    ],
    [
     "Pestilence",
     "Ailments on foes last 1 turn longer"
    ]
   ],
   "u": [
    "Plague Lord",
    "Inflicts Poison, Slow and Blind on all foes"
   ]
  },
  "VA|TA": {
   "name": "Lycan",
   "legend": "Lycan Lord",
   "role": "Night beast",
   "sig": "At night: ATK +25%, SPD +15%.",
   "lead": "ATK and HP",
   "s": [
    [
     "Feral Bite",
     "Deals ATK damage; Absorbs HP"
    ],
    [
     "Howl",
     "Grants self ATK +20% for 3 turns"
    ]
   ],
   "p": [
    [
     "Moonlit Beast",
     "SPD +5% at night"
    ],
    [
     "Wolf Blood",
     "HP +5%"
    ],
    [
     "Full Moon Rage",
     "Night ATK bonus +10%"
    ]
   ],
   "u": [
    "Lycan Lord",
    "Grants self ATK +50% and SPD +30% for 3 turns"
   ]
  },
  "VA|ME": {
   "name": "Usurer",
   "legend": "Count of Coin",
   "role": "Coin drainer",
   "sig": "Drain also steals coins.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Usury",
     "Absorbs HP and Steals coins"
    ],
    [
     "Compound Interest",
     "Absorbs HP; coins grow each turn"
    ]
   ],
   "p": [
    [
     "Interest",
     "Coin drain +10%"
    ],
    [
     "Ledger",
     "Coins found +5%"
    ],
    [
     "Blood Money",
     "Drain heal +10% when coins are stolen"
    ]
   ],
   "u": [
    "Count of Coin",
    "Absorbs HP and coins from all foes"
   ]
  },
  "M|C": {
   "name": "Sage",
   "legend": "Grand Sage",
   "role": "Dual caster",
   "sig": "Casts two elements at once. Party aura.",
   "lead": "MAG and MDEF",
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
     "Sage’s Aura",
     "All allies MAG +5%"
    ],
    [
     "Wisdom",
     "SP +5%"
    ],
    [
     "Sage’s Insight",
     "Dual-cast second element +15%"
    ]
   ],
   "u": [
    "Grand Convergence",
    "Deals heavy damage of all six elements to all foes"
   ]
  },
  "M|AP": {
   "name": "Hexer",
   "legend": "Grand Hexer",
   "role": "Curse caster",
   "sig": "Spells inflict a random ailment 20% of the time.",
   "lead": "MAG and SP",
   "s": [
    [
     "Hex Bolt",
     "Deals MAG damage; inflicts a random ailment"
    ],
    [
     "Curse Mark",
     "Inflicts a random ailment on all foes"
    ]
   ],
   "p": [
    [
     "Malice",
     "Ailment chance +10%"
    ],
    [
     "Venomous Mind",
     "MAG +5%"
    ],
    [
     "Hex Master",
     "Ailments on foes +1 turn"
    ]
   ],
   "u": [
    "Grand Hex",
    "Inflicts a random ailment on all foes; deals MAG damage"
   ]
  },
  "M|TA": {
   "name": "Dragon Tamer",
   "legend": "Dragon Emperor",
   "role": "Dragon caller",
   "sig": "Calls dragon fire on all foes.",
   "lead": "MAG and HP",
   "s": [
    [
     "Dragon Fire",
     "Deals Fire damage to all foes"
    ],
    [
     "Wyrm Roar",
     "Inflicts Stun on all foes at low chance"
    ]
   ],
   "p": [
    [
     "Dragon Bond",
     "Fire damage +10%"
    ],
    [
     "Scale Bond",
     "Monster DEF +10%"
    ],
    [
     "Dragonheart",
     "Dragon fire +15%"
    ]
   ],
   "u": [
    "Dragon Emperor",
    "Calls a dragon: massive Fire damage to all foes"
   ]
  },
  "M|ME": {
   "name": "Enchanter",
   "legend": "Arcane Magnate",
   "role": "Item caster",
   "sig": "Item effects in battle +30%. Buff items last 1 more turn.",
   "lead": "MAG and ATK",
   "s": [
    [
     "Enchant Item",
     "Uses an item at +50% strength"
    ],
    [
     "Charm Item",
     "Grants an item an extra effect this battle"
    ]
   ],
   "p": [
    [
     "Arcane Packaging",
     "Buff items last 1 turn longer"
    ],
    [
     "Enchanter’s Gold",
     "Shop prices -5%"
    ],
    [
     "Arcane Commerce",
     "Item effect bonus +10%"
    ]
   ],
   "u": [
    "Arcane Magnate",
    "Uses 3 items at once at full strength"
   ]
  },
  "C|AP": {
   "name": "Hospitaller",
   "legend": "Grand Hospitaller",
   "role": "Shield healer",
   "sig": "Healing past full HP becomes a shield.",
   "lead": "MAG and SP",
   "s": [
    [
     "Overheal",
     "Restores HP to one ally; the excess becomes a barrier"
    ],
    [
     "Triage",
     "Restores HP to all allies; most to the lowest"
    ]
   ],
   "p": [
    [
     "Field Hospital",
     "Barrier strength +10%"
    ],
    [
     "Medic’s Hands",
     "Healing +5%"
    ],
    [
     "Grand Ward",
     "Overheal barrier cap +10%"
    ]
   ],
   "u": [
    "Grand Hospital",
    "Restores HP to all allies; the excess becomes barriers"
   ]
  },
  "C|TA": {
   "name": "Druid",
   "legend": "Archdruid",
   "role": "Nature healer",
   "sig": "Heals reach your pets too. Pets restore 5% HP each turn.",
   "lead": "MAG and HP",
   "s": [
    [
     "Nature’s Touch",
     "Restores HP to one ally and your pets"
    ],
    [
     "Thorn Grove",
     "Inflicts Slow on all foes; your pets strike"
    ]
   ],
   "p": [
    [
     "Grove Heart",
     "Pet regen +2%"
    ],
    [
     "Leafbound",
     "Pet DEF +10%"
    ],
    [
     "Archdruid’s Grove",
     "Pets act with Priority on turn 1"
    ]
   ],
   "u": [
    "Archdruid’s Bloom",
    "Restores HP to all allies and pets; grants regen"
   ]
  },
  "C|ME": {
   "name": "Patron",
   "legend": "Golden Patron",
   "role": "Coin healer",
   "sig": "Spend coins in battle for a party heal that grows with the coins spent.",
   "lead": "MAG and ATK",
   "s": [
    [
     "Patronage",
     "Spends coins: Restores HP to all allies"
    ],
    [
     "Tithe",
     "Spends coins: grants all allies DEF up"
    ]
   ],
   "p": [
    [
     "Generous",
     "Coin heal +10%"
    ],
    [
     "Patron’s Purse",
     "Coins found +5%"
    ],
    [
     "Golden Grace",
     "Coin heal cap +10%"
    ]
   ],
   "u": [
    "Golden Patron",
    "Spends coins: fully restores all allies"
   ]
  },
  "AP|TA": {
   "name": "Shaman",
   "legend": "Great Shaman",
   "role": "Pet healer",
   "sig": "Pets restore 5% HP each turn. A fallen pet revives once per battle.",
   "lead": "MAG and HP",
   "s": [
    [
     "Spirit Mend",
     "Restores HP to your pets"
    ],
    [
     "Spirit Call",
     "Your pets deal Dark damage to all foes"
    ]
   ],
   "p": [
    [
     "Spirit Bond",
     "Pet regen +2%"
    ],
    [
     "Spirit Guide",
     "Pet MDEF +10%"
    ],
    [
     "Great Spirit",
     "Pet revive at full HP"
    ]
   ],
   "u": [
    "Great Shaman’s Ritual",
    "Revives and fully restores every pet"
   ]
  },
  "AP|ME": {
   "name": "Elixir Merchant",
   "legend": "Elixir Baron",
   "role": "Potion seller",
   "sig": "Potions restore 30% more. Brews sell for double.",
   "lead": "MAG and ATK",
   "s": [
    [
     "Elixir Sale",
     "Restores HP to one ally; earns coins"
    ],
    [
     "Bulk Brew",
     "Restores HP to all allies; earns coins"
    ]
   ],
   "p": [
    [
     "Brew Markup",
     "Brew sale price +10%"
    ],
    [
     "Brewmaster’s Stock",
     "Carry 2 more potions in battle"
    ],
    [
     "Elixir Monopoly",
     "Potion healing +10% more"
    ]
   ],
   "u": [
    "Elixir Baron",
    "Restores HP and SP to all allies"
   ]
  },
  "TA|ME": {
   "name": "Caravaneer",
   "legend": "Caravan King",
   "role": "Beast trader",
   "sig": "Pets find items after battles. Mounts ride 20% farther.",
   "lead": "HP and ATK",
   "s": [
    [
     "Caravan Charge",
     "Your pets deal damage; find an item"
    ],
    [
     "Pack Mule",
     "Grants your pets DEF +15%; finds an item"
    ]
   ],
   "p": [
    [
     "Pack Animals",
     "Mount range +10%"
    ],
    [
     "Caravan Route",
     "Shop prices -5%"
    ],
    [
     "Caravan Fortune",
     "Pet item finds +1"
    ]
   ],
   "u": [
    "Caravan King",
    "Every pet attacks all foes; +1 drop roll"
   ]
  }
 }
};
