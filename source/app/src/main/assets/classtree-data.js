/* v0.45 stage 2: class tree data for the 20 classes and their 190 hybrids (generated from the class network plan). */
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
  },
  "GD": {
   "name": "Guardian",
   "weapons": "Spear, hammer",
   "stats": [
    "DEF",
    "HP",
    "MDEF"
   ],
   "specials": [
    [
     "Stalwart",
     "Ailment resistance +20%"
    ],
    [
     "Long Taunt",
     "Taunt lasts 1 turn longer"
    ]
   ],
   "real": [],
   "skills": [
    [
     "Shield Wall",
     "buff",
     "Grants all allies DEF up for 3 turns"
    ],
    [
     "Taunt Strike",
     "hit",
     "Deals ATK damage and draws foe attacks"
    ],
    [
     "Bulwark Bash",
     "hit",
     "Deals ATK damage; may inflict Stun"
    ],
    [
     "Intercept",
     "buff",
     "Takes the next hit aimed at one ally"
    ],
    [
     "Iron Stance",
     "buff",
     "Grants self DEF and MDEF up; lowers SPD"
    ],
    [
     "Aegis",
     "buff",
     "Grants a barrier to all allies"
    ]
   ],
   "cap": "Unbreakable",
   "ring": 1
  },
  "CA": {
   "name": "Cartographer",
   "weapons": "Bow, dagger",
   "stats": [
    "SPD",
    "Crit",
    "MDEF"
   ],
   "specials": [
    [
     "Surveyor’s Eye",
     "Reveals foe weaknesses at battle start"
    ],
    [
     "Field Notes",
     "EXP +10%"
    ]
   ],
   "real": [
    [
     "New Ground",
     "All stats +5% in places visited for the first time"
    ],
    [
     "Mapmaker",
     "Reveals rare monsters on the map after new visits"
    ]
   ],
   "skills": [
    [
     "Survey",
     "buff",
     "Reveals all foe weaknesses"
    ],
    [
     "Marked Shot",
     "hit",
     "Deals bow damage and marks the foe"
    ],
    [
     "Shortcut",
     "buff",
     "Grants an extra turn"
    ],
    [
     "Ambush Map",
     "buff",
     "Grants all allies first strike +20%"
    ],
    [
     "Compass Throw",
     "hit",
     "Deals dagger damage; never misses"
    ],
    [
     "Grand Atlas",
     "buff",
     "Grants all allies all stats up in new places"
    ]
   ],
   "cap": "World Reader",
   "ring": 5
  },
  "WF": {
   "name": "Wayfarer",
   "weapons": "Spear, bow",
   "stats": [
    "HP",
    "SPD",
    "ATK"
   ],
   "specials": [
    [
     "Second Wind",
     "Restores 10% HP once per battle"
    ],
    [
     "Light Pack",
     "Finds a spare Potion after some battles (25%)"
    ]
   ],
   "real": [
    [
     "Long Walk",
     "Stats rise with distance walked today"
    ],
    [
     "Road Feet",
     "Mount and walking distance counts +10%"
    ]
   ],
   "skills": [
    [
     "Trail Strike",
     "hit",
     "Deals ATK damage that grows with km walked today"
    ],
    [
     "Rest Stop",
     "heal",
     "Restores HP to self"
    ],
    [
     "Long Stride",
     "buff",
     "Grants an extra turn"
    ],
    [
     "Trek Shot",
     "hit",
     "Deals bow damage from range"
    ],
    [
     "Pathfinder’s Eye",
     "buff",
     "Reveals foe weaknesses"
    ],
    [
     "Endless March",
     "buff",
     "Grants all allies buffs that grow with distance walked"
    ]
   ],
   "cap": "Endless Road",
   "ring": 6
  },
  "SG": {
   "name": "Stargazer",
   "weapons": "Staff, bow",
   "stats": [
    "MAG",
    "MDEF",
    "SP"
   ],
   "specials": [
    [
     "Star Chart",
     "Spell SP cost −10% at night"
    ],
    [
     "Clear Sky",
     "Grants Blind resistance"
    ]
   ],
   "real": [
    [
     "Moon Phase",
     "Spells shift with the real moon phase"
    ],
    [
     "Night Sky",
     "All stats +10% at night"
    ]
   ],
   "skills": [
    [
     "Starlight",
     "magic",
     "Deals Light damage to one foe"
    ],
    [
     "Moonbeam",
     "heal",
     "Restores HP; grows with the moon"
    ],
    [
     "Comet",
     "magic",
     "Deals MAG damage to all foes"
    ],
    [
     "Star Sign",
     "buff",
     "Grants all allies a buff by moon phase"
    ],
    [
     "Eclipse",
     "debuff",
     "Inflicts Blind on all foes"
    ],
    [
     "Meteor Shower",
     "magic",
     "Deals heavy MAG damage to all foes"
    ]
   ],
   "cap": "Celestial Mind",
   "ring": 9
  },
  "GE": {
   "name": "Geomancer",
   "weapons": "Staff, hammer",
   "stats": [
    "MAG",
    "DEF",
    "HP"
   ],
   "specials": [
    [
     "Weather Sense",
     "Spells +10% when they match the real weather"
    ],
    [
     "Terrain Bond",
     "All stats +5% on matching terrain"
    ]
   ],
   "real": [],
   "skills": [
    [
     "Stone Spike",
     "magic",
     "Deals Earth damage to one foe"
    ],
    [
     "Quake",
     "magic",
     "Deals Earth damage to all grounded foes"
    ],
    [
     "Rain Call",
     "buff",
     "Summons rain: Water and Thunder up"
    ],
    [
     "Mud Snare",
     "debuff",
     "Inflicts Slow on one foe"
    ],
    [
     "Earthen Ward",
     "buff",
     "Grants one ally a stone barrier"
    ],
    [
     "Landslide",
     "magic",
     "Deals heavy Earth damage to all foes"
    ]
   ],
   "cap": "World Shaper’s Will",
   "ring": 11
  },
  "CH": {
   "name": "Chronomancer",
   "weapons": "Staff, dagger",
   "stats": [
    "SPD",
    "MAG",
    "SP"
   ],
   "specials": [
    [
     "Quick Hands",
     "Turn-order spells cost 10% less SP"
    ],
    [
     "Steady Clock",
     "Grants Slow and Stop resistance"
    ]
   ],
   "real": [
    [
     "Dawn and Dusk",
     "Spells shift with the time of day"
    ],
    [
     "Chime Keeper",
     "Alarm trips grant Chimes (max 3)"
    ]
   ],
   "skills": [
    [
     "Haste",
     "buff",
     "Moves one ally up the turn order"
    ],
    [
     "Slow",
     "buff",
     "Pushes one foe down the turn order"
    ],
    [
     "Time Bomb",
     "hit",
     "Deals heavy damage 2 turns later"
    ],
    [
     "Rewind",
     "heal",
     "Restores the HP one ally lost since its last turn"
    ],
    [
     "Borrowed Time",
     "buff",
     "Grants an extra turn now; skips one later"
    ],
    [
     "Stop",
     "buff",
     "One foe loses its next turn (once per battle)"
    ]
   ],
   "cap": "Timeless Body",
   "ring": 12
  },
  "HE": {
   "name": "Hermit",
   "weapons": "Staff, fist",
   "stats": [
    "MDEF",
    "HP",
    "SP"
   ],
   "specials": [
    [
     "Inner Calm",
     "Ailment resistance +15%"
    ],
    [
     "Frugal",
     "Item effects last longer"
    ]
   ],
   "real": [
    [
     "Stillness",
     "Gathers charge while you stay in one place"
    ],
    [
     "Deep Rest",
     "Fully restores HP and SP after 6 hours still"
    ]
   ],
   "skills": [
    [
     "Meditate",
     "heal",
     "Restores SP to self"
    ],
    [
     "Still Strike",
     "hit",
     "Deals fist damage; stronger if you stayed still"
    ],
    [
     "Calm Mind",
     "cure",
     "Dispels one ailment"
    ],
    [
     "Stone Skin",
     "buff",
     "Grants self DEF up for 3 turns"
    ],
    [
     "Patience",
     "buff",
     "Next skill +60%"
    ],
    [
     "Mountain’s Weight",
     "hit",
     "Deals massive damage to one foe"
    ]
   ],
   "cap": "Mountain Heart",
   "ring": 13
  },
  "PI": {
   "name": "Pilgrim",
   "weapons": "Staff, fist",
   "stats": [
    "HP",
    "MDEF",
    "ATK"
   ],
   "specials": [
    [
     "Devotion",
     "Healing received +10%"
    ],
    [
     "Steady Faith",
     "Grants Charm and Fear resistance"
    ]
   ],
   "real": [
    [
     "Saved Places",
     "Grants bonuses near your 5 saved places"
    ],
    [
     "Visit Streak",
     "Grows stronger each day of your visit streak"
    ]
   ],
   "skills": [
    [
     "Palm Strike",
     "hit",
     "Deals fist damage to one foe"
    ],
    [
     "Vow",
     "buff",
     "Next skill +30%"
    ],
    [
     "Pilgrim’s Rest",
     "heal",
     "Restores HP to self and one ally"
    ],
    [
     "Sacred Ground",
     "buff",
     "Grants all allies DEF and MDEF up"
    ],
    [
     "Penance Strike",
     "magic",
     "Deals Light fist damage to one foe"
    ],
    [
     "Long Road Prayer",
     "heal",
     "Restores HP to and revives all allies"
    ]
   ],
   "cap": "Eternal Path",
   "ring": 15
  },
  "BA": {
   "name": "Bard",
   "weapons": "Dagger, staff",
   "stats": [
    "SPD",
    "SP",
    "MAG"
   ],
   "specials": [
    [
     "Long Song",
     "Songs last 1 turn longer"
    ],
    [
     "Crowd Favour",
     "Shop prices −5%"
    ]
   ],
   "real": [],
   "skills": [
    [
     "Rally Song",
     "buff",
     "Grants all allies ATK up"
    ],
    [
     "Lullaby",
     "debuff",
     "Inflicts Sleep on one foe"
    ],
    [
     "Quick Tempo",
     "buff",
     "Grants an extra turn"
    ],
    [
     "Dissonance",
     "hit",
     "Deals Sound damage to all foes"
    ],
    [
     "Ballad of Valour",
     "buff",
     "Grants all allies DEF up and regen"
    ],
    [
     "Encore",
     "buff",
     "Repeats your last song at 0 SP"
    ]
   ],
   "cap": "Golden Voice",
   "ring": 18
  }
 },
 "hybrids": {
  "W|GD": {
   "name": "Vanguard",
   "legend": "Iron Vanguard",
   "role": "Front-line tank",
   "sig": "Takes the hit for any ally below half HP, and counters while guarding.",
   "lead": "HP and DEF",
   "s": [
    [
     "Bulwark Charge",
     "Deals ATK damage to one foe; grants self Guard"
    ],
    [
     "Shoulder Check",
     "Deals ATK damage; Taunts the foe for 1 turn"
    ]
   ],
   "p": [
    [
     "Shield Brother",
     "Allies below half HP take 15% less damage"
    ],
    [
     "Hold the Line",
     "DEF +10% while an ally is below half HP"
    ],
    [
     "Unyielding",
     "Counters deal +20% while guarding"
    ]
   ],
   "u": [
    "Iron Vanguard’s Stand",
    "For 2 turns, takes every hit aimed at allies; counters each one"
   ]
  },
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
  "W|CA": {
   "name": "Conqueror",
   "legend": "World Conqueror",
   "role": "Claiming fighter",
   "sig": "ATK +2% per new place visited this week (up to +15%).",
   "lead": "HP and SPD",
   "s": [
    [
     "Banner Strike",
     "Deals ATK damage; +5% per new place this week"
    ],
    [
     "Plant the Flag",
     "Grants all allies ATK +10% for 3 turns; more in new places"
    ]
   ],
   "p": [
    [
     "Conqueror’s Pride",
     "ATK +5% in places visited for the first time"
    ],
    [
     "Banner Bearer",
     "DEF +5% in places visited for the first time"
    ],
    [
     "Conqueror’s Will",
     "First battle in a new place: acts first"
    ]
   ],
   "u": [
    "World Conquest",
    "Deals massive damage to all foes; grows with places claimed this week"
   ]
  },
  "W|WF": {
   "name": "Mercenary",
   "legend": "Mercenary King",
   "role": "Wandering blade",
   "sig": "ATK +1% per km walked today (up to +15%).",
   "lead": "HP and SPD",
   "s": [
    [
     "Road Cleave",
     "Deals ATK damage to two foes; grows with km walked today"
    ],
    [
     "Hired Blade",
     "Deals ATK damage twice to one foe"
    ]
   ],
   "p": [
    [
     "Sellsword’s Stamina",
     "Restores 3% HP each turn after a 1 km walk"
    ],
    [
     "Road Hardened",
     "HP +1% per km walked today (up to +10%)"
    ],
    [
     "Veteran’s Pay",
     "Battle coins +10% after a 1 km walk"
    ]
   ],
   "u": [
    "Mercenary King’s Toll",
    "Deals massive damage to one foe; Steals coins from it"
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
  "W|SG": {
   "name": "Starblade",
   "legend": "Blade of the Stars",
   "role": "Moon fighter",
   "sig": "Full moon: criticals +20%. New moon: ignores 30% DEF.",
   "lead": "HP and MAG",
   "s": [
    [
     "Lunar Edge",
     "Deals Light sword damage; bonus by moon phase"
    ],
    [
     "Eclipse Cut",
     "Deals Dark and Light damage to one foe"
    ]
   ],
   "p": [
    [
     "Starlit Stance",
     "Crit by full moon, DEF shred by new moon, +5% more"
    ],
    [
     "Moon Reader",
     "Shows the moon phase bonus in battle"
    ],
    [
     "Celestial Steel",
     "Light damage +10%"
    ]
   ],
   "u": [
    "Blade of the Stars",
    "Deals massive Light damage to all foes; ignores 30% DEF"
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
  "W|GE": {
   "name": "Earthbreaker",
   "legend": "Mountain Breaker",
   "role": "Quake fighter",
   "sig": "Melee skills send a tremor: 25% splash to other foes, more on rocky ground.",
   "lead": "HP and MAG",
   "s": [
    [
     "Fault Line",
     "Deals Earth damage to one foe; 25% splash to others"
    ],
    [
     "Aftershock",
     "Deals Earth damage to all foes; weaker than Fault Line"
    ]
   ],
   "p": [
    [
     "Grounded",
     "DEF +10% on rocky ground"
    ],
    [
     "Rock Skin",
     "Damage taken -5% on rocky ground"
    ],
    [
     "Tremor Mastery",
     "Splash damage +15%"
    ]
   ],
   "u": [
    "Mountain Breaker",
    "Deals massive Earth damage to all foes; may inflict Stun"
   ]
  },
  "W|CH": {
   "name": "Blade of Ages",
   "legend": "Ageless Warlord",
   "role": "Long-fight fighter",
   "sig": "ATK +5% each round the battle lasts (up to +30%).",
   "lead": "HP and SPD",
   "s": [
    [
     "Patient Blade",
     "Deals ATK damage; +10% per round passed"
    ],
    [
     "Long Siege",
     "Grants self ATK +5% per round passed (up to +25%) for 3 turns"
    ]
   ],
   "p": [
    [
     "Battle-Worn",
     "DEF +3% each round (up to +15%)"
    ],
    [
     "Timeworn Blade",
     "Critical chance +2% each round (up to +10%)"
    ],
    [
     "Endless War",
     "Battle-round bonuses start from round 2"
    ]
   ],
   "u": [
    "Ageless Onslaught",
    "Deals 5 hits to one foe; each hit +10% per round passed"
   ]
  },
  "W|HE": {
   "name": "Swordsaint",
   "legend": "Sword Saint of the Peak",
   "role": "Patient fighter",
   "sig": "Each hour still adds +5% to your first skill (up to +30%).",
   "lead": "HP and MDEF",
   "s": [
    [
     "Still Cut",
     "Deals ATK damage; +10% per hour still"
    ],
    [
     "Iai",
     "Deals a critical with Priority on turn 1"
    ]
   ],
   "p": [
    [
     "Mountain Calm",
     "Ailment resistance +15%"
    ],
    [
     "Calm Blade",
     "SP +10%"
    ],
    [
     "Empty Mind",
     "First skill each battle costs 0 SP"
    ]
   ],
   "u": [
    "Sword Saint’s Single Stroke",
    "Deals one massive critical; never misses"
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
  "W|PI": {
   "name": "Oathsworn",
   "legend": "Oathbound Champion",
   "role": "Vow fighter",
   "sig": "Visiting a saved place grants a Vow: your first skill deals +30%.",
   "lead": "HP and MDEF",
   "s": [
    [
     "Oath Strike",
     "Deals ATK damage; +30% while a Vow is held"
    ],
    [
     "Vow of Steel",
     "Grants self a Vow: next skill +30%"
    ]
   ],
   "p": [
    [
     "Sworn Shield",
     "DEF +10% near saved places"
    ],
    [
     "Pilgrim’s Arm",
     "HP +5% on streak days"
    ],
    [
     "Oathkeeper",
     "While a Vow is held, damage taken -10%"
    ]
   ],
   "u": [
    "Oathbound Judgment",
    "Deals massive damage to one foe; Restores HP to all allies"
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
  "W|BA": {
   "name": "Skald",
   "legend": "Saga Warlord",
   "role": "War singer",
   "sig": "Every 3 hits you land: the party gains ATK +15% for 2 turns.",
   "lead": "HP and SPD",
   "s": [
    [
     "War Chant",
     "Deals ATK damage; grants all allies ATK +10%"
    ],
    [
     "Battle Hymn",
     "Grants all allies DEF +10%; deals ATK damage"
    ]
   ],
   "p": [
    [
     "Rousing Voice",
     "Songs last 1 turn longer"
    ],
    [
     "Saga Teller",
     "Party ATK bonus lasts 1 turn longer"
    ],
    [
     "Heroic Verse",
     "Every 3rd hit also restores 5% HP to all allies"
    ]
   ],
   "u": [
    "Saga of the Warlord",
    "Grants all allies ATK +30% and a free attack"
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
  "GD|BS": {
   "name": "Ironclad",
   "legend": "Living Fortress",
   "role": "Armour tank",
   "sig": "Each hit taken hardens your armour: DEF +3% (up to +30%).",
   "lead": "DEF and ATK",
   "s": [
    [
     "Rivet Bash",
     "Deals ATK damage; grants self DEF +10%"
    ],
    [
     "Iron Hide",
     "Grants self DEF +20% and MDEF +10% for 3 turns"
    ]
   ],
   "p": [
    [
     "Plated",
     "Damage taken -5%"
    ],
    [
     "Rivet Work",
     "Armour hardening stacks faster"
    ],
    [
     "Bastion Body",
     "Hardening also grants MDEF"
    ]
   ],
   "u": [
    "Living Fortress",
    "Grants self DEF +100% for 3 turns; Taunts all foes"
   ]
  },
  "GD|GU": {
   "name": "Turret Knight",
   "legend": "Iron Citadel",
   "role": "Fortress gunner",
   "sig": "While guarding, fires a free shot (50% power) at each foe that attacks, up to 3 a round.",
   "lead": "DEF and ATK",
   "s": [
    [
     "Covering Fire",
     "Grants self Guard; fires at one foe"
    ],
    [
     "Suppressing Fire",
     "Deals gun damage to all foes; lowers their ATK"
    ]
   ],
   "p": [
    [
     "Turret Stance",
     "Free shots while guarding deal 60% power"
    ],
    [
     "Gun Turret",
     "Free shot limit +1 per round"
    ],
    [
     "Fortress Aim",
     "Free shots never miss"
    ]
   ],
   "u": [
    "Citadel Barrage",
    "Guards all allies for 1 turn; fires at every attacker"
   ]
  },
  "GD|AR": {
   "name": "Sentry",
   "legend": "Watchtower Lord",
   "role": "Ranged guard",
   "sig": "Shoots (50% power) any foe that attacks a protected ally, up to 3 a round.",
   "lead": "DEF and SPD",
   "s": [
    [
     "Overwatch",
     "Protects one ally; shoots the next foe that attacks it"
    ],
    [
     "Covering Volley",
     "Shoots every foe that attacked last round"
    ]
   ],
   "p": [
    [
     "Eagle Post",
     "Critical chance +8% while protecting"
    ],
    [
     "Spotter",
     "Accuracy +10%"
    ],
    [
     "Tower Shield",
     "Protected allies take 10% less damage"
    ]
   ],
   "u": [
    "Watchtower Volley",
    "Protects all allies; Deals ATK damage to all foes"
   ]
  },
  "GD|CA": {
   "name": "Frontier Guard",
   "legend": "Shield of the Frontier",
   "role": "Frontier tank",
   "sig": "Takes 20% less damage in places visited for the first time.",
   "lead": "DEF and SPD",
   "s": [
    [
     "Border Wall",
     "Grants all allies DEF up for 3 turns"
    ],
    [
     "Frontier Watch",
     "Reveals all foes; all allies DEF +10%"
    ]
   ],
   "p": [
    [
     "Frontier Grit",
     "HP +10% in new places"
    ],
    [
     "Border Scout",
     "SPD +5% in new places"
    ],
    [
     "Holdfast",
     "Damage taken in new places -5% more"
    ]
   ],
   "u": [
    "Shield of the Frontier",
    "All allies take 40% less damage for 2 turns"
   ]
  },
  "GD|WF": {
   "name": "Escort Knight",
   "legend": "Shield of the Road",
   "role": "Travel tank",
   "sig": "DEF +1% per km walked today (up to +15%).",
   "lead": "DEF and HP",
   "s": [
    [
     "Escort Shield",
     "Protects one ally; grows with km walked today"
    ],
    [
     "Road Shield",
     "Grants self Guard; restores 3% HP per km walked today"
    ]
   ],
   "p": [
    [
     "Road Guard",
     "DEF +5% after a 1 km walk"
    ],
    [
     "Long March",
     "HP +5% after a 1 km walk"
    ],
    [
     "Caravan Wall",
     "Escort bonus also gives MDEF"
    ]
   ],
   "u": [
    "Shield of the Road",
    "Grants all allies a barrier that grows with km walked"
   ]
  },
  "GD|T": {
   "name": "Shadowguard",
   "legend": "Unseen Bulwark",
   "role": "Evasive tank",
   "sig": "Draws attacks; the first attack each round misses half the time. A dodge may steal an item.",
   "lead": "DEF and SPD",
   "s": [
    [
     "Shadow Taunt",
     "Taunts all foes; Evasion +20% for 2 turns"
    ],
    [
     "Vanish",
     "Evades all attacks for 1 turn; draws attacks next turn"
    ]
   ],
   "p": [
    [
     "Slippery",
     "Evasion +5%"
    ],
    [
     "Swift Guard",
     "SPD +5%"
    ],
    [
     "Ghost Shield",
     "Dodges restore 3% HP"
    ]
   ],
   "u": [
    "Unseen Bulwark",
    "Taunts all foes; evades every attack for 1 turn"
   ]
  },
  "GD|VA": {
   "name": "Blood Bulwark",
   "legend": "Crimson Rampart",
   "role": "Drain tank",
   "sig": "20% of the damage you block is drained back as HP.",
   "lead": "DEF and ATK",
   "s": [
    [
     "Blood Rampart",
     "Grants self Guard; Absorbs HP from one foe"
    ],
    [
     "Sanguine Wall",
     "Taunts all foes; Absorbs HP from each attacker"
    ]
   ],
   "p": [
    [
     "Sanguine Plate",
     "Block drain +10%"
    ],
    [
     "Iron Thirst",
     "Drain +5%"
    ],
    [
     "Crimson Bulwark",
     "Blocked drain also heals allies"
    ]
   ],
   "u": [
    "Crimson Rampart",
    "Grants all allies Guard; Absorbs HP from all foes"
   ]
  },
  "GD|SG": {
   "name": "Moonshield",
   "legend": "Shield of the Moon",
   "role": "Lunar tank",
   "sig": "Damage cut grows with the moon, up to 25% at full moon.",
   "lead": "DEF and MAG",
   "s": [
    [
     "Lunar Ward",
     "Grants one ally a barrier by moon phase"
    ],
    [
     "Phase Guard",
     "Grants all allies a barrier sized by moon phase"
    ]
   ],
   "p": [
    [
     "Moon-Tempered",
     "MDEF +10% at night"
    ],
    [
     "Night Bulwark",
     "DEF +5% at night"
    ],
    [
     "Full Moon Aegis",
     "Damage cut +10% at full moon"
    ]
   ],
   "u": [
    "Shield of the Moon",
    "All allies take 50% less damage for 1 turn"
   ]
  },
  "GD|M": {
   "name": "Spellshield",
   "legend": "Arcane Bastion",
   "role": "Magic tank",
   "sig": "Takes half of the spell damage aimed at allies. Guard reflects 20% of spells.",
   "lead": "DEF and MAG",
   "s": [
    [
     "Spell Ward",
     "Grants all allies MDEF up for 3 turns"
    ],
    [
     "Counterspell",
     "Reflects the next spell at its caster"
    ]
   ],
   "p": [
    [
     "Arcane Plating",
     "MDEF +10%"
    ],
    [
     "Mana Plate",
     "Restores 3 SP when hit by a spell"
    ],
    [
     "Arcane Absorption",
     "Spells blocked restore 10% HP"
    ]
   ],
   "u": [
    "Arcane Bastion",
    "Reflects all spells for 1 turn"
   ]
  },
  "GD|GE": {
   "name": "Stonewall",
   "legend": "Earthen Colossus",
   "role": "Rock tank",
   "sig": "Raises a stone wall: party takes 30% less damage for 2 turns.",
   "lead": "DEF and MAG",
   "s": [
    [
     "Stone Wall",
     "Grants all allies DEF up; bonus on rocky ground"
    ],
    [
     "Rockfall Guard",
     "Grants self DEF up; deals Earth damage to all foes"
    ]
   ],
   "p": [
    [
     "Bedrock",
     "Grants Stun resistance"
    ],
    [
     "Stone Pillar",
     "HP +5%"
    ],
    [
     "Living Wall",
     "Stone wall lasts 1 turn longer"
    ]
   ],
   "u": [
    "Earthen Colossus",
    "Raises a wall: all allies take 50% less damage for 2 turns"
   ]
  },
  "GD|CH": {
   "name": "Hourguard",
   "legend": "Guardian of Hours",
   "role": "Time tank",
   "sig": "Damage taken lands on your next turn, 20% smaller.",
   "lead": "DEF and SPD",
   "s": [
    [
     "Delay Guard",
     "Delays the next hit on one ally by 1 turn"
    ],
    [
     "Time Buffer",
     "Grants one ally: next damage arrives 1 turn later, halved"
    ]
   ],
   "p": [
    [
     "Slow Bleed",
     "Delayed damage -5% more"
    ],
    [
     "Patient Guard",
     "DEF +5% each round (up to +15%)"
    ],
    [
     "Frozen Hour",
     "Delayed damage cut +10%"
    ]
   ],
   "u": [
    "Guardian of Hours",
    "Delays all damage to allies for 1 turn, then cuts it in half"
   ]
  },
  "GD|HE": {
   "name": "Monolith",
   "legend": "Eternal Monolith",
   "role": "Immovable tank",
   "sig": "Shrugs off the first Slow, Stun or turn push each battle.",
   "lead": "DEF and MDEF",
   "s": [
    [
     "Rooted Stance",
     "Grants self DEF and MDEF up; cannot be pushed"
    ],
    [
     "Stillness Guard",
     "Grants self Guard for 2 turns; cannot be moved"
    ]
   ],
   "p": [
    [
     "Unshaken",
     "Grants Slow resistance"
    ],
    [
     "Deep Roots",
     "HP +10% after 2 hours still"
    ],
    [
     "Unmoving",
     "Stun and Slow resistance"
    ]
   ],
   "u": [
    "Eternal Monolith",
    "Ignores all damage for 1 turn; Taunts all foes"
   ]
  },
  "GD|C": {
   "name": "Templar",
   "legend": "High Templar",
   "role": "Holy shield",
   "sig": "Guard also heals the protected ally by 5% of your max HP.",
   "lead": "DEF and MAG",
   "s": [
    [
     "Sacred Guard",
     "Protects one ally; Restores its HP"
    ],
    [
     "Sanctified Guard",
     "Protects all allies for 1 turn; Restores 5% HP each"
    ]
   ],
   "p": [
    [
     "Templar’s Faith",
     "Healing received +10%"
    ],
    [
     "Templar’s Ward",
     "Light resistance"
    ],
    [
     "Holy Bulwark",
     "Guard healing +5%"
    ]
   ],
   "u": [
    "High Templar’s Aegis",
    "Grants all allies a barrier; Dispels their ailments"
   ]
  },
  "GD|PI": {
   "name": "Sanctuary Knight",
   "legend": "Keeper of Sanctuary",
   "role": "Home tank",
   "sig": "DEF +25% in battles near home or a saved place.",
   "lead": "DEF and HP",
   "s": [
    [
     "Hallowed Ground",
     "Grants all allies DEF up; more near saved places"
    ],
    [
     "Pilgrim’s Shield",
     "Grants one ally a barrier; more near saved places"
    ]
   ],
   "p": [
    [
     "Home Ward",
     "MDEF +10% near saved places"
    ],
    [
     "Home Ground",
     "HP +10% near home"
    ],
    [
     "Sanctuary Oath",
     "Saved-place bonus also gives MDEF"
    ]
   ],
   "u": [
    "Keeper of Sanctuary",
    "All allies are immune to damage for 1 turn"
   ]
  },
  "GD|AP": {
   "name": "Aegis Medic",
   "legend": "Grand Aegis",
   "role": "Item tank",
   "sig": "Using an item keeps your Guard. Healing items also add a shield.",
   "lead": "DEF and MAG",
   "s": [
    [
     "Shield Draught",
     "Uses a potion on one ally and grants it a barrier"
    ],
    [
     "Barrier Tonic",
     "Grants all allies a barrier from one potion"
    ]
   ],
   "p": [
    [
     "Steady Hands",
     "Item healing +15%"
    ],
    [
     "Potion Belt",
     "Carry 2 more potions in battle"
    ],
    [
     "Alchemic Aegis",
     "Item barriers +20%"
    ]
   ],
   "u": [
    "Grand Aegis",
    "Restores HP to all allies; grants each a barrier"
   ]
  },
  "GD|TA": {
   "name": "Beastguard",
   "legend": "Alpha Guardian",
   "role": "Monster tank",
   "sig": "Your monsters take 25% less damage while you guard, and can guard you in turn.",
   "lead": "DEF and HP",
   "s": [
    [
     "Beast Wall",
     "Your monsters guard you for 1 turn"
    ],
    [
     "Pack Shield",
     "Your monsters Taunt all foes for 1 turn"
    ]
   ],
   "p": [
    [
     "Den Guard",
     "Monster DEF +10%"
    ],
    [
     "Den Mother",
     "Monster HP +10%"
    ],
    [
     "Shared Guard",
     "You guard monsters below half HP automatically"
    ]
   ],
   "u": [
    "Alpha Guardian",
    "You and your monsters take 50% less damage for 2 turns"
   ]
  },
  "GD|BA": {
   "name": "Herald",
   "legend": "Herald of Kings",
   "role": "Banner support",
   "sig": "A battle cry draws attacks to you and gives the party DEF +15%.",
   "lead": "DEF and SPD",
   "s": [
    [
     "Battle Cry",
     "Taunts all foes; grants all allies DEF +15%"
    ],
    [
     "Rally Cry",
     "Grants all allies ATK +10% and DEF +10%"
    ]
   ],
   "p": [
    [
     "Herald’s Voice",
     "Taunt lasts 1 turn longer"
    ],
    [
     "Heraldry",
     "Taunt draws +1 turn"
    ],
    [
     "Royal Herald",
     "Battle cry DEF bonus +5%"
    ]
   ],
   "u": [
    "Herald of Kings",
    "Grants all allies DEF and MDEF +30% for 3 turns"
   ]
  },
  "GD|ME": {
   "name": "Caravan Guard",
   "legend": "Golden Escort",
   "role": "Paid protector",
   "sig": "Coins soak up part of the damage you take (up to 20%).",
   "lead": "DEF and ATK",
   "s": [
    [
     "Paid Escort",
     "Protects one ally; spends coins to cut damage"
    ],
    [
     "Gold Shield",
     "Spends coins: grants all allies a barrier"
    ]
   ],
   "p": [
    [
     "Gold Plating",
     "Coin soak +5%"
    ],
    [
     "Hired Escort",
     "Coins found +10%"
    ],
    [
     "Golden Wall",
     "Coin soak cap +10%"
    ]
   ],
   "u": [
    "Golden Escort",
    "Spends coins: all allies take no damage for 1 turn"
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
  "BS|CA": {
   "name": "Ore Seeker",
   "legend": "Lord of Lost Mines",
   "role": "Material finder",
   "sig": "Rare ore in new places; gear forged from it gets a random bonus.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Ore Strike",
     "Deals hammer damage; Reveals one foe’s drops"
    ],
    [
     "Deep Vein Strike",
     "Deals Earth hammer damage; better ore drops"
    ]
   ],
   "p": [
    [
     "Prospector’s Eye",
     "Rare ore chance +10%"
    ],
    [
     "Mine Cart",
     "Material finds +1 after battle"
    ],
    [
     "Motherlode",
     "Rare ore bonus on forged gear +10%"
    ]
   ],
   "u": [
    "Lord of Lost Mines",
    "Deals massive damage to all foes; better ore drops"
   ]
  },
  "BS|WF": {
   "name": "Journeysmith",
   "legend": "Master of the Long Road",
   "role": "Travelling smith",
   "sig": "Each km walked sharpens gear: ATK +5% next battle (stacks 3).",
   "lead": "ATK and HP",
   "s": [
    [
     "Road-Honed Blow",
     "Deals ATK damage; grows with km walked today"
    ],
    [
     "Wayside Forge",
     "Restores weapon sharpness: ATK +10% for 3 turns"
    ]
   ],
   "p": [
    [
     "Whetstone",
     "Weapon ATK +5% after a walk"
    ],
    [
     "Travel Kit",
     "Refine cost -10% after a walk"
    ],
    [
     "Roadworn Steel",
     "Sharpen stacks +1"
    ]
   ],
   "u": [
    "Master of the Long Road",
    "Deals heavy damage to all foes; grows with km walked"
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
  "BS|SG": {
   "name": "Starforger",
   "legend": "Forger of Stars",
   "role": "Star smith",
   "sig": "Gear forged at night gets a star element.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Star Hammer",
     "Deals Light hammer damage to one foe"
    ],
    [
     "Meteor Iron",
     "Deals Light damage to all foes; heavier at night"
    ]
   ],
   "p": [
    [
     "Night Forge",
     "Great-success chance +10% at night"
    ],
    [
     "Star Metal",
     "MAG +5%"
    ],
    [
     "Celestial Forge",
     "Star-element gear effects +15%"
    ]
   ],
   "u": [
    "Forger of Stars",
    "Deals heavy Light damage to all foes; Shreds 1 shield each"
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
  "BS|GE": {
   "name": "Earthforger",
   "legend": "Heart of the Mountain",
   "role": "Ore smith",
   "sig": "Gear forged in matching real terrain gets a terrain bonus.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Earth Temper",
     "Deals Earth damage; grants self DEF up"
    ],
    [
     "Mountain Hammer",
     "Deals heavy Earth damage to one foe; may inflict Stun"
    ]
   ],
   "p": [
    [
     "Terrain Smith",
     "Terrain bonus on forged gear +10%"
    ],
    [
     "Ore Sense",
     "Terrain ore drops +1"
    ],
    [
     "Bedrock Forge",
     "Terrain gear bonus +10%"
    ]
   ],
   "u": [
    "Heart of the Mountain",
    "Deals massive Earth damage to all foes"
   ]
  },
  "BS|CH": {
   "name": "Clockmaker",
   "legend": "Grand Clockmaker",
   "role": "Gear crafter",
   "sig": "Gear effects trigger one extra time per battle.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Gear Wind-Up",
     "Triggers one gear effect now"
    ],
    [
     "Overclock",
     "Grants all allies SPD +15% for 2 turns"
    ]
   ],
   "p": [
    [
     "Precision Parts",
     "Gear effect chance +10%"
    ],
    [
     "Gear Train",
     "Gear effects +10%"
    ],
    [
     "Perfect Timing",
     "Gear effects trigger at battle start"
    ]
   ],
   "u": [
    "Grand Clockmaker",
    "Triggers every gear effect at once"
   ]
  },
  "BS|HE": {
   "name": "Mountain Smith",
   "legend": "Smith of the Peak",
   "role": "Patient forger",
   "sig": "Forging while still has a higher great-success rate.",
   "lead": "ATK and MDEF",
   "s": [
    [
     "Patient Hammer",
     "Deals ATK damage; +10% per hour still"
    ],
    [
     "Hermit’s Strike",
     "Deals Earth hammer damage; never misses"
    ]
   ],
   "p": [
    [
     "Steady Forge",
     "Refine success +5%"
    ],
    [
     "Quiet Forge",
     "Refine cost -10% after rest"
    ],
    [
     "Master’s Patience",
     "Great-success forging +5%"
    ]
   ],
   "u": [
    "Smith of the Peak",
    "Deals one massive hammer blow; Shreds 3 shields"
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
  "BS|PI": {
   "name": "Votive Smith",
   "legend": "Lord of Votive Fire",
   "role": "Blessing smith",
   "sig": "Gear forged on a streak day gets a Blessed effect.",
   "lead": "ATK and HP",
   "s": [
    [
     "Votive Blow",
     "Deals ATK damage; stronger on streak days"
    ],
    [
     "Votive Flame",
     "Deals Fire damage to all foes; stronger on streak days"
    ]
   ],
   "p": [
    [
     "Kindled Faith",
     "HP +5% on streak days"
    ],
    [
     "Pilgrim Smith",
     "Refine cost -10% on streak days"
    ],
    [
     "Eternal Flame",
     "Blessed gear effects +15%"
    ]
   ],
   "u": [
    "Lord of Votive Fire",
    "Deals heavy Fire damage to all foes; grants all allies ATK up"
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
  "BS|BA": {
   "name": "Anvil Chanter",
   "legend": "Forge Cantor",
   "role": "Rhythm smith",
   "sig": "Hammer blows ring out: each hit lowers foe DEF 5% (stacks 3).",
   "lead": "ATK and SPD",
   "s": [
    [
     "Anvil Chant",
     "Deals hammer damage; lowers DEF 5%"
    ],
    [
     "Hammer Rhythm",
     "Deals 3 hammer hits to one foe"
    ]
   ],
   "p": [
    [
     "Ringing Steel",
     "DEF shred lasts 1 turn longer"
    ],
    [
     "Ringing Anvil",
     "DEF shred +2%"
    ],
    [
     "Forge Song",
     "Hammer skills cost 10% less SP"
    ]
   ],
   "u": [
    "Forge Cantor’s Hymn",
    "Deals 3 hammer hits to all foes; DEF down"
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
  "GU|CA": {
   "name": "Bounty Hunter",
   "legend": "Bounty King",
   "role": "Bounty seeker",
   "sig": "Bounties pay double. Your marked target takes +20%.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Bounty Mark",
     "Marks one foe: damage taken +20%"
    ],
    [
     "Wanted Poster",
     "Marks all foes: damage taken +10%"
    ]
   ],
   "p": [
    [
     "Contract Hunter",
     "Bounty rewards +20%"
    ],
    [
     "Tracker’s Eye",
     "Reveals marked foes’ drops"
    ],
    [
     "Bounty King’s Mark",
     "Marked foe damage +10% more"
    ]
   ],
   "u": [
    "Bounty King’s Claim",
    "Deals massive damage to a marked foe; doubles its drops"
   ]
  },
  "GU|WF": {
   "name": "Gunrunner",
   "legend": "Legend of the Road",
   "role": "Moving gunner",
   "sig": "After walking 1 km today, your first shot each battle is a critical.",
   "lead": "ATK and HP",
   "s": [
    [
     "Running Shot",
     "Deals gun damage; grows with km walked today"
    ],
    [
     "Highway Shot",
     "Deals gun damage to all foes; grows with km walked"
    ]
   ],
   "p": [
    [
     "Road Ready",
     "SPD +5% after a walk"
    ],
    [
     "Saddlebag",
     "Ammo skills cost 10% less SP after a walk"
    ],
    [
     "Rider’s Aim",
     "First-shot critical damage +20%"
    ]
   ],
   "u": [
    "Legend of the Road",
    "Deals a critical shot to every foe"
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
  "GU|SG": {
   "name": "Starshooter",
   "legend": "Starfall Gunner",
   "role": "Meteor gunner",
   "sig": "Every 4th turn, a charged shot calls a meteor.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Charged Shot",
     "Deals heavy Light gun damage after 1 turn"
    ],
    [
     "Starfall Round",
     "Deals Light damage to all foes"
    ]
   ],
   "p": [
    [
     "Starlit Barrel",
     "Gun damage +10% at night"
    ],
    [
     "Night Barrel",
     "Critical chance +5% at night"
    ],
    [
     "Meteor Chamber",
     "Meteor shot every 3rd turn instead of 4th"
    ]
   ],
   "u": [
    "Starfall Barrage",
    "Calls meteors on all foes, then fires at each"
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
  "GU|GE": {
   "name": "Seismic Gunner",
   "legend": "Lord of Tremors",
   "role": "Ground shots",
   "sig": "Shots splash 25% to every foe on the ground; flyers are spared.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Tremor Round",
     "Deals gun damage; 25% splash to ground foes"
    ],
    [
     "Quake Round",
     "Deals Earth damage to all ground foes; may inflict Stun"
    ]
   ],
   "p": [
    [
     "Grounded Stance",
     "DEF +10% on the ground"
    ],
    [
     "Bedrock Stance",
     "DEF +5%"
    ],
    [
     "Aftershock Rounds",
     "Splash +10%"
    ]
   ],
   "u": [
    "Lord of Tremors",
    "Deals heavy Earth damage to all ground foes; may inflict Stun"
   ]
  },
  "GU|CH": {
   "name": "Clockwork Gunner",
   "legend": "Master of Clockwork",
   "role": "Timed shots",
   "sig": "Every 3rd turn, fires a timed salvo at all foes, at all-foes power.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Timed Salvo",
     "Deals gun damage to all foes after 1 turn"
    ],
    [
     "Rapid Salvo",
     "Deals gun damage to all foes now"
    ]
   ],
   "p": [
    [
     "Clockwork Chamber",
     "Salvo damage +10%"
    ],
    [
     "Gear Chamber",
     "SPD +5%"
    ],
    [
     "Precision Clock",
     "Salvo every 2nd turn instead of 3rd"
    ]
   ],
   "u": [
    "Master of Clockwork",
    "Fires a timed salvo every turn for 3 turns"
   ]
  },
  "GU|HE": {
   "name": "Bunker Gunner",
   "legend": "Iron Bunker",
   "role": "Dug-in gunner",
   "sig": "DEF and critical rate +15% after an hour without moving.",
   "lead": "ATK and MDEF",
   "s": [
    [
     "Dug-In Shot",
     "Deals heavy gun damage; +10% per hour still"
    ],
    [
     "Fortify",
     "Grants self DEF +20%; next shot +30%"
    ]
   ],
   "p": [
    [
     "Sandbags",
     "DEF +10% if you have not moved"
    ],
    [
     "Bunker Mind",
     "MDEF +5%"
    ],
    [
     "Entrenched",
     "Bunker bonus +5%"
    ]
   ],
   "u": [
    "Iron Bunker",
    "Grants self DEF up, then fires at all foes for 3 turns"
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
  "GU|PI": {
   "name": "Preacher",
   "legend": "Iron Preacher",
   "role": "Sermon gunner",
   "sig": "Each shot adds Faith; at 5 Faith, a blessing heals the party 15%.",
   "lead": "ATK and HP",
   "s": [
    [
     "Sermon Shot",
     "Deals gun damage; +1 Faith"
    ],
    [
     "Gospel Volley",
     "Deals gun damage to all foes; +1 Faith each"
    ]
   ],
   "p": [
    [
     "Fervour",
     "Faith heal +5%"
    ],
    [
     "Devout Aim",
     "Accuracy +10%"
    ],
    [
     "Faith Reload",
     "At 5 Faith, also restores 10% SP"
    ]
   ],
   "u": [
    "Iron Sermon",
    "Deals gun damage to all foes; Restores HP to all allies"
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
  "GU|BA": {
   "name": "Gunsinger",
   "legend": "Ballad of Thunder",
   "role": "Rhythm shooter",
   "sig": "Every 2nd shot keeps the beat: party SPD +10% (does not stack).",
   "lead": "ATK and SPD",
   "s": [
    [
     "Beat Shot",
     "Deals gun damage; grants all allies SPD +10%"
    ],
    [
     "Encore Shot",
     "Repeats your last shot at half power"
    ]
   ],
   "p": [
    [
     "Rhythm",
     "SPD +5%"
    ],
    [
     "Stage Presence",
     "All allies SPD +3%"
    ],
    [
     "Thunder Ballad",
     "Party SPD bonus +5%"
    ]
   ],
   "u": [
    "Ballad of Thunder",
    "Deals Thunder damage to all foes; grants all allies an extra turn"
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
  "AR|CA": {
   "name": "Explorer",
   "legend": "Grand Explorer",
   "role": "Exploring archer",
   "sig": "First battle in a new place: acts first and never misses.",
   "lead": "SPD and Crit",
   "s": [
    [
     "Trailblazer Shot",
     "Deals bow damage; Priority in new places"
    ],
    [
     "Lay of the Land",
     "Reveals all foes; all allies Accuracy +10%"
    ]
   ],
   "p": [
    [
     "Explorer’s Eye",
     "Accuracy +10%"
    ],
    [
     "Pathmaker",
     "SPD +5% in new places"
    ],
    [
     "First Footing",
     "New-place first strike also grants Evasion +10%"
    ]
   ],
   "u": [
    "Grand Expedition",
    "Deals heavy bow damage to all foes; never misses"
   ]
  },
  "AR|WF": {
   "name": "Pathfinder",
   "legend": "Grand Pathfinder",
   "role": "Scout archer",
   "sig": "Critical rate +1% per km walked today (up to +15%).",
   "lead": "SPD and HP",
   "s": [
    [
     "Scout’s Arrow",
     "Deals bow damage; grows with km walked today"
    ],
    [
     "Long Shot",
     "Deals heavy bow damage; grows with km walked"
    ]
   ],
   "p": [
    [
     "Light Step",
     "Evasion +5% after a walk"
    ],
    [
     "Pathfinder’s Step",
     "SPD +1% per km walked (up to +10%)"
    ],
    [
     "Scout’s Precision",
     "Critical damage +10%"
    ]
   ],
   "u": [
    "Grand Pathfinder",
    "Deals a critical arrow to every foe"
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
  "AR|SG": {
   "name": "Comet Archer",
   "legend": "Comet Lord",
   "role": "Falling-star archer",
   "sig": "At night, every 3rd arrow falls as a comet on every foe.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Star Arrow",
     "Deals Light bow damage; Comet at night"
    ],
    [
     "Comet Trail",
     "Deals Light bow damage to all foes"
    ]
   ],
   "p": [
    [
     "Night Archer",
     "Critical chance +10% at night"
    ],
    [
     "Star Quiver",
     "MAG +5%"
    ],
    [
     "Comet Rush",
     "Comet arrow every 2nd arrow at night"
    ]
   ],
   "u": [
    "Comet Lord",
    "Calls a comet on all foes; heavy Light damage"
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
  "AR|GE": {
   "name": "Ridge Ranger",
   "legend": "Lord of Ridges",
   "role": "Terrain archer",
   "sig": "Arrows take the element of the ground you stand on.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Terrain Arrow",
     "Deals bow damage of the ground’s element"
    ],
    [
     "Rockfall Arrow",
     "Deals Earth bow damage; may inflict Stun"
    ]
   ],
   "p": [
    [
     "Ridge Footing",
     "Evasion +5% on high ground"
    ],
    [
     "High Ground",
     "Accuracy +10% on high ground"
    ],
    [
     "Ridgeline",
     "Terrain arrows +10%"
    ]
   ],
   "u": [
    "Lord of Ridges",
    "Deals heavy damage to all foes in the terrain’s element"
   ]
  },
  "AR|CH": {
   "name": "Fateshot",
   "legend": "Archer of Fate",
   "role": "Echo archer",
   "sig": "Arrows strike again 1 turn later for 30% damage.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Echo Shot",
     "Deals bow damage; strikes again next turn"
    ],
    [
     "Fate Bind",
     "Marks a foe: its next 2 hits against allies miss"
    ]
   ],
   "p": [
    [
     "Fated",
     "Echo damage +10%"
    ],
    [
     "Destiny",
     "Critical chance +5%"
    ],
    [
     "Weaver’s Arrow",
     "Echo strikes deal +10%"
    ]
   ],
   "u": [
    "Archer of Fate",
    "Deals bow damage to all foes; echoes for 2 turns"
   ]
  },
  "AR|HE": {
   "name": "Watcher",
   "legend": "Silent Watcher",
   "role": "Patient archer",
   "sig": "First shot deals +10% per hour still (up to +30%).",
   "lead": "SPD and MDEF",
   "s": [
    [
     "Silent Aim",
     "Deals bow damage; +10% per hour still"
    ],
    [
     "Steady Draw",
     "Deals bow damage; never misses"
    ]
   ],
   "p": [
    [
     "Patient Eye",
     "Critical chance +5%"
    ],
    [
     "Stillwater",
     "SP +10%"
    ],
    [
     "Watcher’s Eye",
     "Patient-shot cap +10%"
    ]
   ],
   "u": [
    "Silent Watcher",
    "Deals one massive critical arrow"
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
  "AR|PI": {
   "name": "Vigil Archer",
   "legend": "Eternal Vigil",
   "role": "Watchful archer",
   "sig": "Arrows deal +20% near home or a saved place.",
   "lead": "SPD and HP",
   "s": [
    [
     "Vigil Shot",
     "Deals bow damage; +20% near saved places"
    ],
    [
     "Guardian Arrow",
     "Protects one ally; shoots its attacker"
    ]
   ],
   "p": [
    [
     "Watchful",
     "Accuracy +10%"
    ],
    [
     "Watch Post",
     "DEF +5% near saved places"
    ],
    [
     "Vigil Flame",
     "Saved-place bonus +10%"
    ]
   ],
   "u": [
    "Eternal Vigil",
    "Deals bow damage to all foes; grants all allies Guard"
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
  "AR|BA": {
   "name": "Troubadour",
   "legend": "Wandering Virtuoso",
   "role": "Ranged support",
   "sig": "Each arrow plays a note: the next ally to act deals +10%.",
   "lead": "SPD and SP",
   "s": [
    [
     "Melody Arrow",
     "Deals bow damage; next ally deals +15%"
    ],
    [
     "Ballad Arrow",
     "Deals bow damage; grants all allies SPD up"
    ]
   ],
   "p": [
    [
     "Wandering Tune",
     "SP +5%"
    ],
    [
     "Minstrel",
     "SPD +5%"
    ],
    [
     "Virtuoso’s Note",
     "Next-ally bonus +5%"
    ]
   ],
   "u": [
    "Wandering Virtuoso",
    "Deals bow damage to all foes; grants all allies ATK up"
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
  "CA|WF": {
   "name": "Frontiersman",
   "legend": "Last Frontiersman",
   "role": "Explorer walker",
   "sig": "Distance walked in new places counts double.",
   "lead": "SPD and HP",
   "s": [
    [
     "Frontier Strike",
     "Deals ATK damage; grows in new places"
    ],
    [
     "Pioneer’s Cry",
     "Grants all allies SPD +10% and ATK +10%"
    ]
   ],
   "p": [
    [
     "Pioneer",
     "HP +5% in new places"
    ],
    [
     "Frontier Legs",
     "Distance in new places +10%"
    ],
    [
     "New Horizons",
     "All stats +5% in new places"
    ]
   ],
   "u": [
    "Last Frontier",
    "Grants all allies all stats +20% for 3 turns"
   ]
  },
  "CA|T": {
   "name": "Scout",
   "legend": "Shadow Scout",
   "role": "Scouting rogue",
   "sig": "Sees every foe’s items before battle and steals the best first.",
   "lead": "SPD and Crit",
   "s": [
    [
     "Recon",
     "Reveals all foes’ items and weaknesses"
    ],
    [
     "Pickpocket Map",
     "Steals coins from all foes"
    ]
   ],
   "p": [
    [
     "Nimble Fingers",
     "Steal chance +10%"
    ],
    [
     "Shadow Map",
     "Evasion +5%"
    ],
    [
     "Scout’s Prize",
     "Steals reveal rare items first"
    ]
   ],
   "u": [
    "Shadow Scout",
    "Steals the best item from every foe"
   ]
  },
  "CA|VA": {
   "name": "Night Stalker",
   "legend": "Stalker of Lands",
   "role": "Hunt drainer",
   "sig": "Drain heals double against a monster kind you have never fought.",
   "lead": "SPD and ATK",
   "s": [
    [
     "Hunter’s Drain",
     "Deals ATK damage; Absorbs HP; more vs new kinds"
    ],
    [
     "Night Hunt",
     "Absorbs HP from all foes; more at night"
    ]
   ],
   "p": [
    [
     "Stalker’s Patience",
     "Drain +10% at night"
    ],
    [
     "Fresh Blood",
     "HP +5% vs new monster kinds"
    ],
    [
     "Stalker’s Mark",
     "Drain vs new kinds +10%"
    ]
   ],
   "u": [
    "Stalker of Lands",
    "Absorbs HP from all foes; double vs new kinds"
   ]
  },
  "CA|SG": {
   "name": "Navigator",
   "legend": "Grand Navigator",
   "role": "Star mapper",
   "sig": "New places found at night count double.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Star Survey",
     "Reveals all weaknesses; MAG +10%"
    ],
    [
     "Star Map",
     "Grants all allies Accuracy +10%; Reveals weaknesses"
    ]
   ],
   "p": [
    [
     "Night Charts",
     "Spell SP cost -5% at night"
    ],
    [
     "Night Navigator",
     "SPD +5% at night"
    ],
    [
     "Polaris",
     "New-place count at night +1 extra"
    ]
   ],
   "u": [
    "Grand Navigator",
    "Deals Light damage to all foes; Reveals all weaknesses"
   ]
  },
  "CA|M": {
   "name": "Spellmapper",
   "legend": "Arcane Atlas",
   "role": "Map caster",
   "sig": "In a place visited for the first time, spells hit one extra foe.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Map Spell",
     "Deals MAG damage; hits one extra foe in new places"
    ],
    [
     "Cartomancy",
     "Deals MAG damage to all foes in a new place"
    ]
   ],
   "p": [
    [
     "Field Arcana",
     "MAG +5% in new places"
    ],
    [
     "Spell Atlas",
     "SP +5%"
    ],
    [
     "Ley Mapping",
     "Extra-foe spells in new places +10%"
    ]
   ],
   "u": [
    "Arcane Atlas",
    "Deals heavy MAG damage to all foes; all elements at once"
   ]
  },
  "CA|GE": {
   "name": "Land Seer",
   "legend": "Seer of Lands",
   "role": "Terrain reader",
   "sig": "Shows the terrain and weather bonus of every place and takes the best.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Read the Land",
     "Grants all allies the best terrain bonus"
    ],
    [
     "Terrain Shift",
     "Changes the battle terrain for 3 turns"
    ]
   ],
   "p": [
    [
     "Land Sense",
     "Terrain bonus +5%"
    ],
    [
     "Soil Sense",
     "DEF +5%"
    ],
    [
     "Land’s Favour",
     "Best terrain bonus +5%"
    ]
   ],
   "u": [
    "Seer of Lands",
    "Deals heavy damage of the terrain’s element to all foes"
   ]
  },
  "CA|CH": {
   "name": "Historian",
   "legend": "Grand Historian",
   "role": "Past mapper",
   "sig": "Returning to a place first visited long ago gives a Chime.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Recollection",
     "Repeats the last skill used by any ally"
    ],
    [
     "Echo of the Past",
     "Repeats an ally’s last skill at half power"
    ]
   ],
   "p": [
    [
     "Old Roads",
     "EXP +10% in places revisited"
    ],
    [
     "Old Maps",
     "EXP +5%"
    ],
    [
     "Living History",
     "Revisit Chimes +1"
    ]
   ],
   "u": [
    "Grand Historian",
    "Every ally repeats its last skill"
   ]
  },
  "CA|HE": {
   "name": "Archivist",
   "legend": "Grand Archivist",
   "role": "Map scholar",
   "sig": "Hours still reveal where rare monsters are for your next walk.",
   "lead": "SPD and MDEF",
   "s": [
    [
     "Scholar’s Survey",
     "Reveals foe weaknesses; grants all allies Accuracy up"
    ],
    [
     "Study",
     "Reveals one foe’s actions for 2 turns"
    ]
   ],
   "p": [
    [
     "Scholar’s Mind",
     "SP +10%"
    ],
    [
     "Archive",
     "Reveal effects last 1 turn longer"
    ],
    [
     "Great Library",
     "All allies deal +5% to revealed foes"
    ]
   ],
   "u": [
    "Grand Archive",
    "Reveals all; all allies deal +30% for 3 turns"
   ]
  },
  "CA|C": {
   "name": "Missionary",
   "legend": "Light of the Far Lands",
   "role": "Frontier healer",
   "sig": "Heals +20% in places visited for the first time.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Mission Blessing",
     "Restores HP to one ally; more in new places"
    ],
    [
     "Far Light",
     "Restores HP to all allies; more in new places"
    ]
   ],
   "p": [
    [
     "Far-Lands Grace",
     "Healing +10% in new places"
    ],
    [
     "Missionary Zeal",
     "SP +5% in new places"
    ],
    [
     "Light Bearer",
     "Far-lands healing +10%"
    ]
   ],
   "u": [
    "Light of the Far Lands",
    "Restores HP to all allies and Revives the fallen"
   ]
  },
  "CA|PI": {
   "name": "Questor",
   "legend": "Grand Questor",
   "role": "Quest seeker",
   "sig": "Visiting a new place and a saved place on the same day doubles quest rewards.",
   "lead": "SPD and HP",
   "s": [
    [
     "Questing Strike",
     "Deals ATK damage; +20% on quest foes"
    ],
    [
     "Quest Banner",
     "Grants all allies ATK +10% vs quest foes"
    ]
   ],
   "p": [
    [
     "Quest Sense",
     "Quest rewards +10%"
    ],
    [
     "Errand Runner",
     "SPD +5%"
    ],
    [
     "Questor’s Fortune",
     "Quest rewards +10% more"
    ]
   ],
   "u": [
    "Grand Quest",
    "Deals heavy damage to all foes; double quest progress"
   ]
  },
  "CA|AP": {
   "name": "Botanist",
   "legend": "Royal Botanist",
   "role": "Discovery brewer",
   "sig": "New places hold rare herbs; exploring unlocks new recipes.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Herb Lore",
     "Restores HP to one ally; Dispels one ailment"
    ],
    [
     "Field Remedy",
     "Dispels all ailments from one ally; Restores HP"
    ]
   ],
   "p": [
    [
     "Rare Herbs",
     "Reagent finds +1"
    ],
    [
     "Herbarium",
     "Recipe unlocks +1 per new place"
    ],
    [
     "Royal Herbalist",
     "Herb potions +15%"
    ]
   ],
   "u": [
    "Royal Garden",
    "Restores HP and Dispels ailments for all allies"
   ]
  },
  "CA|TA": {
   "name": "Bestiarist",
   "legend": "Grand Bestiarist",
   "role": "Collector tamer",
   "sig": "+5% seal chance on monsters you do not have yet.",
   "lead": "SPD and HP",
   "s": [
    [
     "Field Study",
     "Reveals a foe; seal chance +10% on it"
    ],
    [
     "Specimen Net",
     "Seal chance +20% on one foe this turn"
    ]
   ],
   "p": [
    [
     "Catalogue",
     "Seal chance +5%"
    ],
    [
     "Field Guide",
     "Reveals monster species stats"
    ],
    [
     "Grand Collection",
     "New-species seal bonus +5%"
    ]
   ],
   "u": [
    "Grand Bestiary",
    "Seal chance +30% on all foes this turn"
   ]
  },
  "CA|BA": {
   "name": "Loremaster",
   "legend": "Keeper of Lore",
   "role": "Story support",
   "sig": "Songs grow stronger with each new town found (up to +30%).",
   "lead": "SPD and SP",
   "s": [
    [
     "Old Tale",
     "Grants all allies a random buff"
    ],
    [
     "Epic Recital",
     "Grants all allies ATK and MAG +10%"
    ]
   ],
   "p": [
    [
     "Storyteller",
     "Songs +5% per town found"
    ],
    [
     "Town Crier",
     "Songs last 1 turn longer in towns"
    ],
    [
     "Living Legend",
     "Lore bonus cap +10%"
    ]
   ],
   "u": [
    "Keeper of Lore",
    "Grants all allies every buff for 3 turns"
   ]
  },
  "CA|ME": {
   "name": "Treasure Hunter",
   "legend": "Treasure Lord",
   "role": "Treasure seeker",
   "sig": "Battles in new places drop one extra item.",
   "lead": "SPD and ATK",
   "s": [
    [
     "Treasure Sense",
     "Deals ATK damage; better drops from that foe"
    ],
    [
     "Dig Site",
     "Deals ATK damage; +1 drop roll on that foe"
    ]
   ],
   "p": [
    [
     "Lucky Find",
     "Item drops +5%"
    ],
    [
     "Map of Riches",
     "Coin drops +10%"
    ],
    [
     "X Marks the Spot",
     "First battle in a new place: rare drop chance +10%"
    ]
   ],
   "u": [
    "Treasure Lord",
    "Deals heavy damage to all foes; doubles their drops"
   ]
  },
  "WF|T": {
   "name": "Drifter",
   "legend": "Phantom Drifter",
   "role": "Roaming rogue",
   "sig": "Steals find better items after a real trip of 2 km or more.",
   "lead": "HP and SPD",
   "s": [
    [
     "Drifter’s Strike",
     "Deals ATK damage; Steals coins"
    ],
    [
     "Roadside Heist",
     "Steals an item; Priority after a walk"
    ]
   ],
   "p": [
    [
     "Light Travel",
     "SPD +5%"
    ],
    [
     "Drifter’s Luck",
     "Evasion +5%"
    ],
    [
     "Phantom Step",
     "Better steals after a 2 km trip +10%"
    ]
   ],
   "u": [
    "Phantom Drifter",
    "Steals from every foe; deals ATK damage to each"
   ]
  },
  "WF|VA": {
   "name": "Nightwalker",
   "legend": "Eternal Nightwalker",
   "role": "Night roamer",
   "sig": "Walking at night stores Blood: 1 free drain strike per 500 m.",
   "lead": "HP and ATK",
   "s": [
    [
     "Night Stride",
     "Deals Dark ATK damage; Absorbs HP"
    ],
    [
     "Bloodmoon Walk",
     "Absorbs HP from all foes at night"
    ]
   ],
   "p": [
    [
     "Nocturnal",
     "SPD +10% at night"
    ],
    [
     "Night Pace",
     "HP +5%"
    ],
    [
     "Blood Reserve",
     "Stored Blood strikes +1"
    ]
   ],
   "u": [
    "Eternal Nightwalk",
    "Deals Dark damage to all foes; Absorbs HP from each"
   ]
  },
  "WF|SG": {
   "name": "Moonwalker",
   "legend": "Eternal Moonwalker",
   "role": "Night walker",
   "sig": "Distance walked at night counts double.",
   "lead": "HP and MAG",
   "s": [
    [
     "Moon Stride",
     "Deals Light damage; grows with km walked at night"
    ],
    [
     "Lunar Walk",
     "Grants all allies MDEF +15% at night"
    ]
   ],
   "p": [
    [
     "Moonlit Path",
     "HP +5% at night"
    ],
    [
     "Night Legs",
     "SPD +5% at night"
    ],
    [
     "Moon Pilgrim",
     "Night distance bonus +10%"
    ]
   ],
   "u": [
    "Eternal Moonwalk",
    "Grants all allies all stats +20% at night"
   ]
  },
  "WF|M": {
   "name": "Leyline Walker",
   "legend": "Leyline Archon",
   "role": "Walking caster",
   "sig": "Each km walked today gives 10 SP at the start of battle (up to 50).",
   "lead": "HP and MAG",
   "s": [
    [
     "Ley Bolt",
     "Deals MAG damage; grows with km walked today"
    ],
    [
     "Ley Surge",
     "Restores 20 SP to all allies"
    ]
   ],
   "p": [
    [
     "Ley Flow",
     "SP +5%"
    ],
    [
     "Walking Focus",
     "MAG +5%"
    ],
    [
     "Ley Mastery",
     "Walk SP cap +20"
    ]
   ],
   "u": [
    "Leyline Archon",
    "Restores SP to all allies; deals MAG damage to all foes"
   ]
  },
  "WF|GE": {
   "name": "Pathshaper",
   "legend": "Shaper of Paths",
   "role": "Terrain walker",
   "sig": "Gains the terrain bonus of every kind of ground walked today.",
   "lead": "HP and MAG",
   "s": [
    [
     "Path Strike",
     "Deals damage in the best terrain’s element"
    ],
    [
     "Trail of Stone",
     "Deals Earth damage to all foes; grows with ground types today"
    ]
   ],
   "p": [
    [
     "Many Grounds",
     "Terrain bonus lasts all day"
    ],
    [
     "Sure Footing",
     "DEF +5%"
    ],
    [
     "Many Paths",
     "Terrain bonuses +5%"
    ]
   ],
   "u": [
    "Shaper of Paths",
    "Deals heavy damage of every terrain’s element to all foes"
   ]
  },
  "WF|CH": {
   "name": "Courier",
   "legend": "Herald of Hours",
   "role": "Trip runner",
   "sig": "Each alarm trip gives 1 extra Chime. ATK +3% per Chime held.",
   "lead": "HP and SPD",
   "s": [
    [
     "Express Strike",
     "Deals ATK damage with Priority; +5% per Chime"
    ],
    [
     "Rush Delivery",
     "Grants one ally Priority; +1 Chime"
    ]
   ],
   "p": [
    [
     "Punctual",
     "SPD +5% per Chime held"
    ],
    [
     "Courier’s Pace",
     "SPD +5%"
    ],
    [
     "On Time",
     "Chime ATK bonus +1% per Chime"
    ]
   ],
   "u": [
    "Herald of Hours",
    "Spends all Chimes: 1 extra turn each for allies"
   ]
  },
  "WF|HE": {
   "name": "Sojourner",
   "legend": "Eternal Sojourner",
   "role": "Rest and travel",
   "sig": "Walking and resting both count; switching between them doubles the bonus.",
   "lead": "HP and MDEF",
   "s": [
    [
     "Wayfarer’s Rest",
     "Restores HP and SP to self"
    ],
    [
     "Camp Rest",
     "Restores HP and SP to all allies 10%"
    ]
   ],
   "p": [
    [
     "Balanced Life",
     "HP and SP +5%"
    ],
    [
     "Steady Pace",
     "SP +5%"
    ],
    [
     "Sojourner’s Balance",
     "Switching bonus +10%"
    ]
   ],
   "u": [
    "Eternal Sojourn",
    "Restores HP and SP to all allies"
   ]
  },
  "WF|C": {
   "name": "Road Healer",
   "legend": "Saint of Roads",
   "role": "Travel healer",
   "sig": "Party heals +2% per km walked today (up to +20%).",
   "lead": "HP and MAG",
   "s": [
    [
     "Road Blessing",
     "Restores HP to all allies; grows with km walked"
    ],
    [
     "Wayside Shrine",
     "Grants all allies regen for 3 turns"
    ]
   ],
   "p": [
    [
     "Pilgrim’s Feet",
     "Healing +5% after a walk"
    ],
    [
     "Healer’s Road",
     "HP +5% after a walk"
    ],
    [
     "Road Saint",
     "Walking heal cap +10%"
    ]
   ],
   "u": [
    "Saint of Roads",
    "Restores HP to and Revives all allies"
   ]
  },
  "WF|PI": {
   "name": "Palmer",
   "legend": "Eternal Palmer",
   "role": "Route walker",
   "sig": "Walking between two saved places counts double.",
   "lead": "HP and MDEF",
   "s": [
    [
     "Palm Path",
     "Deals fist damage; double between saved places"
    ],
    [
     "Pilgrim’s March",
     "Grants all allies DEF up; more between saved places"
    ]
   ],
   "p": [
    [
     "Devout Walker",
     "HP +5% near saved places"
    ],
    [
     "Devotion Trail",
     "MDEF +5%"
    ],
    [
     "Eternal Road",
     "Route bonus also grants SPD +5%"
    ]
   ],
   "u": [
    "Eternal Palmer",
    "Grants all allies regen and DEF up for 3 turns"
   ]
  },
  "WF|AP": {
   "name": "Forager",
   "legend": "Grand Forager",
   "role": "Gathering brewer",
   "sig": "Gathers 1 free potion ingredient per km walked.",
   "lead": "HP and MAG",
   "s": [
    [
     "Forage",
     "Gathers a Reagent in battle; Restores HP to one ally"
    ],
    [
     "Wild Remedy",
     "Restores HP to all allies; uses a Reagent"
    ]
   ],
   "p": [
    [
     "Keen Nose",
     "Reagent finds +1 per walk"
    ],
    [
     "Gatherer",
     "Item healing +10%"
    ],
    [
     "Wild Pharmacy",
     "Forage potions +15%"
    ]
   ],
   "u": [
    "Grand Harvest",
    "Restores HP to all allies; gathers 3 Reagents"
   ]
  },
  "WF|TA": {
   "name": "Trail Tamer",
   "legend": "Lord of the Trails",
   "role": "Walking tamer",
   "sig": "Your lead monster gains Bond twice as fast on walks.",
   "lead": "HP and ATK",
   "s": [
    [
     "Trail Call",
     "Your lead monster deals damage; Bond +1"
    ],
    [
     "Trail Bond",
     "All your monsters gain Bond +1"
    ]
   ],
   "p": [
    [
     "Pack Trail",
     "Monster SPD +10%"
    ],
    [
     "Trail Scent",
     "Monster EXP +10% on walks"
    ],
    [
     "Lord of Paths",
     "Walk Bond gain +50%"
    ]
   ],
   "u": [
    "Lord of the Trails",
    "Every monster acts with Priority"
   ]
  },
  "WF|BA": {
   "name": "Balladeer",
   "legend": "Teller of a Thousand Roads",
   "role": "Story support",
   "sig": "Each new town reached today makes songs last 1 turn longer (up to 3).",
   "lead": "HP and SPD",
   "s": [
    [
     "Road Song",
     "Grants all allies SPD up; +1 turn per town today"
    ],
    [
     "Marching Song",
     "Grants all allies ATK +10% and SPD +10%"
    ]
   ],
   "p": [
    [
     "Traveller’s Tune",
     "Songs last 1 turn longer"
    ],
    [
     "Road Voice",
     "SP +5%"
    ],
    [
     "Ballad of Roads",
     "Town song bonus +1 turn"
    ]
   ],
   "u": [
    "Thousand Roads",
    "Grants all allies all stats up for 5 turns"
   ]
  },
  "WF|ME": {
   "name": "Silk Road Trader",
   "legend": "Silk Road King",
   "role": "Route trader",
   "sig": "Shops you reach on foot are 10% cheaper that day.",
   "lead": "HP and ATK",
   "s": [
    [
     "Haggle",
     "Lowers one shop price; deals coin damage"
    ],
    [
     "Toll Road",
     "Steals coins from all foes"
    ]
   ],
   "p": [
    [
     "Silk Network",
     "Shop prices -5%"
    ],
    [
     "Caravan Map",
     "Sale prices +10%"
    ],
    [
     "Silk Fortune",
     "On-foot shop discount +5%"
    ]
   ],
   "u": [
    "Silk Road King",
    "Deals coin damage to all foes; Steals coins"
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
  "T|SG": {
   "name": "Moonthief",
   "legend": "Thief of Moons",
   "role": "Night rogue",
   "sig": "Under a new moon, steals always succeed.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Moonlight Heist",
     "Steals an item; sure on a new moon"
    ],
    [
     "Moon Theft",
     "Steals from all foes; better at new moon"
    ]
   ],
   "p": [
    [
     "Silver Shadow",
     "Steal chance +10% at night"
    ],
    [
     "Silver Fingers",
     "SPD +5%"
    ],
    [
     "Lunar Fortune",
     "Night steals find rarer items"
    ]
   ],
   "u": [
    "Thief of Moons",
    "Steals from every foe; all succeed"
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
  "T|GE": {
   "name": "Sandstalker",
   "legend": "Dune Phantom",
   "role": "Terrain rogue",
   "sig": "Starts hidden in forest or desert: the first hit is a sure critical.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Dune Strike",
     "Deals a critical from hiding in sand or forest"
    ],
    [
     "Sandstorm",
     "Inflicts Blind on all foes; deals Earth damage"
    ]
   ],
   "p": [
    [
     "Camouflage",
     "Evasion +10% in forest or desert"
    ],
    [
     "Desert Feet",
     "SPD +5% in forest or desert"
    ],
    [
     "Dune Fang",
     "Hidden first-hit damage +20%"
    ]
   ],
   "u": [
    "Dune Phantom",
    "Deals critical hits to all foes from hiding"
   ]
  },
  "T|CH": {
   "name": "Turnthief",
   "legend": "Thief of Time",
   "role": "Turn stealer",
   "sig": "Steals a foe’s next turn and gives it to an ally, once per battle.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Stolen Moment",
     "Steals a foe’s turn; gives it to an ally"
    ],
    [
     "Time Snatch",
     "Steals a foe’s buff and gives it to an ally"
    ]
   ],
   "p": [
    [
     "Light-Fingered Time",
     "SPD +10%"
    ],
    [
     "Quick Time",
     "Evasion +5%"
    ],
    [
     "Master of Moments",
     "Turn steal 2 per battle"
    ]
   ],
   "u": [
    "Thief of Time",
    "Steals every foe’s next turn"
   ]
  },
  "T|HE": {
   "name": "Lurker",
   "legend": "Phantom Lurker",
   "role": "Ambusher",
   "sig": "An hour still sets an ambush: the next battle starts with every foe Blinded.",
   "lead": "SPD and MDEF",
   "s": [
    [
     "Ambush",
     "Inflicts Blind on one foe; deals ATK damage"
    ],
    [
     "Patient Knife",
     "Deals critical damage after waiting 1 turn"
    ]
   ],
   "p": [
    [
     "Lying in Wait",
     "Critical chance +10% on turn 1"
    ],
    [
     "Still Shadow",
     "Evasion +5%"
    ],
    [
     "Long Ambush",
     "Ambush Blind lasts 1 turn longer"
    ]
   ],
   "u": [
    "Phantom Lurker",
    "Inflicts Blind on all foes; deals critical hits to each"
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
  "T|PI": {
   "name": "Relic Hunter",
   "legend": "Relic Lord",
   "role": "Relic thief",
   "sig": "Steals rare relics from bosses near saved places.",
   "lead": "SPD and HP",
   "s": [
    [
     "Relic Grab",
     "Steals a rare item from a boss"
    ],
    [
     "Pilgrim’s Pocket",
     "Steals an item; better near saved places"
    ]
   ],
   "p": [
    [
     "Reliquary",
     "Rare steal chance +10%"
    ],
    [
     "Relic Sense",
     "Steal chance +5%"
    ],
    [
     "Relic Lore",
     "Boss relic steals always succeed once per battle"
    ]
   ],
   "u": [
    "Relic Lord’s Prize",
    "Steals the rarest item from every foe"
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
  "T|BA": {
   "name": "Con Artist",
   "legend": "Grand Swindler",
   "role": "Charmer",
   "sig": "Charmed foes pay coins. Charm chance +15%.",
   "lead": "SPD and SP",
   "s": [
    [
     "Silver Tongue",
     "Inflicts Charm; Steals coins"
    ],
    [
     "Sweet Talk",
     "Inflicts Charm on all foes at lower chance"
    ]
   ],
   "p": [
    [
     "Smooth Talk",
     "Charm chance +10%"
    ],
    [
     "Grifter",
     "Coins from Charmed foes +10%"
    ],
    [
     "Grand Con",
     "Charm lasts 1 turn longer"
    ]
   ],
   "u": [
    "Grand Swindle",
    "Inflicts Charm on all foes; Steals coins from each"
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
  "VA|SG": {
   "name": "Eclipse Lord",
   "legend": "Lord of the Eclipse",
   "role": "Moon vampire",
   "sig": "Under a full moon at night, light weakness disappears.",
   "lead": "ATK and MAG",
   "s": [
    [
     "Eclipse Bite",
     "Deals Dark damage; Absorbs HP"
    ],
    [
     "Penumbra",
     "Inflicts Blind on all foes; Absorbs HP"
    ]
   ],
   "p": [
    [
     "Shrouded",
     "Light damage taken -15%"
    ],
    [
     "Shade Walker",
     "Evasion +5% at night"
    ],
    [
     "Total Eclipse",
     "Full-moon Light immunity also grants MDEF +10%"
    ]
   ],
   "u": [
    "Lord of the Eclipse",
    "Deals heavy Dark damage to all foes; Absorbs HP"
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
  "VA|GE": {
   "name": "Bog Fiend",
   "legend": "Mire Lord",
   "role": "Swamp drainer",
   "sig": "In rain, drain heals double and each hit may Slow (25%).",
   "lead": "ATK and MAG",
   "s": [
    [
     "Mire Drain",
     "Absorbs HP; may inflict Slow"
    ],
    [
     "Swamp Grip",
     "Inflicts Slow on all foes"
    ]
   ],
   "p": [
    [
     "Bogborn",
     "HP +10% in rain"
    ],
    [
     "Mire Hide",
     "DEF +5% in rain"
    ],
    [
     "Bog Lord",
     "Rain drain +10%"
    ]
   ],
   "u": [
    "Mire Lord",
    "Absorbs HP from all foes; inflicts Slow on each"
   ]
  },
  "VA|CH": {
   "name": "Timeless Count",
   "legend": "Lord of Eternity",
   "role": "Age drainer",
   "sig": "Each drain pushes the foe back in the turn order.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Age Drain",
     "Absorbs HP; pushes the foe back"
    ],
    [
     "Age Curse",
     "Inflicts Slow on all foes; Absorbs HP"
    ]
   ],
   "p": [
    [
     "Ancient Patience",
     "SPD +5%"
    ],
    [
     "Endless Night",
     "HP +5% at night"
    ],
    [
     "Count of Ages",
     "Drain turn push +1"
    ]
   ],
   "u": [
    "Lord of Eternity",
    "Absorbs HP from all foes; pushes each back"
   ]
  },
  "VA|HE": {
   "name": "Sleeper",
   "legend": "The Ancient Sleeper",
   "role": "Resting drainer",
   "sig": "After 6 hours of rest: full HP and drain +20% in the next battle.",
   "lead": "ATK and MDEF",
   "s": [
    [
     "Waking Bite",
     "Deals ATK damage; Absorbs HP; more after rest"
    ],
    [
     "Coffin Rest",
     "Restores 30% HP to self; skips next turn"
    ]
   ],
   "p": [
    [
     "Deep Slumber",
     "Drain +10% after rest"
    ],
    [
     "Deep Sleep",
     "HP +10%"
    ],
    [
     "Old Blood",
     "Rest drain bonus +10%"
    ]
   ],
   "u": [
    "The Ancient Wakes",
    "Restores all HP; Absorbs HP from all foes"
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
  "VA|PI": {
   "name": "Penitent",
   "legend": "Penitent Count",
   "role": "Atoning drainer",
   "sig": "Drain heals allies instead of you, more on streak days.",
   "lead": "ATK and HP",
   "s": [
    [
     "Penance",
     "Absorbs HP; gives it to an ally"
    ],
    [
     "Confession",
     "Absorbs HP from one foe; Dispels an ally’s ailment"
    ]
   ],
   "p": [
    [
     "Atonement",
     "Drain heal to allies +10%"
    ],
    [
     "Penitence",
     "MDEF +5%"
    ],
    [
     "Redemption",
     "Ally drain heal +5% on streak days"
    ]
   ],
   "u": [
    "Penitent Count’s Mercy",
    "Absorbs HP from all foes; Restores HP to all allies"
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
  "VA|BA": {
   "name": "Aristocrat",
   "legend": "Eternal Aristocrat",
   "role": "Charmer",
   "sig": "Charmed foes fight for you for 1 turn.",
   "lead": "ATK and SPD",
   "s": [
    [
     "Enthrall",
     "Inflicts Charm; Absorbs HP"
    ],
    [
     "Masquerade",
     "Inflicts Charm on all foes"
    ]
   ],
   "p": [
    [
     "Noble Bearing",
     "Charm chance +10%"
    ],
    [
     "Velvet Voice",
     "SP +5%"
    ],
    [
     "Grand Ball",
     "Charmed foes strike their own side for +10%"
    ]
   ],
   "u": [
    "Eternal Court",
    "Inflicts Charm on all foes; they fight for you for 1 turn"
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
  "SG|M": {
   "name": "Astromancer",
   "legend": "Grand Astromancer",
   "role": "Star caster",
   "sig": "Calls meteors that grow stronger as the moon fills (up to +30%).",
   "lead": "MAG and SP",
   "s": [
    [
     "Star Bolt",
     "Deals Light MAG damage; grows with the moon"
    ],
    [
     "Moonfall",
     "Deals Light MAG damage to all foes; grows with the moon"
    ]
   ],
   "p": [
    [
     "Celestial Focus",
     "MAG +5% at night"
    ],
    [
     "Lunar Focus",
     "SP +5%"
    ],
    [
     "Starfall Mastery",
     "Meteor cap +10%"
    ]
   ],
   "u": [
    "Grand Astromancy",
    "Calls meteors on all foes; grows with the moon"
   ]
  },
  "SG|GE": {
   "name": "Tide Caller",
   "legend": "Lord of Tides",
   "role": "Tide caster",
   "sig": "Water spells deal up to +25% at full and new moon.",
   "lead": "MAG and DEF",
   "s": [
    [
     "Tide Call",
     "Deals Water damage to all foes"
    ],
    [
     "Riptide",
     "Deals Water damage; inflicts Slow"
    ]
   ],
   "p": [
    [
     "Tidal Pull",
     "Water damage +10% by moon"
    ],
    [
     "Tidal Mind",
     "MAG +5%"
    ],
    [
     "Spring Tide",
     "Tide bonus +10%"
    ]
   ],
   "u": [
    "Lord of Tides",
    "Deals massive Water damage to all foes"
   ]
  },
  "SG|CH": {
   "name": "Horologer",
   "legend": "Keeper of Celestial Hours",
   "role": "Sky timekeeper",
   "sig": "Time-of-day bonuses are 50% stronger on solstices and equinoxes.",
   "lead": "MAG and SPD",
   "s": [
    [
     "Sun Dial",
     "Grants all allies the time-of-day bonus +20%"
    ],
    [
     "Turning Hours",
     "Grants all allies the next time-of-day bonus now"
    ]
   ],
   "p": [
    [
     "Solar Calendar",
     "Time bonuses +10%"
    ],
    [
     "Star Clock",
     "SPD +5%"
    ],
    [
     "Solstice",
     "Solstice bonus +10%"
    ]
   ],
   "u": [
    "Celestial Hours",
    "Grants all allies dawn, noon and dusk bonuses at once"
   ]
  },
  "SG|HE": {
   "name": "Astronomer",
   "legend": "Royal Astronomer",
   "role": "Patient stargazer",
   "sig": "Staying put at night charges a Star Beam (+10% per hour, up to +30%).",
   "lead": "MAG and MDEF",
   "s": [
    [
     "Star Beam",
     "Deals Light MAG damage; +10% per hour still"
    ],
    [
     "Observatory",
     "Reveals all foes; next spell +20%"
    ]
   ],
   "p": [
    [
     "Night Watch",
     "MAG +5% at night"
    ],
    [
     "Night Study",
     "SP +10%"
    ],
    [
     "Royal Star Chart",
     "Star Beam cap +10%"
    ]
   ],
   "u": [
    "Royal Observatory",
    "Deals massive Light damage to one foe; never misses"
   ]
  },
  "SG|C": {
   "name": "Lunar Priest",
   "legend": "High Lunar Priest",
   "role": "Moon healer",
   "sig": "Heals grow with the moon, up to +30% at full moon.",
   "lead": "MAG and MDEF",
   "s": [
    [
     "Moon Heal",
     "Restores HP to one ally; grows with the moon"
    ],
    [
     "Tide of Grace",
     "Restores HP to all allies; grows with the moon"
    ]
   ],
   "p": [
    [
     "Lunar Grace",
     "Healing +5% at night"
    ],
    [
     "Moon Blessing",
     "MDEF +5%"
    ],
    [
     "Lunar Sanctuary",
     "Full-moon healing +10%"
    ]
   ],
   "u": [
    "High Lunar Rite",
    "Restores HP to and Revives all allies; grows with the moon"
   ]
  },
  "SG|PI": {
   "name": "Star Pilgrim",
   "legend": "Follower of the North Star",
   "role": "Guided walker",
   "sig": "Visiting a saved place at night blesses the next day.",
   "lead": "MAG and HP",
   "s": [
    [
     "North Star",
     "Grants all allies Accuracy and SPD up"
    ],
    [
     "Pole Star",
     "Grants all allies Evasion +10%"
    ]
   ],
   "p": [
    [
     "Guided",
     "Blessing lasts 1 more day"
    ],
    [
     "Pilgrim’s Star",
     "HP +5% at night"
    ],
    [
     "Star Path",
     "Night blessing lasts 2 days"
    ]
   ],
   "u": [
    "Follower of the North Star",
    "Grants all allies all stats +20% for 3 turns"
   ]
  },
  "SG|AP": {
   "name": "Moonbrewer",
   "legend": "Moonbrew Master",
   "role": "Lunar brewer",
   "sig": "Potions brewed at full moon come out rare.",
   "lead": "MAG and SP",
   "s": [
    [
     "Moonbrew",
     "Uses a potion at double strength"
    ],
    [
     "Star Potion",
     "Restores HP and SP to one ally"
    ]
   ],
   "p": [
    [
     "Lunar Distilling",
     "Rare brew chance +10%"
    ],
    [
     "Night Still",
     "Potion healing +5% at night"
    ],
    [
     "Moonlit Alchemy",
     "Full-moon brews +1"
    ]
   ],
   "u": [
    "Moonbrew Master",
    "Restores HP and SP to all allies; Dispels ailments"
   ]
  },
  "SG|TA": {
   "name": "Starbinder",
   "legend": "Binder of Constellations",
   "role": "Constellation tamer",
   "sig": "Each monster gets a star sign that boosts it on its moon phase.",
   "lead": "MAG and HP",
   "s": [
    [
     "Star Binding",
     "Grants one monster its star-sign boost"
    ],
    [
     "Zodiac",
     "Grants all monsters their star-sign boost at half power"
    ]
   ],
   "p": [
    [
     "Constellation",
     "Monster stats +5% at night"
    ],
    [
     "Star Bond",
     "Monster EXP +5%"
    ],
    [
     "Celestial Pack",
     "Star-sign boost +10%"
    ]
   ],
   "u": [
    "Binder of Constellations",
    "Every monster gets its star-sign boost at full power"
   ]
  },
  "SG|BA": {
   "name": "Night Singer",
   "legend": "Singer of Stars",
   "role": "Night support",
   "sig": "At night, songs give the party +10% to all stats.",
   "lead": "MAG and SPD",
   "s": [
    [
     "Nocturne",
     "Grants all allies all stats +10% at night"
    ],
    [
     "Starlight Lullaby",
     "Inflicts Sleep on all foes"
    ]
   ],
   "p": [
    [
     "Night Voice",
     "Songs last 1 turn longer at night"
    ],
    [
     "Night Chorus",
     "SP +5%"
    ],
    [
     "Starsong",
     "Night song bonus +5%"
    ]
   ],
   "u": [
    "Singer of Stars",
    "Grants all allies all stats +25% for 3 turns"
   ]
  },
  "SG|ME": {
   "name": "Fortune Teller",
   "legend": "Seer of Fortunes",
   "role": "Luck trader",
   "sig": "A daily star reading gives one shop or loot boost that changes with the moon.",
   "lead": "MAG and ATK",
   "s": [
    [
     "Star Reading",
     "Grants one loot or shop boost by moon phase"
    ],
    [
     "Lucky Star",
     "Grants all allies Critical chance +10%"
    ]
   ],
   "p": [
    [
     "Fortune Sense",
     "Item drops +5%"
    ],
    [
     "Fortune Read",
     "Shop prices -5%"
    ],
    [
     "Star of Fortune",
     "Daily boost doubles at full moon"
    ]
   ],
   "u": [
    "Seer of Fortunes",
    "Doubles all drops and coins this battle"
   ]
  },
  "M|GE": {
   "name": "Stormcaller",
   "legend": "Tempest Lord",
   "role": "Weather caster",
   "sig": "Spells that match today’s real weather deal +25%.",
   "lead": "MAG and DEF",
   "s": [
    [
     "Weather Bolt",
     "Deals the element of today’s weather to one foe"
    ],
    [
     "Thunderhead",
     "Deals Thunder damage to all foes"
    ]
   ],
   "p": [
    [
     "Storm Sense",
     "MAG +5%"
    ],
    [
     "Weather Eye",
     "SP +5%"
    ],
    [
     "Storm Lord",
     "Weather-match bonus +10%"
    ]
   ],
   "u": [
    "Tempest Lord",
    "Deals massive weather-element damage to all foes"
   ]
  },
  "M|CH": {
   "name": "Chronoweaver",
   "legend": "Weaver of Eras",
   "role": "Delayed caster",
   "sig": "Time Bomb spells hit every foe, at all-foes power.",
   "lead": "MAG and SPD",
   "s": [
    [
     "Time Weave",
     "Deals MAG damage to all foes after 1 turn"
    ],
    [
     "Rewind Spell",
     "Repeats your last spell at half SP"
    ]
   ],
   "p": [
    [
     "Woven Hours",
     "Delayed spell damage +10%"
    ],
    [
     "Time Sense",
     "SPD +5%"
    ],
    [
     "Era Mastery",
     "Time Bomb spells +15%"
    ]
   ],
   "u": [
    "Weaver of Eras",
    "Deals delayed MAG damage to all foes for 3 turns"
   ]
  },
  "M|HE": {
   "name": "Mystic",
   "legend": "Grand Mystic",
   "role": "Meditating caster",
   "sig": "SP refills fully after 2 hours in one place.",
   "lead": "MAG and MDEF",
   "s": [
    [
     "Mystic Focus",
     "Restores SP; next spell +30%"
    ],
    [
     "Trance",
     "Restores 30% SP to self; skips next turn"
    ]
   ],
   "p": [
    [
     "Inner Sight",
     "SP +10%"
    ],
    [
     "Clear Mind",
     "MDEF +5%"
    ],
    [
     "Bottomless Well",
     "SP refill after 1 hour instead of 2"
    ]
   ],
   "u": [
    "Grand Mystic’s Trance",
    "Restores all SP to all allies"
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
  "M|PI": {
   "name": "Sanctum Mage",
   "legend": "Lord of Sanctums",
   "role": "Place caster",
   "sig": "Spells cost 20% less SP for a day after visiting a saved place.",
   "lead": "MAG and HP",
   "s": [
    [
     "Sanctum Bolt",
     "Deals MAG damage; costs less near saved places"
    ],
    [
     "Sanctum Ward",
     "Grants all allies MDEF +15%"
    ]
   ],
   "p": [
    [
     "Sanctum Calm",
     "SP +5% near saved places"
    ],
    [
     "Sanctum Focus",
     "MAG +5% near saved places"
    ],
    [
     "Sanctum Master",
     "Saved-place discount lasts 2 days"
    ]
   ],
   "u": [
    "Lord of Sanctums",
    "Deals heavy MAG damage to all foes; Restores SP to all allies"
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
  "M|BA": {
   "name": "Spellsinger",
   "legend": "Arcane Virtuoso",
   "role": "Song caster",
   "sig": "Songs carry your last spell’s element and hit every foe for 20% power.",
   "lead": "MAG and SPD",
   "s": [
    [
     "Spell Song",
     "Grants all allies MAG up; deals 20% to all foes"
    ],
    [
     "Aria",
     "Grants all allies MAG +15% for 3 turns"
    ]
   ],
   "p": [
    [
     "Arcane Tempo",
     "Songs cost 10% less SP"
    ],
    [
     "Spell Voice",
     "SP +5%"
    ],
    [
     "Grand Aria",
     "Song splash +10%"
    ]
   ],
   "u": [
    "Arcane Virtuoso",
    "Deals heavy element-song damage to all foes"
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
  "GE|CH": {
   "name": "Eonshaper",
   "legend": "Lord of Eons",
   "role": "Slow-earth caster",
   "sig": "Earth spells grow stronger each turn they wait.",
   "lead": "MAG and SPD",
   "s": [
    [
     "Slow Stone",
     "Deals Earth damage; +20% per turn it waits"
    ],
    [
     "Time Quake",
     "Deals Earth damage to all foes; Pushes them back"
    ]
   ],
   "p": [
    [
     "Deep Time",
     "Earth damage +10%"
    ],
    [
     "Slow Earth",
     "DEF +5%"
    ],
    [
     "Eon Stone",
     "Waiting bonus cap +20%"
    ]
   ],
   "u": [
    "Lord of Eons",
    "Deals massive Earth damage to all foes; grows each turn waited"
   ]
  },
  "GE|HE": {
   "name": "Earthsleeper",
   "legend": "Sleeping Titan",
   "role": "Rooted caster",
   "sig": "Earth spells +5% per hour still (up to +30%).",
   "lead": "MAG and MDEF",
   "s": [
    [
     "Rooted Spell",
     "Deals Earth damage; +10% per hour still"
    ],
    [
     "Deep Quake",
     "Deals Earth damage to all foes; may inflict Stun"
    ]
   ],
   "p": [
    [
     "Earthsleep",
     "DEF +5%"
    ],
    [
     "Root Sleep",
     "HP +5%"
    ],
    [
     "Titan’s Dream",
     "Stillness bonus +10%"
    ]
   ],
   "u": [
    "Sleeping Titan",
    "Deals massive Earth damage to all foes; may inflict Stun"
   ]
  },
  "GE|C": {
   "name": "Gaia Priest",
   "legend": "Voice of Gaia",
   "role": "Rain healer",
   "sig": "Party heals 3% each turn, 5% in rain.",
   "lead": "MAG and MDEF",
   "s": [
    [
     "Gaia’s Rain",
     "Restores HP to all allies; more in rain"
    ],
    [
     "Bloom",
     "Grants all allies regen 5% for 3 turns"
    ]
   ],
   "p": [
    [
     "Verdant",
     "Regen +1% in rain"
    ],
    [
     "Green Grace",
     "MDEF +5%"
    ],
    [
     "Gaia’s Heart",
     "Rain healing +2%"
    ]
   ],
   "u": [
    "Voice of Gaia",
    "Restores HP to and Revives all allies"
   ]
  },
  "GE|PI": {
   "name": "Stonekeeper",
   "legend": "Keeper of Standing Stones",
   "role": "Holy ground",
   "sig": "A saved place becomes holy ground: +15% to all stats there.",
   "lead": "MAG and HP",
   "s": [
    [
     "Stone Circle",
     "Grants all allies DEF up; more on holy ground"
    ],
    [
     "Ley Stone",
     "Restores SP to all allies on holy ground"
    ]
   ],
   "p": [
    [
     "Sacred Stone",
     "DEF +5% near saved places"
    ],
    [
     "Stone Faith",
     "HP +5%"
    ],
    [
     "Ancient Circle",
     "Holy ground bonus +5%"
    ]
   ],
   "u": [
    "Standing Stones",
    "Grants all allies all stats +25% for 3 turns"
   ]
  },
  "GE|AP": {
   "name": "Crystal Alchemist",
   "legend": "Crystal Patriarch",
   "role": "Crystal brewer",
   "sig": "Potions also grant resistance to today’s weather element.",
   "lead": "MAG and SP",
   "s": [
    [
     "Crystal Draught",
     "Uses a potion; grants resistance to today’s element"
    ],
    [
     "Prism Shard",
     "Grants all allies resistance to one element"
    ]
   ],
   "p": [
    [
     "Crystal Lore",
     "Item healing +10%"
    ],
    [
     "Crystal Sense",
     "MDEF +5%"
    ],
    [
     "Geode Heart",
     "Crystal potions +15%"
    ]
   ],
   "u": [
    "Crystal Patriarch",
    "Restores HP to all allies; grants every resistance"
   ]
  },
  "GE|TA": {
   "name": "Wildspeaker",
   "legend": "Voice of the Wild",
   "role": "Terrain tamer",
   "sig": "Monsters native to the terrain or weather get +20% stats.",
   "lead": "MAG and HP",
   "s": [
    [
     "Call of the Land",
     "Grants native monsters stats up"
    ],
    [
     "Land’s Call",
     "Summons a native monster ally for 2 turns"
    ]
   ],
   "p": [
    [
     "Wild Voice",
     "Monster stats +5%"
    ],
    [
     "Earth Bond",
     "Monster HP +5%"
    ],
    [
     "Native Might",
     "Native monster bonus +10%"
    ]
   ],
   "u": [
    "Voice of the Wild",
    "Every monster acts at once with +30% stats"
   ]
  },
  "GE|BA": {
   "name": "Rainsinger",
   "legend": "Rain Prophet",
   "role": "Weather support",
   "sig": "Sings a new weather into the battle for 3 turns.",
   "lead": "MAG and SPD",
   "s": [
    [
     "Rain Song",
     "Changes the battle weather for 3 turns"
    ],
    [
     "Thunder Song",
     "Deals Thunder damage to all foes; changes weather to storm"
    ]
   ],
   "p": [
    [
     "Weather Voice",
     "Weather lasts 1 turn longer"
    ],
    [
     "Cloud Voice",
     "SP +5%"
    ],
    [
     "Weather Maestro",
     "Sung weather also grants all allies SPD +10%"
    ]
   ],
   "u": [
    "Rain Prophet",
    "Changes the weather and grants all allies its bonus"
   ]
  },
  "GE|ME": {
   "name": "Prospector",
   "legend": "Gold Rush King",
   "role": "Treasure digger",
   "sig": "Finds ore and gems after battles, more near mountains and rivers.",
   "lead": "MAG and ATK",
   "s": [
    [
     "Strike Gold",
     "Deals ATK damage; better ore and gem drops"
    ],
    [
     "Gem Strike",
     "Deals ATK damage; Reveals gems"
    ]
   ],
   "p": [
    [
     "Gold Sense",
     "Coin drops +10%"
    ],
    [
     "Assay",
     "Sale prices +10% for ore and gems"
    ],
    [
     "Rich Vein",
     "Ore and gem finds +1"
    ]
   ],
   "u": [
    "Gold Rush King",
    "Deals coin damage to all foes; doubles drops"
   ]
  },
  "CH|HE": {
   "name": "Dreamwalker",
   "legend": "Lord of Dreams",
   "role": "Sleep timer",
   "sig": "A still night turns into Chimes in the morning.",
   "lead": "SPD and MDEF",
   "s": [
    [
     "Dream Step",
     "Grants one ally an extra turn"
    ],
    [
     "Lull",
     "Inflicts Sleep on one foe"
    ]
   ],
   "p": [
    [
     "Lucid Rest",
     "Chime gains +1 after a still night"
    ],
    [
     "Dream Rest",
     "SP +10%"
    ],
    [
     "Endless Dream",
     "Still-night Chimes +1"
    ]
   ],
   "u": [
    "Lord of Dreams",
    "Inflicts Sleep on all foes; grants all allies an extra turn"
   ]
  },
  "CH|C": {
   "name": "Oracle",
   "legend": "High Oracle",
   "role": "Rewind healer",
   "sig": "Rewind heals the whole party. Shows the next foe action.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Oracle’s Rewind",
     "Restores the HP all allies lost since their last turn"
    ],
    [
     "Prophecy",
     "Reveals all foe actions for 1 round"
    ]
   ],
   "p": [
    [
     "Foresight",
     "Reveals the next foe action"
    ],
    [
     "Clear Sight",
     "MDEF +5%"
    ],
    [
     "Oracle’s Grace",
     "Rewind heal +10%"
    ]
   ],
   "u": [
    "High Oracle",
    "Rewinds all allies to the start of the round"
   ]
  },
  "CH|PI": {
   "name": "Bellringer",
   "legend": "Ringer of Hours",
   "role": "Ritual timekeeper",
   "sig": "Visiting a saved place at the same hour daily: +1 Chime every 3 days.",
   "lead": "SPD and HP",
   "s": [
    [
     "Toll the Bell",
     "Spends a Chime: grants all allies ATK up"
    ],
    [
     "Bell of Dawn",
     "Grants all allies SPD +10% and DEF +10%"
    ]
   ],
   "p": [
    [
     "Ritual Hours",
     "Chime gain +1 every 5 days"
    ],
    [
     "Bell Tower",
     "HP +5%"
    ],
    [
     "Great Bell",
     "Chime bonus +2% per Chime"
    ]
   ],
   "u": [
    "Ringer of Hours",
    "Spends all Chimes: all allies all stats +10% per Chime"
   ]
  },
  "CH|AP": {
   "name": "Hourglass Brewer",
   "legend": "Keeper of Elixirs",
   "role": "Delayed brewer",
   "sig": "Potions heal again next turn for half.",
   "lead": "SPD and MAG",
   "s": [
    [
     "Slow Elixir",
     "Restores HP; heals again next turn for half"
    ],
    [
     "Steep Potion",
     "Restores HP to all allies over 2 turns"
    ]
   ],
   "p": [
    [
     "Steeped",
     "Item healing +10%"
    ],
    [
     "Brewing Time",
     "SP +5%"
    ],
    [
     "Aged Elixir",
     "Second heal at 75% instead of half"
    ]
   ],
   "u": [
    "Keeper of Elixirs",
    "Restores HP to all allies for 3 turns"
   ]
  },
  "CH|TA": {
   "name": "Epoch Tamer",
   "legend": "Tamer of Ages",
   "role": "Bond tamer",
   "sig": "Alarm trips give your monsters Bond.",
   "lead": "SPD and HP",
   "s": [
    [
     "Bond of Ages",
     "Grants one monster Bond +1 and stats up"
    ],
    [
     "Ancient Bond",
     "Grants all monsters SPD +15%"
    ]
   ],
   "p": [
    [
     "Timeless Bond",
     "Monster EXP +10%"
    ],
    [
     "Era Bond",
     "Monster DEF +5%"
    ],
    [
     "Bond Through Time",
     "Alarm-trip Bond +1"
    ]
   ],
   "u": [
    "Tamer of Ages",
    "Every monster evolves for this battle"
   ]
  },
  "CH|BA": {
   "name": "Rhythmist",
   "legend": "Lord of Tempo",
   "role": "Speed support",
   "sig": "Songs bring every ally’s next turn sooner.",
   "lead": "SPD and SP",
   "s": [
    [
     "Tempo Song",
     "Moves all allies up the turn order"
    ],
    [
     "Accelerando",
     "Grants all allies SPD +20% for 3 turns"
    ]
   ],
   "p": [
    [
     "Quickstep",
     "SPD +5%"
    ],
    [
     "Metronome",
     "SP +5%"
    ],
    [
     "Perfect Tempo",
     "Turn push +10%"
    ]
   ],
   "u": [
    "Lord of Tempo",
    "Grants all allies an extra turn"
   ]
  },
  "CH|ME": {
   "name": "Time Broker",
   "legend": "Broker of Hours",
   "role": "Turn seller",
   "sig": "Once a round, spend coins to give an ally an extra turn; the price rises each use.",
   "lead": "SPD and ATK",
   "s": [
    [
     "Buy Time",
     "Spends coins: grants one ally an extra turn"
    ],
    [
     "Time Loan",
     "Grants one ally 2 turns now; it skips 1 later"
    ]
   ],
   "p": [
    [
     "Time Is Money",
     "Turn price rises 25% less"
    ],
    [
     "Interest Rate",
     "Coins found +5%"
    ],
    [
     "Broker’s Edge",
     "Extra-turn price starts 25% lower"
    ]
   ],
   "u": [
    "Broker of Hours",
    "Spends coins: all allies get an extra turn"
   ]
  },
  "HE|C": {
   "name": "Anchorite",
   "legend": "Holy Anchorite",
   "role": "Still healer",
   "sig": "Party regen 3% each turn, 5% after 2 hours still.",
   "lead": "MDEF and MAG",
   "s": [
    [
     "Still Prayer",
     "Grants all allies regen for 3 turns"
    ],
    [
     "Desert Prayer",
     "Restores HP to all allies; more after rest"
    ]
   ],
   "p": [
    [
     "Hermit’s Peace",
     "Regen +1% after rest"
    ],
    [
     "Still Spirit",
     "MDEF +5%"
    ],
    [
     "Anchorite’s Peace",
     "Still regen +2%"
    ]
   ],
   "u": [
    "Holy Anchorite",
    "Restores HP to all allies; Dispels all ailments"
   ]
  },
  "HE|PI": {
   "name": "Abbot",
   "legend": "High Abbot",
   "role": "Home faith",
   "sig": "Staying at a saved place builds Faith that heals the party between battles.",
   "lead": "MDEF and HP",
   "s": [
    [
     "Abbey Rite",
     "Restores HP to all allies; more at saved places"
    ],
    [
     "Vespers",
     "Grants all allies MDEF +15%; Restores HP"
    ]
   ],
   "p": [
    [
     "Faithful",
     "Faith gain +10%"
    ],
    [
     "Abbey Bell",
     "HP +5%"
    ],
    [
     "High Abbot’s Faith",
     "Faith healing +10%"
    ]
   ],
   "u": [
    "High Abbot’s Grace",
    "Restores HP to and Revives all allies"
   ]
  },
  "HE|AP": {
   "name": "Distiller",
   "legend": "Grand Distiller",
   "role": "Slow brewer",
   "sig": "Brews 1 free potion per 2 hours still.",
   "lead": "MDEF and MAG",
   "s": [
    [
     "Slow Brew",
     "Restores HP to one ally; stronger after rest"
    ],
    [
     "Long Ferment",
     "Restores HP and SP to one ally"
    ]
   ],
   "p": [
    [
     "Distilled",
     "Potion healing +10%"
    ],
    [
     "Cellar",
     "Carry 1 more potion in battle"
    ],
    [
     "Master Distiller",
     "Free potion every 90 minutes still"
    ]
   ],
   "u": [
    "Grand Distillation",
    "Restores HP and SP to all allies"
   ]
  },
  "HE|TA": {
   "name": "Grove Keeper",
   "legend": "Keeper of the Grove",
   "role": "Nesting tamer",
   "sig": "Resting monsters gain XP while you stay put.",
   "lead": "MDEF and HP",
   "s": [
    [
     "Grove Rest",
     "Restores HP to your monsters"
    ],
    [
     "Nest Rest",
     "Restores 20% HP to all monsters"
    ]
   ],
   "p": [
    [
     "Nest",
     "Resting monster EXP +10%"
    ],
    [
     "Grove Calm",
     "Monster MDEF +5%"
    ],
    [
     "Sacred Grove",
     "A fallen monster revives once per battle"
    ]
   ],
   "u": [
    "Keeper of the Grove",
    "Restores HP to and Revives all your monsters"
   ]
  },
  "HE|BA": {
   "name": "Serenader",
   "legend": "Grand Serenader",
   "role": "Calm support",
   "sig": "A soothing song clears the party’s ailments each turn.",
   "lead": "MDEF and SPD",
   "s": [
    [
     "Soothing Song",
     "Dispels one ailment from every ally"
    ],
    [
     "Lullaby of Peace",
     "Grants all allies regen for 3 turns"
    ]
   ],
   "p": [
    [
     "Calm Voice",
     "Ailment resistance +10%"
    ],
    [
     "Serene",
     "SP +5%"
    ],
    [
     "Peace Song",
     "Ailment cleanse also restores 3% HP"
    ]
   ],
   "u": [
    "Grand Serenade",
    "Dispels all ailments; grants all allies immunity for 2 turns"
   ]
  },
  "HE|ME": {
   "name": "Shopkeeper",
   "legend": "Keeper of the Golden Counter",
   "role": "Stay-home trader",
   "sig": "Earns coins for every hour you stay in one place.",
   "lead": "MDEF and ATK",
   "s": [
    [
     "Counter Service",
     "Restores HP to one ally; costs coins"
    ],
    [
     "Open Shop",
     "Restores SP to one ally; costs coins"
    ]
   ],
   "p": [
    [
     "Shop Hours",
     "Coins per hour +10%"
    ],
    [
     "Steady Trade",
     "Coins found +5%"
    ],
    [
     "Golden Hours",
     "Shop prices -10%"
    ]
   ],
   "u": [
    "Golden Counter",
    "Restores HP and SP to all allies; costs coins"
   ]
  },
  "C|PI": {
   "name": "Monk",
   "legend": "Iron Fist Master",
   "role": "Martial artist",
   "sig": "Fights with bare fists. Last Stand.",
   "lead": "MAG and HP",
   "s": [
    [
     "Iron Palm",
     "Deals fist damage; may inflict Stun"
    ],
    [
     "Flurry",
     "Deals 4 fist hits to one foe"
    ]
   ],
   "p": [
    [
     "Iron Body",
     "Last Stand: endures one lethal blow"
    ],
    [
     "Chi Flow",
     "SP +5%"
    ],
    [
     "Iron Fist",
     "Fist damage +15%"
    ]
   ],
   "u": [
    "Hundred Fists",
    "Deals 10 fist hits to random foes"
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
  "C|BA": {
   "name": "Hymnist",
   "legend": "Choir of Heaven",
   "role": "Healing singer",
   "sig": "Songs heal the party 5% each turn they last.",
   "lead": "MAG and SPD",
   "s": [
    [
     "Hymn",
     "Restores HP to all allies 5% each turn for 3 turns"
    ],
    [
     "Psalm",
     "Dispels all ailments from all allies"
    ]
   ],
   "p": [
    [
     "Choir",
     "Song heal +2%"
    ],
    [
     "Choir Voice",
     "SP +5%"
    ],
    [
     "Heaven’s Chorus",
     "Songs Revive one fallen ally once per battle"
    ]
   ],
   "u": [
    "Choir of Heaven",
    "Restores HP to and Revives all allies"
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
  "PI|AP": {
   "name": "Physician",
   "legend": "Royal Physician",
   "role": "Efficient healer",
   "sig": "Healing skills cost 30% less SP.",
   "lead": "HP and MAG",
   "s": [
    [
     "Quick Remedy",
     "Restores HP to one ally at 30% less SP"
    ],
    [
     "House Call",
     "Restores HP and Dispels ailments from one ally"
    ]
   ],
   "p": [
    [
     "Bedside Manner",
     "Healing +10%"
    ],
    [
     "Physician’s Kit",
     "Item healing +10%"
    ],
    [
     "Court Physician",
     "Healing SP cost -10% more"
    ]
   ],
   "u": [
    "Royal Remedy",
    "Restores HP to all allies; Dispels all ailments"
   ]
  },
  "PI|TA": {
   "name": "Shepherd",
   "legend": "Good Shepherd",
   "role": "Loyal tamer",
   "sig": "A 7-day visit streak revives a fallen monster once per battle.",
   "lead": "HP and ATK",
   "s": [
    [
     "Shepherd’s Call",
     "Restores HP to your monsters"
    ],
    [
     "Flock Call",
     "All your monsters act with Priority"
    ]
   ],
   "p": [
    [
     "Faithful Flock",
     "Monster DEF +10%"
    ],
    [
     "Good Pasture",
     "Monster HP +10%"
    ],
    [
     "Shepherd’s Faith",
     "Streak revive also restores SP"
    ]
   ],
   "u": [
    "Good Shepherd",
    "Revives every fallen monster at full HP"
   ]
  },
  "PI|BA": {
   "name": "Chanter",
   "legend": "Grand Chanter",
   "role": "Chant support",
   "sig": "Chants grow 5% stronger per streak day (up to +30%).",
   "lead": "HP and SPD",
   "s": [
    [
     "Chant",
     "Grants all allies ATK and MAG up"
    ],
    [
     "Mantra",
     "Grants all allies regen and MAG up"
    ]
   ],
   "p": [
    [
     "Devoted Voice",
     "Chant +5% on streak days"
    ],
    [
     "Chant Breath",
     "SP +5%"
    ],
    [
     "Endless Chant",
     "Chant streak cap +10%"
    ]
   ],
   "u": [
    "Grand Chant",
    "Grants all allies all stats +30% for 3 turns"
   ]
  },
  "PI|ME": {
   "name": "Almoner",
   "legend": "High Almoner",
   "role": "Charity merchant",
   "sig": "Coins given at saved places bless the party for the day.",
   "lead": "HP and ATK",
   "s": [
    [
     "Alms",
     "Spends coins: grants all allies a blessing"
    ],
    [
     "Charity Feast",
     "Restores HP to all allies; costs coins"
    ]
   ],
   "p": [
    [
     "Charity",
     "Blessing lasts 1 more day"
    ],
    [
     "Almsgiver",
     "Coins found +5%"
    ],
    [
     "Blessed Giving",
     "Coin blessings +10%"
    ]
   ],
   "u": [
    "High Almoner’s Gift",
    "Spends coins: all allies all stats +20% for 3 turns"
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
  "AP|BA": {
   "name": "Charlatan",
   "legend": "Grand Charlatan",
   "role": "Item support",
   "sig": "Items you use spread to a second ally at half strength.",
   "lead": "MAG and SPD",
   "s": [
    [
     "Snake Oil",
     "Uses an item on two allies"
    ],
    [
     "Miracle Tonic",
     "Uses an item on all allies at half strength"
    ]
   ],
   "p": [
    [
     "Showmanship",
     "Item spread +10%"
    ],
    [
     "Patter",
     "SP +5%"
    ],
    [
     "Grand Hustle",
     "Spread items at 75% strength"
    ]
   ],
   "u": [
    "Grand Charlatan",
    "Uses one item on every ally at full strength"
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
  "TA|BA": {
   "name": "Ringmaster",
   "legend": "Grand Ringmaster",
   "role": "Showman",
   "sig": "Each monster action grants an ally a random buff.",
   "lead": "HP and SPD",
   "s": [
    [
     "Showtime",
     "Grants your monsters a random buff"
    ],
    [
     "Grand Finale",
     "Your monsters attack all foes"
    ]
   ],
   "p": [
    [
     "Crowd Pleaser",
     "Buff duration +1 turn"
    ],
    [
     "Showbill",
     "Monster SPD +5%"
    ],
    [
     "Big Top",
     "Monster stats +10%"
    ]
   ],
   "u": [
    "Grand Ringmaster",
    "Every monster acts; each grants an ally a buff"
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
  },
  "BA|ME": {
   "name": "Mogul",
   "legend": "Market Baron",
   "role": "Party healer",
   "sig": "Heals the party in style.",
   "lead": "SPD and ATK",
   "s": [
    [
     "Grand Gala",
     "Restores HP to all allies; grants ATK up"
    ],
    [
     "Encore Gala",
     "Repeats your last song for free"
    ]
   ],
   "p": [
    [
     "Patron of the Arts",
     "Shop prices -5%"
    ],
    [
     "Grand Patron",
     "Battle coins +10%"
    ],
    [
     "Baron’s Style",
     "Party heal +10%"
    ]
   ],
   "u": [
    "Market Baron’s Feast",
    "Restores HP to and Revives all allies; grants all stats up"
   ]
  }
 }
};
