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

## 3. The ages

| Age | What happened | Where it shows in the game |
|---|---|---|
| **The First Turning** | The Wellspring wakes under the ice. The first sparks follow the Ring Current. The Eldest take shape from the first stories ever told. | Tier 5 legends; the realm |
| **The Age of Myth** | People and creatures share the world. Pacts are made at shrines; heroes win names facing beasts; the patron gods walk among their followers. The first classes are founded. | Shrines, patron gods, class ranks |
| **The Pact Wars** | Ambitious lords bind creatures by force and send them against rival kingdoms. Whole valleys burn. | Bone Knights, Necromancers, Wraith Lords, Lich King |
| **The Accord of Cards** | The first Seal Masters end the wars with the Seal Card: a creature is held in story, not in chains, and contests are won with cards instead of armies. | Seal cards, the TCG |
| **The Long Forgetting** | People stop telling the tales. The Veil hardens. Creatures fade to the hidden side and sleep. Only children, elders, fishermen and travellers still remember. | Lore of "people say" in every tale |
| **The Great Thaw** (now) | The ice cracks, the aurora burns, the Wellspring overflows. Creatures pour back. The Veil thins on every street. New Wakers wake. | The whole game |

---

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
- The eight newer paths (Guardian, Cartographer, Wayfarer, Stargazer, Geomancer, Chronomancer, Hermit, Pilgrim, Bard)
  have no patron named yet. Open thread: their patrons can be revealed in a future campaign.

---

## 5. The 21 paths and the class tree

### 5.1 The paths
The twelve **old paths** were founded in the Age of Myth; the nine **road paths** were founded by Wakers of the Great
Thaw, and draw strength from the real world (their traits read the moon, the clock, the distance walked, the places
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
- Creatures appear in numbers no elder remembers. Tavern talk speaks of a brighter aurora.
- Region quests: help each land with its own tales (a Tikbalang leading buses in circles, a Kappa at a reservoir, an Oni
  festival gone wrong). Shrines need their pacts renewed.
- The Waker learns sparks become what stories say, from a Bard or from Sela's margins.
- Goal: the ascension quest. Ends with the first Eldest stirring: the Bakunawa rises during an eclipse.

### Act III: The Ten Crests (Lv 30–60, Advanced)
- The Duelist Leaders of the ten regions each hold a crest and a piece of the Accord's history.
- Beating them reveals that the Accord is failing: too many sparks, not enough tales told to shape them. Untold creatures
  multiply, and some take shapes from bad stories (fear, greed).
- Adventurers' story hooks pay off here (the thieves' guild, the Rival Firm, the silent sea).
- Goal: the Legendary trial. Ends with Sela's hidden road appearing on the map, pointing south.

### Act IV: The Rime Line (Lv 60+, Legendary)
- The Waker crosses into Terra Incognita by spirit. The Eldest test them, one by one.
- Anansi offers a bargain: the story that would explain the Wellspring, in exchange for a story the Waker tells.
- The truth: the Thaw is the Wellspring answering the Long Forgetting. It is sending more sparks because the world stopped
  telling tales, and sparks with no tale become Untold, restless and lost.

### Act V: The Tale of the Waker (endgame and Godtouched)
- The answer is not to stop the Wellspring, but to **tell new tales**. The Waker's own journey, every real step and every
  stop, becomes the newest legend, and the Untold take shapes from it.
- The patron god of the Waker's path appears (Godtouched rank).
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

### 14.3 The truth of the Wellspring (Act IV reveal)
The Wellspring is the world's imagination. It answers what people believe and tell. The Thaw began because the Long
Forgetting left it with nothing to answer; it is sending more sparks, hoping someone will tell them who to be. Wakers are
the people it chose to listen.
