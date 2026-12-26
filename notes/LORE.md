# The World of Wake Me There: lore bible

The canon for quests, the story, campaigns and future updates. Written by Chat B on 26 December 2026 from the game's own
text: the monster tales (assets/lore.js), the catalog (tiers, areas, regions), the realm (realm.js), the 21 paths and
190 hybrids (classtree-data.js), the ranks and patron gods (ladder.js), the adventurers and their stories
(Hero.java RECRUITS, friendstory.js, personality.js), the townsfolk, the TCG design (notes/tcg-design.md), dungeons,
shrines, chests and the seven relics.

Where this file and the game disagree, the game wins, and this file gets fixed. New lore is added here before it goes into
the game. Section 14 holds secrets that must stay out of the UI and the release notes.

---

## 1. The story in one page

Deep under the ice of Antarctica lies the **Wellspring**, the place where every creature of every legend first drew
breath. Old maps called the far south *Terra Australis Incognita*, the unknown southern land. The Polynesian navigator
Ui-te-Rangiora sailed past the edge of the world and found a sea of frozen foam. Under that foam the Wellspring still
turns.

The Wellspring does not make monsters. It makes **sparks**: small drifting lights with no shape and no name. The game
calls the smallest of them Wisps; village elders say a Wisp is a soul that lost its way home, and they are nearly right.
The **Ring Current**, the great ocean river that circles Antarctica and touches every sea, carries the sparks north. Where
a spark comes ashore, it listens. It takes the shape of the stories the people of that land tell. A spark that lands in
the Philippines and hears of a dragon that swallows the moon becomes the Bakunawa. The same spark landing off Norway,
hearing of an island that was really a beast, becomes the Kraken. That is why every land has its own monsters, and why
monsters of different lands are so often alike.

For thousands of years, people and creatures shared the world. That was the **Age of Myth**. Then came the
**Long Forgetting**. People stopped telling the old stories by the fire. The creatures did not die; they faded behind the
**Veil**, into the hidden side of the world, and waited.

Now the ice is cracking. The aurora over the south burns brighter every year, and the Wellspring is overflowing. This is
the **Great Thaw**, and it is the present day of the game. Sparks pour north faster than ever. The Veil has grown thin,
and the old creatures are walking back onto real streets, real shores and real mountains, the same map the player uses
every day.

A year before the game begins, the Thaw turned into war. Something born of all the forgotten tales, the **Hollow**, broke the **Southern Gate** under the ice and sent a grey host north. Every path fought under one banner in the **Rime War**. At its darkest hour the **Undying** appeared: Wakers who rose again every time they fell. They sealed the Gate at the Battle of the Rime Line, and the next morning, the **Quiet Dawn**, every one of them vanished. (Out of the story: the Undying are the players of the beta test.)

The player is a **Waker**: one of the rare people whose spirit can walk the hidden side while their body travels.
Wakers set an alarm, ride the bus or the train, and let their spirit roam, fight and seal creatures along the road.
The alarm that wakes them at their stop is the **Waking Bell**: it pulls the spirit home. Every real step a Waker walks
strengthens the bond between body and spirit. That is the heart of the game.

---

## 2. Cosmology

### 2.1 The Wellspring (Antarctica, below 60° South)
- A vast cavern sea under the ice sheet, lit from below. Its light rises through the ice and shows in the sky as the
  **aurora australis**.
- It turns slowly, like a millstone, and with each turn it sheds sparks.
- It is not good or evil. It is the source of *possibility*. What a spark becomes depends on the stories it hears.
- The **Rime Line** is the 60th parallel south. Below it lies **Terra Incognita, the Monster Realm** (in the game since
  v0.53). Beyond the Rime Line the eldest and strongest creatures live: those who came back to the source to rest. Every
  land's monsters are found there, none of them younger than Lv 60.
- No living traveller can cross the ice to the Wellspring itself. Only a spirit can. (In the game, players reach the
  realm by spirit journey.)

### 2.2 The Ring Current
- The ocean river that flows west to east around Antarctica, linking the Atlantic, Indian and Pacific oceans. In the
  lore it is the road of the sparks.
- Sea creatures are the closest kin to the Wellspring: they never left the water that carried them. This is why the
  great sea legends (Bakunawa, Leviathan, Kraken, the Siren Queen) are among the eldest.
- Sailors' tales of sea serpents "from Norway to the Pacific" are true: the same current feeds every coast.

### 2.3 Sparks, shapes and stories
- **Spark**: a newborn light with no shape. Wisps, Lantern Wisps, Will-o'-wisps, Santelmo and the Min Min Light are
  sparks that never chose a shape, or lost theirs.
- **Taking shape**: a spark becomes a creature by listening to a land's stories. The more a story is told, the stronger
  the creature it makes.
- **Tiers are the strength of a tale.** The game ranks monsters in five tiers "by the strength of their legend":
  - Tier 1, **Hearth tales**: small folk and nuisances (slimes, imps, Duwende, Leprechaun, Domovoi, Jackalope).
  - Tier 2, **Road tales**: beasts and warnings told to travellers (wolves, bandits, Kappa, Tiyanak, Redcap, Bigfoot).
  - Tier 3, **Land tales**: the famous monsters of a people (Tikbalang, Aswang, Kitsune, Oni, Banshee, Troll, Minotaur).
  - Tier 4, **Great tales**: legends known far beyond their homeland (Hydra, Chimera, Baba Yaga, Naga, Taniwha, Unicorn).
  - Tier 5, **Eldest tales**: the oldest and largest (Bakunawa, Nian, Kraken, Garuda, Koschei, Anansi, Simurgh, Druk).
- **Variants** (Rare and Ultra, and Shiny): when a spark comes ashore under a bright aurora it takes more light than its
  tale needs. Rare monsters wear other colours, Ultra ones turn golden, Shiny ones carry a sparkle. The Monster Realm,
  closest to the source, is full of them.
- **The Untold**: some sparks land where no story is told, in empty deserts, high ice or new cities. They shape
  themselves from the land itself and its weather. These are the game's original creatures with no folk tale: Thornhog,
  Mossling, Ember Fox, Frostfang, Storm Hawk, Sand Reaper, Lava Pup, Sun Lion, Crag Troll, Crystal Golem, Sky Roc and
  the rest, and the city-born Alley Cat, Gutter Hound, Street Brute, Scrap Golem and Iron Sentinel. They are young, and
  quick to change. The Untold are the creatures a future update can grow new tales for.
- **Hidden passives** are the small truths a creature carries from its tale (a Kitsune's guile, a Troll's stone skin).
  They are rolled when it takes shape and stay with it for life, in the RPG and in the TCG.

### 2.4 Lumens
- When a creature is defeated, it sheds part of its light. Wakers gather it as **Lumens**, the coin of the hidden side.
  This is why battles pay Lumens, and why the Pickpocket's and Goldie's tricks "pocket" them.
- Monsters of the realm shed three times as much, because they sit closer to the Wellspring.
- Lumens slowly fade if hoarded in the wild, so the hidden side runs on trade: shops, the Market Board and bounties.

### 2.5 Day and night: fond tales and fear tales
Every tale is told for a reason, and the reason decides when its creature walks.
- **Fond tales** (told to delight, to bless, to celebrate) make the **cozy creatures**, who roam by day: Giant Bees,
  Mossback Tortoises, the Sarimanok, Qilin, Tanuki, Kodama, Tomte, Brownies, Pixies, Jade Rabbit, Unicorn.
- **Fear tales** (told to warn: don't wander at night, don't go near the river) make the **dread creatures**, who roam by
  night: Aswang, Manananggal, Pontianak, La Llorona, Banshee, Black Shuck, Draugr, Strigoi, Wendigo.
- **Twilight** is the seam between them. The Twilight Lure and the Twilight Bell call both kinds at once, which is why
  wise Wakers use them sparingly.
- A few spirits belong to both (Diwata, Baku, Vila, Jack-o'-Lantern, the Min Min Light): they are kind to the respectful
  and terrible to the careless, exactly as their tales say.

### 2.6 Festival Spirits
Some tales are told only once a year, all at once, by millions of people. Their creatures are born each season and fade
when it ends: Father Christmas, Ded Moroz, Jack Frost, La Befana, the Yule Cat, the Yule Lads, the Easter Bunny,
Jack-o'-Lantern, Cupid. In the game they appear only in their season. They are powerful (some count among the Eldest)
because their tales are told everywhere at once, but they are rarely cruel. The Krampus is the one festival spirit
born of a warning, and he knows it.

### 2.7 The Veil, the hidden side and the Long Forgetting
- The **Veil** separates the everyday world from the **hidden side**, where creatures live. During the Age of Myth it
  was thin; during the Long Forgetting it hardened; in the Great Thaw it is thin again.
- Ordinary people still cannot see through it. They feel it: a smell of tobacco under a balete tree, a chill on a bridge,
  a light over a marsh. The tales are their memory of it.
- **Wakers** see both sides. Most become Wakers by accident: they fell asleep on a long trip and woke with their spirit
  somewhere else. The first time is always frightening.

---

## 3. The history of the world

### 3.1 The count of years
The world counts its years from the **First Turning**, when the ice of the last Ice Age retreated and the Wellspring turned
for the first time. This is the **Year of the Tale (YT)**. It matches the real Holocene calendar: YT = CE + 10,000, so the
game's present is **YT 12,026**. The Wellspring itself is older than the count; the time before it is the Long Winter.
Townsfolk write years as "the year 12,026"; scholars add YT.

### 3.2 The eras
| Era | Years | In short |
|---|---|---|
| **The Long Winter** | before YT 1 | Before the count. The Wellspring sleeps under the Ice Age ice. |
| **The First Turning** | YT 1 to 1,000 | The ice retreats, the Wellspring turns, and people tell the first tales. |
| **The Age of First Tales** | YT 1,000 to 4,000 | The Eldest take shape. The world ends for the first time. |
| **The Age of Pacts** | YT 4,000 to 7,000 | People and creatures make peace at shrines. The old paths are founded. |
| **The Age of Heroes** | YT 7,000 to 9,500 | Great watchers guard the first cities; heroes win their names. |
| **The Pact Wars** | YT 9,500 to 10,600 | Lords bind creatures in chains and send them to war. |
| **The Age of Voyages** | YT 10,600 to 11,600 | The Accord of Cards holds. Sailors and mapmakers reach the edges of the world. |
| **The Long Forgetting** | YT 11,600 to 11,950 | People stop telling the tales. The Veil hardens. Something is born of the silence. |
| **The Stirring** | YT 11,950 to 12,020 | New legends break through. The aurora brightens. |
| **The Rime War** | YT 12,020 to 12,026 | The Great War. The Southern Gate breaks; the Undying come and go. |
| **The Great Thaw** | YT 12,026 (now) | Now. The Gate holds, the Wellspring overflows, and new Wakers wake. |

Townsfolk call everything from the First Turning to the Age of Voyages **the Age of Myth**.

The whole timeline, event by event, with who tells each tale and the quest that grows from it, is in **Appendix A**.
The timeline page in the artifacts shows the same events.

### 3.3 The three endings
The Simurgh says she has seen the world end and begin three times. Each ending is a turning point that every Bard knows:
1. **The Drowning** (about YT 3,800): the seas rise and a whole land sinks. The world learns that nothing is permanent.
2. **The Ten Suns** (about YT 5,000): the sky burns until one archer shoots nine suns down. The world learns that it can be
   saved by one person who refuses to give up.
3. **The Rime Line** (YT 12,025): the Hollow is sealed under the ice. The world learns that it can be saved by many people
   who refuse to forget.
"The fourth is not written yet," the Simurgh says. It is the player's story.

### 3.4 The Hollow and the Grey Host
- **The Hollow** was born around YT 11,900, at the end of the Long Forgetting, from every tale that people stopped telling.
  It is a shape made of absence. It has no tale and no name of its own, so it eats other creatures' tales.
- A creature that loses its tale to the Hollow turns grey: it keeps its body but forgets who it is, and hungers for the
  stories of others. These are the **Grey Host** (also called the Hollow Host). In the game they can be shown as a grey
  variant of any monster.
- The Hollow cannot eat a tale while someone is telling it. That is why Bards matter so much in the war, and why the
  answer to the Hollow is always more stories, never fewer.
- What townsfolk know: the war, the Grey Host, the Southern Gate and the sealing. What they do not know: what the Hollow is
  (they call it "the Grey" or "the thing under the ice"). Its nature is revealed only in the campaign (section 14).

### 3.5 The Rime War (YT 12,020 to 12,025)
The Great War of the world. It is recent: every adult NPC lived through it, many lost someone, and most of the adventurers'
own stories are its scars.
- **YT 12,020, the Southern Gate breaks.** The Hollow cracks the passage through which sparks leave the Wellspring. Sparks
  come out grey. The Ring Current falters and seas fall silent.
- **YT 12,021, the Grey Blight.** Groves wither, harvests fail, healers run out of herbs.
- **YT 12,022, the Muster of the Paths.** All the paths fight under one banner; the nine road paths are founded in the war.
- **YT 12,023, the year of stands.** The Stand at the Five Roads, the fall of the Tidegate Ward, the chapels full of refugees.
- **YT 12,024, the Storm of the Rime.** A storm from under the ice grounds every sky ship.
- **YT 12,025, the Undying, Morwen's Winter, the Battle of the Rime Line and the Quiet Dawn.**

### 3.6 Heroes of the war
| Hero | Path | What they did | Where they are now |
|---|---|---|---|
| **Captain Edda Thornwall** | Warrior | Held the Five Roads so refugees could escape; stepped in front of the young Brom | Fell; the crossroads is her grave |
| **Ysolde the Lantern** | Cleric | Carried the Last Light into the Southern Gate so it could be sealed | Beyond the Gate; her lantern's flame lives on in Lumi's lantern |
| **The Silver Lancer** | Dragoon | Led the sky charge at the Rime Line | Alive; Kaya's rival, who spars with her once a year |
| **Reyes** | Gunner | Jax's partner; covered the retreat in the Storm of the Rime | Fell |
| **Queen Morwen** | Mage | Held the northern passes all winter | Gave her throne away; now an adventurer |
| **Elder Oswin** | Mage | Led the mages' circle; his student's rushed ward broke at the Tidegate | An adventurer; the student is now a teacher |
| **Count Vladislav** | Vampire | Fought by night, as he did in the Pact Wars | An adventurer, painting new friends |
| **Garran** | Warrior | Held his town gate for the whole war | An adventurer, past the gate at last |
| **Brother Tomas** | Cleric | Fed a thousand refugees in one winter | An adventurer, baking again |
| **Corrin Ashvale** | Bard | Wrote the Song of the Undying the morning after the Quiet Dawn | Wanders the regions; each Bard knows a verse |

The Eldest who chose the world and fought at the Rime Line: the Simurgh, Garuda, Druk, Kim Quy, the Firebird and Pegasus.
Others slept through it or fought for no one. None of them fought for the Hollow; the Grey Host was made of lesser
creatures whose tales were already fading.

### 3.7 The Undying
- **Who they were**: Wakers who appeared across the world in the spring of YT 12,025, all within days of each other.
  They bore the Waker's Mark like any Waker, but when they fell they rose again at the nearest town, every time.
- **What they did**: sealed Eldest nobody had sealed, mapped dungeons nobody had mapped, reached floors of the Endless
  Tower nobody has reached since, fought the first duels since the Accord, and sealed the Southern Gate at the Rime Line.
- **How people saw them**: strange, tireless, kind more often than not. They spoke oddly, of "builds", "patches" and
  "drops"; the world sometimes seemed to shift around them overnight. Some townsfolk worshipped them. Most just sold them
  bread.
- **The Quiet Dawn**: the morning after the last battle they all vanished, at once, everywhere. They left their cards, their
  gear, their names carved at shrines, notes in chests. Nobody knows where they went.
- **How many**: no two tellers agree. "A hundred." "A thousand." "Just a few, but they were everywhere."
- **Out of the story**: the Undying are the players of the beta test. Their vanishing is the end of the beta. A future
  update can honour them: an "Undying" title or card frame for beta players' accounts, their hero names carved at
  shrines, or their real records shown as legends ("the first to reach floor 30 of the Endless Tower").
- **The player is not one of them.** New Wakers can be mistaken for the Undying, but they fall for real and grow strong the
  slow way. That difference is a running thread in NPC talk.

### 3.8 How NPCs use the history
The history is written so the game can make quests and stories from it.
- **Every event in Appendix A has**: who tells it (townsfolk roles from the game's NPC list), one line an NPC says about it,
  and a quest seed.
- **Tellers**: an NPC picks events whose teller list includes its role. Sailors and fishers tell sea events, knights and
  guards tell war events, bards tell everything, children tell the Undying with the most wonder.
- **Place**: prefer events tied to the lore region the player stands in, and to the nearby dungeon theme (sea grottoes
  for the Drowning, crypts for the Pact Wars and the Draugr, ruins for the Watchers and the Labyrinth).
- **Level**: early levels hear the recent past (the Rime War, the Undying, the Thaw); deeper history opens as the
  player climbs the ranks, like an elder trusting a traveller with older tales.
- **Quest kinds** that every seed uses: visit a place, seal a creature, win a duel, recover a relic, escort travellers,
  pray at shrines, walk real steps or distance, bring a tale (a card) to someone.
- **Rumours and tavern talk** draw from the "said" lines. A line is never the whole tale; the player learns the rest by
  doing the quest.
- **Secret events** (marked in the appendix) are never told by NPCs. They appear only through the campaign.

## 4. Wakers

### 4.1 What a Waker is
- A person whose spirit can step out of the body and walk the hidden side while the body rests or travels.
- The spirit is tied to the body by the **Spirit Anchor**: the root of every Waker's power, and the first node of the
  class tree. A Waker without a strong anchor drifts and forgets the way home.
- **Steps strengthen the anchor.** Every real step walked, every kilometre travelled and every stop reached with the
  alarm pulls body and spirit closer. That is why trials ask for real steps, trips and shrines.

### 4.2 The Waking Bell
- The alarm that rings at a Waker's stop. It is the oldest Waker tool: in the Age of Myth it was a temple bell, then a
  ship's bell, now a phone.
- It calls the spirit home before the body misses its stop. A Waker who sleeps through the Bell can lose the way back.
- Chronomancers collect the echoes of the Bell as **Chimes** (their Chime Keeper trait).

### 4.3 Spirit journeys
- A Waker's spirit can travel far from the body for a time (up to two hours), hunting in other parts of the world.
- A spirit can also walk where no body can: across the Rime Line onto the Antarctic ice.
- Friends' spirits can be seen on the map as heroes; their spirits can join the same dungeon dream (co-op).

### 4.4 Ranks of a Waker's path
Every path climbs the same five ranks:

| Rank | Name in the game | Meaning in the lore |
|---|---|---|
| 0 | Amateur (Squire, Apprentice, Pickpocket, Acolyte…) | The Waker has chosen a path but not yet proven it |
| 1 | Class | Recognised by the path; the **Limit**, the path's ultimate, awakens |
| 2 | Advanced (the ascension) | The path branches; the Waker takes one of two advanced forms, or a Master rank with the class tree |
| 3 | Legendary | The path's legend accepts the Waker; few in each generation |
| 4 | ??? (Godtouched) | A patron god walks with the Waker; spoken of only in riddles |

**Why the XP slows** (v0.73): when a Waker reaches the level of the next rank but has not taken it, their spirit has
outgrown its anchor. Each further level pulls the anchor thinner, so progress slows to a crawl until the trial is taken.
The trials ask for real-world deeds because only the body can strengthen the anchor. Preparing for a trial early counts,
because the anchor remembers every step.

### 4.5 The patron gods
Each of the first twelve paths has a patron who watches its followers: Tyr (Warrior), Thoth (Mage), Hermes (Thief), Ra
(Cleric), Artemis (Archer), Nyx (Vampire), Cernunnos (Tamer), Plutus (Merchant), Asclepius (Apothecary), Perun (Gunner),
Fortuna (Businessman), Hephaestus (Blacksmith).
- The gods are not monsters and are never fought. They are the oldest tales of all, told so widely and so long that they
  became more than creatures.
- Lore rule: gods of living faiths are treated with respect. They test and reward; they are never villains.
- The nine newer paths (Guardian, Cartographer, Wayfarer, Stargazer, Geomancer, Chronomancer, Hermit, Pilgrim, Bard),
  founded in the Rime War, have no patron named yet. Open thread: their patrons can be revealed in a future campaign.

---

## 5. The 21 paths and the class tree

### 5.1 The paths
The twelve **old paths** were founded in the Age of Myth; the nine **road paths** were founded in the Rime War (YT 12,022), and draw strength from the real world (their traits read the moon, the clock, the distance walked, the places
saved).

| Path | Founded by / about | Advanced forms | Legend forms |
|---|---|---|---|
| Warrior | The first shield-bearers who stood between villages and beasts | Paladin, Dragoon | Holy Crusader, Dragon Lord |
| Mage | Scholars who learned to speak to sparks directly | Archmage, Sage | Arcane Sovereign, Grand Sage |
| Thief | Survivors of the Pact Wars who stole back what lords had taken | Ninja, Sniper | Shadow Master, Phantom Marksman |
| Cleric | Shrine keepers who kept the pacts | Saint, Monk | Divine Oracle, Iron Fist Master |
| Archer | Hunters who tracked creatures without killing them | Ranger Lord, Windwalker | Star Hunter, Storm Archer |
| Vampire | People who drank a creature's light to survive the Long Forgetting, and kept the habit | Nosferatu, Blood Lord | Elder Vampire, Crimson Monarch |
| Tamer | Herders who befriended creatures instead of sealing them | Beast King, Dragon Tamer | Wild Sovereign, Dragon Emperor |
| Merchant | Traders who first carried Lumens between lands | Tycoon, Guild Master | Merchant Prince, Trade Emperor |
| Apothecary | Healers who learned that every poison is also a cure | Alchemist, Plague Doctor | Philosopher, Plague Lord |
| Gunner | Wakers of the age of powder, keeping the roads safe | Deadeye, Artillerist | Legend Gunslinger, Siege Master |
| Businessman | City Wakers who found that a fair deal binds as well as a seal | CEO, Mogul | Conglomerate Titan, Market Baron |
| Blacksmith | Forgers of the first Seal Cards' iron frames | Legendary Blacksmith, Runesmith | Legendary Blacksmith, Rune Lord |
| Guardian | Wakers who hold the line while others sleep | Sentinel | Aegis Lord |
| Cartographer | Mapmakers of the hidden side | Pathfinder | Atlas Sage |
| Wayfarer | Wakers who walk instead of ride | Roadmaster | Endless Walker |
| Stargazer | Readers of the real moon and night sky | Astrologer | Star Sovereign |
| Geomancer | Listeners to the ground and the weather | Earthshaper | World Shaper |
| Chronomancer | Keepers of the Waking Bell's time | Timeweaver | Lord of Hours |
| Hermit | Those who grow strong by staying still | Ascetic | Mountain Sage |
| Pilgrim | Travellers bound to their saved places | Devotee | Eternal Pilgrim |
| Bard | Tellers of tales; the only path that *makes* stories | Troubadour | Golden Voice |

**The Bard's secret** (story thread): because creatures are shaped by stories, a Bard's songs can change a creature. A
strong enough song can calm a fear tale, or teach an Untold creature a name. This is the root of a future campaign.

### 5.2 The class tree: Spirit Anchor and Waystones
- The tree begins at the **Spirit Anchor**: the bond between body and spirit (4.1).
- Each path's line climbs from the anchor through **Master** nodes (the advanced rank) to **Legend** nodes.
- **Waystones** are straight roads between two lines: a Waker who walks two paths can bind them into one. The old names
  were Twin Arms, Kindred Spirit and Bonded Path. Binding a hybrid line is done at a guild, because the Guild keeps the
  records of every path ever joined.
- A **hybrid** is a new path made of two old ones. There are 190, one for every pair of the 20 paths in the tree. Each has
  a legend form. Examples: Vanguard (Warrior and Guardian; legend Iron Vanguard), Spellblade (Warrior and Mage),
  Dhampir (Vampire and Cleric), Druid (Cleric and Tamer), Lycan (Vampire and Tamer), Loremaster (Cartographer and
  Bard), Eonshaper (Geomancer and Chronomancer), Ringmaster (Tamer and Bard), Mogul (Bard and Merchant).
- Lore rule: every hybrid was **first walked by someone**. When a quest needs a mentor, the first walker of a hybrid is a
  ready-made NPC (for example the first Clockmaker, Blacksmith and Chronomancer, who built the first alarm bell).
- **Trials** (the ascension and rank quests) come in a **pure** version (win as a pure class) or a **hybrid** version
  (win using the hybrid's skills), depending on the road the Waker walks.

### 5.3 Spells, mastery and evolution
- Skills grow with use. After 20 uses a skill is **mastered**, and with Arcane Dust and a Mana Crystal it **evolves**.
  In the lore, a mastered skill has been "told" so often it becomes a small tale of its own.
- Arcane Dust is ground spark-light; Mana Crystals are sparks frozen solid; a **Monster Heart** is the core of a strong
  creature's light. Hearts are the price of every ascension, for Wakers and for adventurers alike.
- **Limits** are a path's ultimate move, named for its legend (Judgment Blade, Thousand Shadows, Eternal Night). A Limit
  evolves as the Waker climbs the ranks.

---

## 6. Seal Cards

### 6.1 What a seal is
- A **Seal Card** holds a creature's story: its true name, its shape and its light, pressed into a card like a flower
  in a book.
- A sealed creature is **not imprisoned**. It rests inside its tale, safe from fading, and comes out to fight beside the
  Waker who holds it. This was the whole point of the Accord of Cards (section 3): to end the age of chains.
- A card keeps everything about its creature: its level, its moves (fixed at sealing), its weak spots and its hidden
  passives. Rare, Ultra and Shiny creatures keep their colours.
- Cards grow. A card **levels** as it shares battles with its holder, and can **evolve** as its tale is retold. Some
  sealed creatures can become pets that fight for the Waker, and strong ones can be ridden as mounts (Lv 30 after one
  evolution).

### 6.2 How sealing works
- A creature must be weakened first, so its light is low enough to settle into the card.
- **Seal Card**: the common card, for most creatures. **Great Seal Card**: a stronger frame for great tales.
- The Eldest resist sealing; their cards are the rarest in the world.
- The **Monster Dex** is the Waker's record of every creature met or sealed. Elders' tales (lore.js) appear in it as each
  creature is first seen.

### 6.3 Who makes them
- **Seal Masters** of the Accord made the first cards. Their craft passed to Blacksmiths, who forge the iron frames.
- A Blacksmith forges one **Smith's Seal** a day; it opens one potential in a piece of gear. A **Legendary Blacksmith**
  also forges **Appraisal Seals**, which read the hidden potentials of Mythical gear.
- **Seal card designs** are the art of the frame. Different workshops print different designs; the creature inside is
  the same.

### 6.4 Seal Cards and the TCG
The trading card game is the Accord of Cards in its modern form.
- **Duels** replace battles between Wakers: creatures fight in tales, nobody's spirit is harmed, and the loser offers
  the winner a card from their deck (the "pick 1 of 3" reward).
- **Support cards** are not creatures. They are **Echo Cards**: pressed echoes of famous objects, places, spells and
  deeds from the same tales (Ruyi Jingu Bang, Diwata's Blessing, Fury of Bakunawa, Fires of Ragnarok, Maui's Fishhook,
  the Lamp of the Djinn). There are 100, ten from each of the ten lore regions (6.5). They drop from creatures because
  creatures carry pieces of the tales they came from.
- The **Card Parlour** is where Echo Cards are traded and packs are opened.
- **Roaming duelists** wander the map with fixed decks. **Duelist Leaders** hold the great cities, each with a playmat in
  their region's colours and a city crest for those who beat them. A future campaign: the **Ten Crests**.
- TCG levels and nodes are a Waker's skill at telling tales in a duel, separate from battle strength.

### 6.5 The ten lore regions
The TCG and support cards divide the world into ten regions, each with its own tales. Use the same ten for region arcs.
1. **Southeast Asia**: Bakunawa, Tikbalang, Aswang, Manananggal, Kapre, Sirena, Diwata, Sarimanok, Minokawa, Pontianak,
   Krasue, Thuong Luong, Kim Quy, Orang Bunian.
2. **East Asia**: Nian, Kitsune, Oni, Tengu, Yuki-onna, Jiangshi, Gumiho, Dokkaebi, Haetae, Qilin, Pixiu, Jade Rabbit,
   Bulgasari, Gashadokuro, Umibozu, Baku, Samjok-o.
3. **South Asia**: Garuda, Rakshasa, Naga, Vetala, Yali, Gurulu, Kinnari, Yeti, Druk.
4. **Middle East and Central Asia**: Ifrit, Sand Djinn, Lamassu, Simurgh, Huma Bird, Shahmaran, Tulpar, Olgoi-Khorkhoi,
   Peri.
5. **Africa**: Anansi, Ijapa the Tortoise, Chipfalamfula, Sphinx, Bennu, Ammit, Mummy, Grootslang, Impundulu,
   Inkanyamba, Mokele-mbembe, Emela-ntouka, Sasabonsam, Adze, Tokoloshe, Aziza, Abatwa, Kongamato.
6. **Northern and Eastern Europe**: Kraken, Troll, Draugr, Fenrir Whelp, Koschei the Deathless, Baba Yaga, Firebird, Ded
   Moroz, Leshy, Vila, Strigoi, Yule Cat, Nykur, Tomte, Turul.
7. **Western Europe**: Nessie, Kelpie, Banshee, Black Shuck, Wyvern, Erlking, Krampus, Mélusine, Tarasque, Loup-garou,
   Leprechaun, Brownie, Pixie, Gargoyle, Basilisk, Golem of Prague.
8. **Mediterranean**: Hydra, Chimera, Minotaur, Cyclops, Harpy, Lamia, Pegasus, La Befana, Monaciello, Cuelebre, Sphinx's
   Greek telling.
9. **The Americas**: Wendigo, Chupacabra, La Llorona, Jersey Devil, Mothman, Curupira, Boitata, Mapinguari, Amaru,
   Ahuizotl, Alebrije, Alux, Ogopogo, Caddy, Paul Bunyan, Papa Bois, Pincoya, Ucumar, Hojarasquín.
10. **Oceania and the Pacific**: Taniwha, Bunyip, Hōkioi, Menehune, Ropen, Min Min Light, and the tale of Ui-te-Rangiora,
    which points the way south.

---

## 7. Dungeons, towers and hidden places

### 7.1 What a dungeon is
- The Wellspring sends its light north not only through the sea but under the ground, along **light veins**. Where a vein
  breaks the surface, the land **dreams**, and the dream becomes a dungeon.
- A dungeon is a **dream of the place around it**, built from the land's own shapes:
  - **Caves**: the land dreaming of its bones (drips, roots, moss).
  - **Crypts**: the land dreaming of its dead (bones, candles, drifting wisps).
  - **Ruins**: the land dreaming of the kingdoms it once carried (sun-warmed stone, old roads).
  - **Sea grottoes**: the shore dreaming of the deep (bubbles, coral, drowned halls).
- **Every descent is a new dream.** A dungeon redraws itself each time a Waker enters, which is why no two runs are the
  same (in the game: a new random seed each run). Friends who descend together share one dream (co-op uses the host's
  seed).
- The deeper the floor, the closer to the vein, and the stronger the creatures.
- Hidden rooms open only when the dream is "worthy": at the right hour, under the right moon, or for a spirit alone.
  This is where the seven relics sleep (section 14).

### 7.2 The Endless Tower
- A spire of stacked dreams that never ends. Each floor is a dream inside the one below. Weekly weak spots shift as the
  dreams rearrange.
- Adventurers measure themselves by the floor they reach (Jax: floor 15; Kit: floor 30).

### 7.3 Lairs, bosses and Road Wardens
- **Lairs** are places where a strong creature has made its home on the map.
- **Bosses** are great tales that have grown too strong for one land; they move, and the world feels it.
- **Road Wardens** are old guardians of the great roads, bound by the first Wayfarers to protect travellers. They are
  shielded while their guards stand. Beating a Warden proves a Waker can be trusted with the road (Bjorn's mission).

### 7.4 Shrines
- **Shrines** are where Age of Myth pacts still hold. A pact between people and the land's creatures was sealed with an
  offering, and every prayer renews it.
- Praying at a shrine strengthens a Waker's anchor (trials ask for shrines) and grants the shrine's blessing.
- In story terms, every shrine is a place someone once made peace with a creature. Each one can carry its own short tale.

### 7.5 Treasure chests
- Lumen caches left by Wakers and traders of every age, fixed on the world grid. When a chest is opened, the light veins
  slowly refill it (in the game: a week). The Chest Finder reads the veins within 30 km.

### 7.6 Terra Incognita
- Beyond the Rime Line, the eldest and strongest creatures rest near the Wellspring. All of them are Lv 60 or higher,
  rare variants are common, and the spoils are rich (three times the Lumens, two and a half times the XP).
- They are not an army. They are the creatures who remember the First Turning, and they are wary of anyone who comes.
- The realm is the end of the main story (section 11).

---

## 8. The creatures

### 8.1 How to write a creature
- Start from the real tale (lore.js keeps one short tale per monster, with its folklore source). Keep the real details:
  how it is stopped, what it fears, what it wants. Turn them into battle tricks and quest steps.
- Respect the source. Many of these beings belong to living cultures (Taniwha, Wendigo, Diwata, Naga, Amaru). They are
  written as the tales tell them, never mocked, and their peoples' own words are kept.
- Every creature is a spark that took a shape. It can be cruel, kind or both, but it always follows its tale. Breaking
  the tale's rule (turning your shirt inside out, throwing beans at an Oni, giving the Umibozu a barrel with no bottom) is
  a fair way to win.

### 8.2 The Eldest (tier 5)
The first creatures to take shape, from the first stories. Each is a campaign centrepiece.
- **Bakunawa** (Philippines): the sea dragon who rises to swallow the moon. Pots and pans drive it back.
- **Nian** (China): the New Year beast that fears noise, fire and red.
- **Kraken** (Norway): so large it was mistaken for an island.
- **Garuda** (Thailand, India): king of birds and sworn enemy of serpents.
- **Bulgasari** (Korea): eats iron and grows with every bite; only fire can harm it.
- **Koschei the Deathless** (Russia): his death hidden in a needle, in an egg, in a duck, in a hare, in an iron chest.
- **Anansi the Trickster** (Ghana): won all the world's stories from the sky god Nyame. *In this world that makes him
  the creature closest to the Wellspring's secret: he owns the stories that shape every other creature.*
- **Leviathan**, **Gashadokuro**, **Nuckelavee**, **Siren Queen**, **Sphinx**, **Ijapa**, **Chipfalamfula**, **Simurgh**
  (who has seen the world end and begin three times), **Shahmaran** (keeper of every secret of healing), **Druk**,
  **Kim Quy**, **Jade Rabbit**, **Pegasus**, **Turul**, **Firebird**, **Mélusine**, **The Sandman**, **Papa Bois**,
  **Paul Bunyan**, **Tooth Fairy**, and the great festival spirits.
- **Fenrir, Jormungandr** appear in the realm's tier list as the eldest of the north; only the Fenrir Whelp walks the map
  so far. Open thread: the full Fenrir.

### 8.3 Great tales (tier 4) and land tales (tier 3)
- Great tales are the legends every land has heard of: Hydra, Chimera, Baba Yaga, Krampus, Naga, Rakshasa, Taniwha,
  Inkanyamba, Amaru, Ogopogo, Nessie, Unicorn, Yeti, Basilisk, Qilin, Bennu, Ammit, Lamassu, Zaratan, Golem of Prague.
- Land tales are the creatures each people knows best: the Philippines' Tikbalang, Aswang, Manananggal and Kapre; Japan's
  Kitsune, Oni, Tengu and Yuki-onna; Korea's Gumiho and Dokkaebi; Ireland's Banshee; Norway's Troll and Draugr; Greece's
  Minotaur and Cyclops; Mexico's La Llorona and Chupacabra; Brazil's Curupira and Boitata.
- Some land tales are born of books, not of firesides: the Big Bad Wolf, the Candy Witch, the Beanstalk Giant, the Snow
  Queen's Guard. *Lore rule: a story written down and read by millions is a tale like any other.*

### 8.4 Creature kinds by where they live
The game's areas map to the lore like this:
- **wild**: creatures of open land, forest and mountain.
- **town**: creatures that live among people (house spirits, guardians, city-born Untold).
- **spirit**: the dead, the lost and the dreaming; mostly night walkers.
- **water** and **sea**: the Ring Current's children, nearest kin to the Wellspring.
- **dry**: the Untold of deserts and volcanoes, and the djinn.
- **boss**: tales grown too large for one land.

---

## 9. People of the world

### 9.1 Townsfolk
The game's townsfolk are ordinary people who half-see through the Veil: villagers, farmers, town guards, merchants,
priests, scholars, blacksmiths, bards, children, elders, nobles, rangers, sisters, innkeepers, card duelists, miners,
sailors, monks, hedge witches, knights, couriers, cooks, gardeners, fishers, wandering mages, travellers, dancers,
hunters, healers, card sharps and pilgrims.
- They are the keepers of the tales. When a townsperson says "people say", they are passing on the memory of the
  Age of Myth.
- **Tavern talk** (rumours) is how the hidden side sends news: rough clues, a few new each week.
- **Shops** post **bounties** for creatures troubling real named places. The **Market Board** is where Wakers trade
  with each other.
- **Card duelists** and **card sharps** are townsfolk who play the Accord's game, and are the first rivals a Waker meets.

### 9.2 The Adventurers' Guild
- Keeps the records of every path, binds hybrid lines through Waystones, posts quests on the guild board.
- Adventurers join a Waker after a real-life mission. In the lore the mission proves the Waker's anchor is strong
  enough to carry a companion's spirit too.
- Friendship with an adventurer (levels 3, 6 and 9) opens their story, three chapters each. Ascending an adventurer
  (after 30 battles together and a Monster Heart) gives them a class and a legendary title.

### 9.3 Factions and threads already in the stories
- **The Thieves' Guild** that wants Mira back; it does not let members leave twice.
- **The Rival Firm** buying up every shop in Mr. Sterling's town; beaten by his co-op.
- **Queen Morwen's kingdom**, now ruled by her sister.
- **Princess Aveline's court**, which wanted her married and got an expedition instead.
- **Lord Cedric's family estate**, drowning in debt.
- **The silver-armoured lancer**, Kaya's yearly rival.
- **Count Vladislav's castle** and its portraits of friends long gone.
- **Tala's village by the silent sea**, whose stolen pearl was taken by a monster.
- **Fenna's withered grove**, cursed until a shrine's water broke the curse.

---

## 10. The adventurers

Each adventurer has a class, a personality, a mission that brings them in, a three-chapter friendship story, and four
battle abilities (passive, Special, Ultimate, Duo). Their stories are small on purpose; each one can grow into a quest
line. The hook column is a suggestion for future updates.

### 10.1 The first six (v0.1x)
| Adventurer | Path | Nature | Their story | Hook for later |
|---|---|---|---|---|
| **Brom the Knight** | Warrior | Brave | Guards every road where his captain fell guarding travellers | Find the captain's name; the travellers he saved |
| **Lira the Archer** | Thief (bow) | Cheerful | Red thread on every arrow; saved her brother with herbs from the south | Her brother becomes a Waker |
| **Sela the Sage** | Mage | Wise | Hunted the missing atlas page; found "a road home, for those who are lost" | That road leads south, to the Wellspring |
| **Brother Tomas** | Cleric | Gentle | Bakes bread; mended the cracked bell of his empty chapel | The bell is an old Waking Bell |
| **Kaya the Lancer** | Warrior (spear) | Hothead | Trains to beat the silver lancer; ended in a draw | The rival is a Dragoon of an old order |
| **Mira the Rogue** | Thief | Mischievous | Escaped the thieves' guild with the party's help | The guild returns with a bigger job |

### 10.2 The townsfolk who joined (v0.13)
| Adventurer | Path | Nature | Their story | Hook for later |
|---|---|---|---|---|
| **Garran the Guard** | Warrior | Stoic | Guarded one gate for twenty years; finally stepped through it | The town he left behind, and who guards it now |
| **Elder Oswin** | Mage | Wise | Casts slowly; his rushed student became a teacher | The student, now a rival school's head |
| **Granny Ilse** | Cleric | Gentle | Sews a quilt patch for everyone she has nursed; one for you, with an alarm bell | The quilt as a map of every life she saved |
| **Pip the Farmhand** | Thief (spear) | Cheerful | Saved the farm after the blight | What caused the blight (an Untold of rot?) |
| **Hob the Tinker** | Warrior (axe) | Grumpy | Made a clockwork bird that finally sang | His daughter, a Clockmaker |
| **Princess Aveline** | Cleric | Brave | Turned the marriage ball into an expedition | The expedition itself, as a campaign |
| **Queen Morwen** | Mage | Stoic | Gave her throne to her sister to wander | A threat to the sister's kingdom |
| **Lord Cedric** | Thief | Cocky | Sold his last fine coat to pay the family debts | Who holds the debts, and why |

### 10.3 The heroes of the newer paths (v0.19, full characters since v0.72)
| Adventurer | Path | Nature | Their story | Hook for later |
|---|---|---|---|---|
| **Hana the Huntress** | Archer | Shy | Her lost hawk came back, older and wiser | Where the hawk went: south, on the aurora |
| **Count Vladislav** | Vampire | Cocky | Paints a new portrait for the hall: the party | The friends in the old portraits, and the Long Forgetting he lived through |
| **Ruka the Beastkeeper** | Tamer | Mischievous | Names every creature Steve; freed a caged beast | The travelling show that cages creatures |
| **Goldie the Peddler** | Merchant | Mischievous | Gave away her first coin to a girl starting a stall | The stranger who gave Goldie that coin |
| **Fenna the Herbalist** | Apothecary | Gentle | Broke the curse on her grove with shrine water | Who cursed the grove |
| **Jax Ironsight** | Gunner | Grumpy | Missed one shot years ago; never misses now | The partner he lost |
| **Mr. Sterling** | Businessman | Cocky | Beat the Rival Firm with a co-op | The Firm's owner is a Dokkaebi or a Jin Chan in disguise |
| **Bjorn Anvilhand** | Blacksmith | Grumpy | Finished his father's sword with dungeon ore | The sword's true name; the father's forge |
| **Tala of the Waves** | Mage | Wise | Returned the stolen pearl; the sea sings again | The silent sea was the Ring Current faltering |
| **Dayang the Moonblade** | Warrior | Brave | Her family kris, reforged under the full moon | The fight that broke it; the Bakunawa and the moon |
| **Lumi the Lantern-bearer** | Cleric | Shy | Afraid of the dark, so she carries a lantern that never goes out | The lantern holds a spark from the Wellspring |
| **Kit the Sky Pirate** | Gunner | Hothead | Rebuilt the crashed ship and flew again | Flying over the Rime Line |

### 10.4 Lady Rosalind
| **Lady Rosalind** | Cleric | Cheerful | Brought her mother's garden back to bloom; tea parties in dungeons | The garden's oldest rose, planted in the Age of Myth |

### 10.5 Ascended titles
Brom the Paladin, Lira Windrunner, Sela the Archsage, Saint Tomas, Kaya the Dragoon, Mira Nightshade, Garran the
Bulwark, Oswin the Timeless, Ilse the Alchemist, Pip the Harvest Lord, Hob the Engineer, Queen Aveline, Morwen the Frost
Empress, Cedric the Blademaster, Rosalind the Songbird, Hana the Hawk Queen, Vladislav, Lord of Night, Ruka the Beast
Sovereign, Goldie the Gold Baroness, Fenna the Grand Apothecary, Jax Deadeye, Sterling the Tycoon, Bjorn the Forgelord,
Tala the Tidecaller, Dayang of the Silver Moon, Lumi the Lightbringer, Captain Kit.

---

## 11. The main campaign (proposal)

A story in five acts, built from what the game already has. Each act unlocks with level and rank, so the story follows
the Waker's path.

### Act I: The First Waking (Lv 1–10, Amateur)
- The Waker falls asleep on a trip and wakes as a spirit on the hidden side. A Wisp leads them home just before the
  Waking Bell rings.
- An innkeeper explains Wakers, Lumens and seal cards. The first seal, the first duel with a card sharp.
- Goal: become a full member of the path (the rank-0 trial). Ends with the first adventurer joining.

### Act II: The Thaw (Lv 10–30, Class)
- Creatures appear in numbers not seen since the war. Tavern talk speaks of a brighter aurora.
- Region quests: help each land with its own tales (a Tikbalang leading buses in circles, a Kappa at a reservoir, an Oni
  festival gone wrong). Shrines need their pacts renewed.
- The Waker learns sparks become what stories say, from a Bard or from Sela's margins.
- Goal: the ascension quest. Ends with the first Eldest stirring: the Bakunawa rises during an eclipse.

### Act III: The Ten Crests (Lv 30–60, Advanced)
- The Duelist Leaders of the ten regions each hold a crest and a piece of the Accord's history, and each fought in the Rime
  War. Their stories, and Corrin Ashvale's Song of the Undying, tell the war from ten sides.
- Grey creatures start to appear again: rare, but real. The Southern Gate is cracking.
- Adventurers' story hooks pay off here (the thieves' guild, the Rival Firm, the silent sea, the Five Roads).
- Goal: the Legendary trial. Ends with Sela's hidden road appearing on the map, pointing south.

### Act IV: The Rime Line (Lv 60+, Legendary)
- The Waker crosses into Terra Incognita by spirit and finds the place where the Undying sealed the Gate. The Eldest who
  fought there test the Waker, one by one.
- Anansi offers a bargain: the story of what the Hollow is, in exchange for a story the Waker tells.
- The truth (section 14): the Hollow is the Long Forgetting given a shape, and it is waking because the Gate was sealed by
  people who are gone. A seal made by the Undying holds only as long as someone remembers them.

### Act V: The Tale of the Waker (endgame and Godtouched)
- The answer is not to kill the Hollow but to **tell it a tale**. The Waker's own journey, every real step and every stop,
  is the newest legend in the world. Given a name and a story, the Hollow stops being hollow.
- The patron god of the Waker's path appears (Godtouched rank). The Simurgh calls it the fourth ending: the first one
  that is a beginning.
- Open ending for seasons: each season can add new Untold creatures named and shaped by the community's stories.

---

## 12. Quest and update hooks

Ready-made ideas, each tied to something already in the game.
- **Eclipse night**: the Bakunawa or Minokawa tries to swallow the moon; players make noise (shake the phone, play a
  sound) to drive it off. Uses the real moon phase (Stargazer).
- **Nian at New Year**: fire, noise and red items in battle; a Lunar New Year event.
- **Tabi tabi po**: a Duwende quest where asking permission before passing (a choice) avoids a fight.
- **Inside-out shirt**: a Tikbalang quest where a gear choice breaks its spell.
- **Koschei's needle**: a five-step chain (oak, iron chest, hare, duck, egg) across five dungeons.
- **Anansi's stories**: collect tales from every region to bargain with the trickster.
- **The Accord's first cards**: a TCG campaign that unlocks old card designs.
- **The Untold**: let the community vote on a name and tale for one Untold creature each season.
- **Road Wardens of the great roads**: a chain along a real long trip (km-based).
- **Lumi's lantern**: a light that reveals hidden rooms in dark dungeons.
- **Kit's ship**: a mount that flies over water and, one day, over the Rime Line.
- **Ui-te-Rangiora's voyage**: a seasonal sea event retracing the navigator's journey south.
- **Festival spirits**: each holiday adds its spirit and a short story about why its tale is told.
- **The first walker**: each hybrid's first walker as a mentor NPC who sets the hybrid trial.

---

## 13. Writing rules

- Player text uses the crisp classic RPG style: short sentences, plain words, no modern slang unless a character speaks
  that way (Kit, Sterling).
- Real folklore first: keep each tale's real details and origin (as lore.js does); invent only where the tale is silent.
- Respect living cultures and faiths: no mockery, no villain gods, peoples' own names for their beings.
- Creatures follow their tales. A creature's weakness or rule is part of the fun, not a cheat.
- Untold creatures (no folk tale) are original and may be shaped freely.
- The Wellspring is neutral. Nobody in the story "owns" it, and it is never destroyed.
- The real world comes first: lore never asks a player to go anywhere unsafe, at night, alone or off the path to finish a
  quest. Spirit journeys exist so the far and dangerous places can be visited without travelling there.
- Names already in the game are canon. Check the catalog before reusing a name for something new.

---

## 14. Secrets (keep out of the UI and the release notes)

These are the hidden parts of the lore. They can be hinted at through tavern talk and riddles, as the game does now,
but never spelled out to players.

### 14.1 The seven relics
In the Age of Myth the patron gods left seven weapons in the world, one in each continent, sealed in hidden rooms of
dungeons. Each opens only when the dream is worthy at the right moment. Tavern rumours already hint at them.
- The heavenly blade in the east, among old temple ruins, after dark.
- The storm hammer under a crypt of the old northern kingdoms, at the full moon.
- The sun staff in a cave under the great southern desert lands, at noon.
- The thunderbird bow in a cave of the northern new world, on rest days.
- The golden sun blade in ruins above the clouds of the southern new world, at dawn.
- The trident of the endless deep in a southern sea grotto, for those who walked far that day.
- **The aurora fists** at the bottom of the world, in a cave of ice that only a spirit can reach. This is the relic
  closest to the Wellspring, and the key to Act IV.

### 14.2 Godtouched
The fifth rank. Its quest is given only as riddles. Lore: a Waker who carries a weapon no forge can make, has walked a
million steps and has felled three of the oldest legends is seen by their patron, who walks with them from then on and
lends them a god's form once per battle.

### 14.3 The truth of the Hollow (Act IV reveal)
The Wellspring is the world's imagination: neutral, endless, answering whatever people tell. The Hollow is what the Long
Forgetting left behind: every untold tale, given a shape. The Undying could seal it because they were tireless and many;
but a seal holds only as long as someone remembers who made it, and the Undying are gone. The Gate is cracking again.
The Hollow can be ended only one way: by giving it a tale of its own. The Waker's journey is that tale.

### 14.4 The Undying, out of the story
The Undying are the beta testers. Keep that wink in lines like "they spoke of patches"; never say it outright in the game.

---

## Appendix A. The timeline, event by event
Generated from the history data (the same source as the timeline page). Each event: when, the tale, who tells it, what they say, and the quest seed. Events marked **secret** are never told by NPCs.

### The Long Winter
*Before the count. The Wellspring sleeps under the Ice Age ice.*

**The Sleeping Spring** · Before YT 1
Under ice a mile thick, the Wellspring lies still. Its light leaks out only as aurora over the south. Ice Age hunters paint beasts on cave walls, and the few sparks that reach land take those shapes: the first wolves, boars and tortoises of the hidden side.
- Real-world root: Ice Age cave art, over 17,000 years old.
- In the game: Wolf, Wild Boar, Mossback Tortoise
- Told by: Elder, Scholar, Miner
- They say: "The oldest wolf you'll ever meet was painted on a cave wall before the ice melted. It remembers the hand that drew it."
- Quest seed: A cave dungeon whose walls carry old paintings. On the last floor, the first wolf spark sleeps; seal it or let it rest.

### The First Turning
*The ice retreats, the Wellspring turns, and people tell the first tales.*

**The First Turning** · YT 1 (about 10,000 BCE)
The ice retreats and the Wellspring turns for the first time. Its light floods the Ring Current, and for a year the southern seas glow at night. Sparks ride north to every shore. This is the first year of the count.
- Real-world root: The end of the last Ice Age, about 11,700 years ago.
- In the game: Wisp, Lantern Wisp
- Told by: Sailor, Fisher, Elder
- They say: "My grandmother's grandmother said the sea glowed for a whole year once, the year the world began counting."
- Quest seed: A night fishing trip at sea: catch glowing sparks before they reach shore and take a shape.

**The First Shrine** · About YT 500
Hunters raise great carved pillars on a hill in Anatolia. The foxes, boars and vultures carved on them are the creatures who agreed to the first pact: we will not hunt you in your sacred places, and you will not hunt us in ours. Every shrine since is a copy of that promise.
- Real-world root: Göbekli Tepe, Turkey, about 9500 BCE: the oldest known monumental site.
- In the game: Shrines, Pilgrim path
- Told by: Priest, Pilgrim, Scholar
- They say: "Every prayer at a shrine is a signature on the oldest promise in the world. Don't forget to sign."
- Quest seed: Pray at three shrines in one week to read the words of the first pact. Opens the Pilgrim path's oldest tale.

**Anansi Buys the Stories** · About YT 950
Anansi the spider pays the sky god Nyame's price (a python, a leopard, hornets and a fairy) and wins every story in the world. He scatters them from fire to fire. From then on a spark can take its shape anywhere people talk.
- Real-world root: Akan stories of Ghana.
- In the game: Anansi the Trickster
- Told by: Bard, Child, Card sharp
- They say: "Stories used to belong to the sky. A spider stole them, and now they belong to whoever tells them best."
- Quest seed: A riddle chain: bring Anansi one tale from each lore region and he trades you one of his own.

### The Age of First Tales
*The Eldest take shape. The world ends for the first time.*

**The Eldest Take Shape** · YT 1,000 to 3,000
The first great tales make the first great creatures: the Bakunawa in the eastern seas, the Kraken and the Leviathan in the north, Garuda over the mountains, the Simurgh on her tree. The Simurgh begins to watch, and she has watched ever since.
- In the game: Bakunawa, Kraken, Leviathan, Garuda, Simurgh
- Told by: Elder, Sailor, Priest
- They say: "The Simurgh has seen the world end three times. She says the fourth is not written yet."
- Quest seed: Find the Simurgh's feather. Burned in need, it calls her to one battle as an ally.

**The Drowning (the First Ending)** · About YT 3,800
The melting ice raises the seas. A wide green land between Britain and the mainland sinks under the waves in a few lifetimes. Flood tales told in many lands remember days like these. The people of the drowned land who chose the sea became the Siren Queen's court. This is the first ending the Simurgh saw.
- Real-world root: Doggerland, flooded about 6200 BCE.
- In the game: Siren Queen, Sirena, Kelpie
- Told by: Sailor, Fisher, Scholar
- They say: "There's a whole country under the North Sea. On calm nights the fishermen hear its bells."
- Quest seed: A sea dungeon, the Drowned Halls. The Siren Queen holds its throne room; her song turns boats onto the rocks.

**Maui's Fishhook** · Long ago (undated)
In the Pacific, the demigod Maui hauls islands up from the sea with his fishhook. The hook is one of the oldest Echo Cards in the world, and it still pulls the fallen back from the deep.
- Real-world root: Polynesian tradition.
- In the game: Maui's Fishhook (support card)
- Told by: Sailor, Fisher, Child
- They say: "Maui fished up whole islands. The hook's still out there; it just catches other things now."
- Quest seed: Find a piece of the hook's tale in a sea grotto. Reward: the Maui's Fishhook support card.

### The Age of Pacts
*People and creatures make peace at shrines. The old paths are founded.*

**The Ten Suns (the Second Ending)** · About YT 5,000
Ten sun-crows rise together and scorch the earth. A great archer shoots nine of them down; the last becomes the Samjok-o, the three-legged crow of the one Sun. The Archer path is founded that day. This is the second ending the Simurgh saw.
- Real-world root: Chinese myth of Hou Yi and the ten suns; the three-legged crow of East Asia.
- In the game: Samjok-o, Sun Bird, Archer path
- Told by: Hunter, Ranger, Elder
- They say: "Nine suns fell to one archer. Every bow since is a little piece of that shot."
- Quest seed: A Sun Bird or Samjok-o hunt at noon: weaken it without shooting it down, then seal it.

**The Twelve Old Paths** · YT 4,500 to 6,500
The first teachers found the twelve old paths: Warrior, Mage, Thief, Cleric, Archer, Vampire, Tamer, Merchant, Apothecary, Gunner, Businessman and Blacksmith. Each patron god chooses to watch one path. (The Gunner and Businessman paths were named later, but their teachers say the roots go back this far.)
- In the game: The 21 paths, patron gods
- Told by: Knight, Wandering mage, Monk
- They say: "Every path starts with someone who didn't know what they were doing and did it anyway."
- Quest seed: Meet a path's founder as a spirit at its shrine. They set the rank-0 trial in their own words.

**The First Forge** · About YT 6,500
A smith hammers the first bronze frame strong enough to hold a spark for a moment. It is not yet a seal: the spark escapes at dawn. Hephaestus is said to have laughed and kept watch over smiths from then on.
- Real-world root: The Bronze Age begins in the 4th millennium BCE.
- In the game: Blacksmith path, Smith's Seal
- Told by: Blacksmith, Miner
- They say: "The first frame couldn't hold a spark overnight. Ours hold a dragon. That's ten thousand years of practice."
- Quest seed: Bring Arcane Dust and ore to a smith to forge a replica of the first frame: a one-day lure for sparks.

### The Age of Heroes
*Great watchers guard the first cities; heroes win their names.*

**The Great Watchers** · About YT 7,500
The first cities raise winged guardians at their gates. The Sphinx, the Lamassu and their kin are creatures who chose to protect people, in return for a place in their stories forever.
- Real-world root: The Great Sphinx of Giza, about 2500 BCE; Assyrian lamassu, 9th century BCE.
- In the game: Sphinx, Lamassu, Bennu
- Told by: Town guard, Priest, Scholar
- They say: "The stone lion at the gate isn't decoration. It signed up, same as me."
- Quest seed: A riddle at a town gate: answer the Sphinx correctly to pass, or fight a guardian that is only testing you.

**The Labyrinth** · About YT 8,700
King Minos keeps the Minotaur in a maze beneath Crete. Theseus finds his way out with a thread. Ever since, dungeons have tried to be labyrinths, and the best of them are.
- Real-world root: Greek myth.
- In the game: Minotaur
- Told by: Scholar, Traveller
- They say: "Always carry thread in a dungeon. Or a map. Or a Cartographer."
- Quest seed: A ruins dungeon with no map: follow a thread item back out after defeating the Minotaur.

**The Labours of the Heroes** · About YT 8,800
Heracles burns the stumps of the Hydra's heads; Bellerophon rides Pegasus against the Chimera; heroes everywhere win their names against great beasts. The Warrior and Paladin traditions of facing what others flee start here.
- Real-world root: Greek myth.
- In the game: Hydra, Chimera, Pegasus, Wyvern
- Told by: Knight, Bard, Child
- They say: "A hero's name is just a monster's name with a story attached."
- Quest seed: A chain of three boss hunts (Hydra, Chimera, a Wyvern) for a hero's title.

**Koschei Hides His Death** · About YT 9,100
A sorcerer of the north learns to hide his death outside his body: a needle, in an egg, in a duck, in a hare, in an iron chest under an oak. Koschei the Deathless shows every ambitious lord what binding can do.
- Real-world root: Russian folk tales.
- In the game: Koschei the Deathless, Baba Yaga
- Told by: Hedge witch, Elder
- They say: "If a sorcerer seems unkillable, he's hidden his death somewhere. Find the oak first."
- Quest seed: Koschei's needle: five dungeons in a row, each holding one layer (oak, chest, hare, duck, egg).

### The Pact Wars
*Lords bind creatures in chains and send them to war.*

**The Binding Lords** · From YT 9,500
Lords learn to bind creatures by force, with chains of iron and blood, and send them against rival kingdoms. Necromancers raise the dead to fill the ranks. The first Bone Knights swear oaths they still keep.
- In the game: Bone Knight, Necromancer, Skeleton
- Told by: Knight, Town guard, Elder
- They say: "Those skeletons in armour aren't evil. They swore to hold a bridge in the Pact Wars, and nobody told them it ended."
- Quest seed: Tell a Bone Knight its war is over (bring proof from a crypt) and it lays down its sword, or joins you.

**The Lich King** · About YT 10,100
The greatest of the binding lords hides his soul in a phylactery, as Koschei did, and rules the dead for two centuries. The Ogre King and the Wraith Lord march under his banner.
- In the game: Lich King, Ogre King, Wraith Lord
- Told by: Priest, Knight, Scholar
- They say: "They burned the Lich King's castle three times. He came back three times. Nobody found the jar."
- Quest seed: Find and break the Lich King's phylactery before facing him (boss with a hidden weak spot).

**The Burning of the Valleys** · About YT 10,400
The worst year of the Pact Wars. Bound dragons are set on whole valleys. The Ember Dragon's hoard of coins is the melted treasure of the towns it burned.
- In the game: Ember Dragon, Obsidian Drake, Ash Wraith
- Told by: Innkeeper, Farmer, Elder
- They say: "This valley was ash once. That's why the soil grows such good beans."
- Quest seed: A ruins dungeon in a burned valley; free a bound creature still wearing its war chain.

**The Accord of Cards** · YT 10,600 (about 600 CE)
Seal Masters from every land meet where the silk roads cross. They press a creature's tale into paper, and the Seal Card is born: a creature held in story, not in chains. The lords sign the Accord: from now on, contests are won with cards, not armies. The Pact Wars end.
- Real-world root: Paper spread west along the Silk Road from the 7th to 8th centuries CE.
- In the game: Seal Cards, the TCG, Merchant path
- Told by: Card duelist, Merchant, Card sharp
- They say: "Before the Accord, a duel ended with a burned city. Now it ends with a handshake and a card."
- Quest seed: The Accord campaign: win a duel in each lore region to see a page of the original Accord.

### The Age of Voyages
*The Accord of Cards holds. Sailors and mapmakers reach the edges of the world.*

**Ui-te-Rangiora Sails South** · About YT 10,650
The Polynesian navigator sails south past the edge of the known world and finds a sea of frozen foam. He is the first person to see the Wellspring's light from the sea, and he brings home the tale of it.
- Real-world root: Rarotongan tradition, about the 7th century CE.
- In the game: Terra Incognita
- Told by: Sailor, Fisher, Traveller
- They say: "He sailed until the sea turned to foam and the foam turned to ice. Then he came home and told us."
- Quest seed: A seasonal sea voyage event that retraces his route south, ending at the Rime Line.

**The Turul Leads the Way** · YT 10,895
The great falcon leads the Magyars to their new homeland. Travellers say the Turul still guides anyone who walks far enough with an honest heart: the first sign of the Wayfarer path.
- Real-world root: Hungarian origin legend, 9th century CE.
- In the game: Turul, Wayfarer path
- Told by: Traveller, Courier, Pilgrim
- They say: "If a falcon follows you for a whole day's walk, follow it back."
- Quest seed: Walk 10 km in a day with a falcon companion; it leads you to a hidden chest.

**Longships and Barrows** · About YT 11,000
Norse sailors cross the northern seas and meet the Kraken. Their dead are buried with treasure, and some of them refuse to leave it: the Draugr and the Barrow Wights.
- Real-world root: Norse sagas, about 1000 CE.
- In the game: Kraken, Draugr, Barrow Wight
- Told by: Sailor, Miner, Knight
- They say: "Never take the gold from a barrow. The owner still counts it every night."
- Quest seed: A crypt of the north where a Draugr guards a longship's treasure.

**The First Powder** · About YT 11,300
Black powder reaches the roads, and the first Gunners swear to keep travellers safe with it. Perun, god of thunder, takes them as his own.
- In the game: Gunner path, Bandit King
- Told by: Hunter, Town guard
- They say: "A gun's just thunder in a tube. Perun doesn't mind, as long as you aim at the right things."
- Quest seed: A road bounty: clear a bandit camp with only guns and bows.

**Terra Australis Incognita** · About YT 11,500
Mapmakers draw a great unknown land at the bottom of every world map without ever seeing it. The first Cartographers feel its pull: something down there wants to be found.
- Real-world root: 16th-century world maps.
- In the game: Cartographer path, Sela
- Told by: Scholar, Sailor, Courier
- They say: "They drew it on every map for two hundred years before anyone saw it. Maps know things."
- Quest seed: Sela's missing atlas page (her friendship story) is one of these maps.

**Black Shuck at the Church** · YT 11,577
During a storm, a huge black dog bursts into a church in East Anglia. Townsfolk write it down. It is one of the last great sightings before the Forgetting.
- Real-world root: The Bungay church legend of 1577.
- In the game: Black Shuck
- Told by: Villager, Priest
- They say: "If you see a black dog with red eyes on the road at night, don't follow it home."
- Quest seed: A night quest on an old road: escort travellers past Black Shuck's path.

### The Long Forgetting
*People stop telling the tales. The Veil hardens. Something is born of the silence.*

**The Lamps Go Out** · From YT 11,700
Cities grow and fires go out. Fewer tales are told at night. The Veil hardens, and creatures fade to the hidden side to sleep. House spirits leave the houses that forgot them.
- In the game: Domovoi, Brownie, Tomte, Zashiki-warashi
- Told by: Innkeeper, Elder, Child
- They say: "My grandfather left bread for the house spirit. My father didn't. The house spirit left."
- Quest seed: Leave bread for a Domovoi or a Brownie for a week (log in daily); it returns to the house and helps.

**The Beast of Gévaudan** · YT 11,764 to 11,767
A wolf-like beast attacks the Gévaudan region for three years. It matches no tale, and it is never full. Elders later call it the first sign of the Grey.
- Real-world root: The real mystery of 1764 to 1767 in France.
- In the game: Beast of Gévaudan
- Told by: Hunter, Elder
- They say: "That beast wasn't from any story. It was hungry for them."
- Quest seed: Track a Beast of Gévaudan that ignores lures and baits; it can be met only when you walk alone in the countryside (a daylight route).

**The Count's Long Night** · About YT 11,800
Count Vladislav, last of the old night lords, sleeps through the Forgetting in his castle. His friends' portraits fade on the wall one by one as the world forgets them.
- In the game: Count Vladislav
- Told by: Noble, Hedge witch
- They say: "The Count woke up and asked for news. We had to tell him two hundred years of it."
- Quest seed: Vladislav's portraits: find a tale of each old friend to restore their painting.

**The Tales Written Down** · YT 11,697 to 11,850
Perrault, the Grimm brothers and Andersen write the old tales down. Books keep them alive through the Forgetting, and creatures born from books appear: the Big Bad Wolf, the Candy Witch, the Beanstalk Giant, the Snow Queen's Guard.
- Real-world root: Perrault 1697, the Grimms 1812, Andersen 1835 onward.
- In the game: Big Bad Wolf, Candy Witch, Beanstalk Giant, Snow Queen's Guard
- Told by: Scholar, Bard, Child
- They say: "A book is a tale that refuses to be forgotten. Some of them refuse a bit too hard."
- Quest seed: A library quest: a book-born creature has walked out of its book. Seal it or send it back.

**The Hollow is Born** · About YT 11,900 · **secret**
Out of every tale that stopped being told, something forms in the dark at the edge of the Wellspring: a shape made of absence. It eats stories. It has no name of its own, so it wants everyone else's. Elders who sense it call it the Grey; the Undying called it the Hollow.
- Told by: Elder
- They say: "Some things are born from stories. One thing was born from all the stories we stopped telling."
- Quest seed: Not a quest: the root of the main campaign.

### The Stirring
*New legends break through. The aurora brightens.*

**The Winged Man** · YT 11,966 to 11,967
A winged figure with red eyes is seen again and again around Point Pleasant, West Virginia. It is the first creature in centuries to break through the hardened Veil in front of many witnesses.
- Real-world root: Sightings of 1966 to 1967.
- In the game: Mothman
- Told by: Traveller, Courier
- They say: "The Veil was like stone for three hundred years. Then something with red eyes tapped on it."
- Quest seed: A spirit-area night quest near a bridge: the Mothman warns of something; follow its warnings.

**The Goat-Sucker** · YT 11,995
Farmers in Puerto Rico report a new creature, and within a few years it is told all over the Americas. It is proof that the Wellspring is still making new legends, not only waking old ones.
- Real-world root: First reported in 1995.
- In the game: Chupacabra
- Told by: Farmer, Fisher
- They say: "A brand-new monster, born in my lifetime. The south must be busy."
- Quest seed: A farm defence quest at dusk: protect a herd from a Chupacabra.

**The Aurora Brightens** · From YT 12,000
Sailors and scientists in the far south see the aurora grow brighter every year. Sea legends multiply. Shrines that had been quiet for centuries begin to hum.
- In the game: Terra Incognita, shrines
- Told by: Sailor, Scholar, Priest
- They say: "The southern lights are brighter than my father ever saw them. Something's waking up down there."
- Quest seed: Pray at a shrine at night to hear it hum; the first hint of the Southern Gate.

**The First Untold** · From YT 12,010
Creatures with no tale appear in deserts, on high ice and in new cities: Thornhogs, Ember Foxes, Sand Reapers, Alley Cats, Scrap Golems. They are sparks that found nobody telling stories, and shaped themselves from the land.
- In the game: The Untold
- Told by: Card duelist, Child, Town guard
- They say: "My card collection has monsters no book ever mentions. My son named one Steve."
- Quest seed: Name an Untold: the community chooses a name and a tale for one Untold creature each season.

### The Rime War
*The Great War. The Southern Gate breaks; the Undying come and go.*

**The Southern Gate Breaks** · YT 12,020
Under the ice, the Hollow wakes and cracks the Southern Gate, the passage through which sparks leave the Wellspring. Sparks that pass through it come out drained and grey: the Hollow Host, creatures that remember no tale and hunger for others. The Ring Current falters, and seas fall silent.
- In the game: Hollow Host, Tala
- Told by: Sailor, Fisher, Elder
- They say: "The year the sea went quiet, the first grey ones came ashore. They didn't look like anything. That was the worst part."
- Quest seed: Tala's silent sea (her friendship story) was the Ring Current faltering.

**The Grey Blight** · YT 12,021
The Hollow Host's touch withers groves and fields. Harvests fail, and healers run out of herbs. Lira's brother falls ill, Pip's farm fails, Fenna's grove withers, and Granny Ilse begins her quilt, one patch for every person she nurses.
- In the game: Lira, Pip, Fenna, Ilse
- Told by: Farmer, Healer, Gardener
- They say: "The blight didn't rot the crops. It made them forget how to grow."
- Quest seed: Cure a blighted grove with water from three shrines.

**The Muster of the Paths** · YT 12,022
The paths answer the call together, under one banner, for the first time since the Pact Wars. The nine road paths are founded in the war: Guardians to hold the lines, Cartographers to map the Host, Wayfarers to carry word, Stargazers and Chronomancers to read the sky and the hours, Geomancers to raise walls, Hermits to keep the last shrines, Pilgrims to walk between them, and Bards to keep the tales alive, because the Hollow cannot eat a tale that is being sung.
- In the game: Guardian and the road paths
- Told by: Knight, Bard, Wandering mage
- They say: "The Bards won the war as much as the swords did. The Grey can't eat a song while you're still singing it."
- Quest seed: A path's war-founder visits the guild and sets the hybrid trial.

**The Stand at the Five Roads** · YT 12,023
Captain Edda Thornwall holds a crossroads with a handful of soldiers while refugees escape down five roads. She steps in front of a young soldier who froze in his first battle, and falls. The young soldier was Brom; his shield still carries the dent.
- In the game: Brom
- Told by: Town guard, Knight, Traveller
- They say: "There's a crossroads where nobody passes without bowing. A captain held it alone so the rest of us could run."
- Quest seed: Find the names of the travellers Edda saved and bring them to the crossroads for Brom.

**The Fall of the Tidegate Ward** · YT 12,023
Elder Oswin's best student rushes a great warding spell at the Tidegate. It breaks, the Host pours in, and the student leaves in shame. Oswin keeps an empty chair for them for years.
- In the game: Elder Oswin
- Told by: Wandering mage, Scholar
- They say: "Fast magic is loud magic. The Tidegate heard it from three leagues away."
- Quest seed: Rebuild the Tidegate Ward slowly, word by word, across a week of daily visits.

**The Chapels and the Gates** · YT 12,023
Refugees flood the towns. Brother Tomas's chapel takes in more than it can feed, and he cannot save everyone who comes; its bell cracks the night he leaves. Garran holds his town gate through it all and does not leave once.
- In the game: Brother Tomas, Garran
- Told by: Priest, Town guard, Innkeeper
- They say: "Brother Tomas baked bread for a thousand people that winter. He still thinks it wasn't enough."
- Quest seed: Mend the chapel bell (his story) and the town returns; a refugee family has a gift.

**The Storm of the Rime** · YT 12,024
A storm born under the ice sweeps north. Kit's sky ship crashes in it, Hana's hawk is blown south and lost, and in the rain Jax misses one shot; his partner Reyes falls covering the retreat. Dayang's family kris breaks in the same storm, in a fight she will not speak of.
- In the game: Kit, Hana, Jax, Dayang
- Told by: Sailor, Hunter, Courier
- They say: "That storm came from the bottom of the world. It grounded every ship in the sky."
- Quest seed: Find Reyes's grave and the place Jax missed; a quiet quest, no battle.

**The War Profiteers** · YT 12,024
Not everyone suffers. The Rival Firm buys up shops from families who fled; the thieves' guild that marked Mira grows rich on smuggled seals; Lord Cedric's family spends its fortune arming the north and never recovers.
- In the game: Mr. Sterling, Mira, Lord Cedric
- Told by: Merchant, Noble, Card sharp
- They say: "Some people fought the war. Some people sold to both sides of it."
- Quest seed: Expose a profiteer's ledger at the Market Board (ties to Sterling and Mira).

**The Undying Arrive** · YT 12,025 (spring)
At the war's darkest hour, Wakers appear across the world, all within days of each other. They bear the Waker's Mark, and when they fall they rise again at the nearest town, every time. People call them the Undying. They seal Eldest that nobody had sealed, map dungeons nobody had mapped, and push the Host back south. No two tellers agree on how many there were.
- In the game: The Undying
- Told by: Innkeeper, Bard, Child, Card duelist
- They say: "I saw one fall to a dragon at noon and buy bread from me at dinner. Same face, same coat, not a scratch."
- Quest seed: Find a relic an Undying left behind: a card, a carved name at a shrine, a note in a chest.

**Morwen's Winter** · YT 12,025
Queen Morwen holds the frozen northern passes all winter with her ice and few words. When the war ends she gives her throne to her sister and walks away. Her people call it betrayal; she calls it trust.
- In the game: Queen Morwen
- Told by: Noble, Knight
- They say: "The Frost Queen said four words in that whole campaign. We held the passes on every one of them."
- Quest seed: A northern pass quest: the sister's kingdom asks Morwen for help, and she sends you.

**The Battle of the Rime Line (the Third Ending)** · YT 12,025 (midwinter)
The last battle is fought at the 60th parallel south. The Undying, the heroes of every path and the Eldest who chose the world (the Simurgh, Garuda, Druk, Kim Quy and more) drive the Host back under the ice. Ysolde the Lantern carries the Last Light into the Southern Gate, and the Undying seal it behind her. The Simurgh calls it the third ending.
- In the game: Terra Incognita, Simurgh, Garuda, Druk, Kim Quy, Lumi
- Told by: Bard, Knight, Elder
- They say: "Ysolde walked into the dark with a lantern so the rest of them could see to close the door."
- Quest seed: The endgame: reach the Rime Line by spirit and find where the Gate was sealed.

**The Quiet Dawn** · YT 12,025 (the next morning)
The morning after the battle, the Undying are gone. All of them, all at once, everywhere. Their cards, gear and the names they carved at shrines remain. Some say they went home; some say they sleep; some say they will come back when the Gate cracks again.
- In the game: The Undying
- Told by: Innkeeper, Bard, Priest, Child
- They say: "They didn't die. You can't kill the Undying. They just stopped being here, like waking up from a dream."
- Quest seed: Collect the Song of the Undying, verse by verse, from Bards in every lore region.

### The Great Thaw
*Now. The Gate holds, the Wellspring overflows, and new Wakers wake.*

**The New Wakers** · YT 12,026 (now)
The Gate holds, but the Wellspring keeps overflowing, and creatures pour back onto every street. New Wakers wake on buses and trains all over the world. The townsfolk watch them closely: some think the Undying have returned. They have not. These Wakers can fall for real, and they have to grow strong the slow way, one step at a time.
- In the game: The player
- Told by: Innkeeper, Elder, Card duelist, Child
- They say: "You've got the Mark. The Undying had it too. Let's hope you've got their luck."
- Quest seed: Act I of the main campaign begins here.
