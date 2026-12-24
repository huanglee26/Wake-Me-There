# The cozy family (v0.54): 80 friendly creatures from folklore, holidays and rumours around the world.
# One-of-a-kind beings are bosses. Each row:
#   id, name, origin (land code or "" for everywhere), area, tier, style (p physical / m magic), weak, shape, colours (A, B, E, W),
#   moves (2, or 3 for bosses), extras, lore, art
# extras keys: boss, night (also comes out at night), only (holiday window: list of (m1,d1,m2,d2)), boost (window it is seen more often),
#   rumor, winter (only in winter, by hemisphere)

XMAS = [(12, 1, 12, 31)]
C = []
def add(*row): C.append(row)

# ---------------- Africa ----------------
add("mmoatia", "Mmoatia", "GH", "wild", 2, "m", ["axe", "fire"], "humanoid", ("#8a6a3a", "#5fae4a", "#2b1d0e", "#ffe9b0"),
    [["Whistle Charm", "status", None, 0, None, {"st": "charm", "ch": .35}], ["Herb Toss", "magic", "earth", 1.1]], {},
    "Little forest folk of Akan tales in Ghana, with feet that point backwards. They talk in soft whistles and may teach herb lore to anyone who leaves them bananas.",
    "a tiny forest sprite with backward-pointing feet, leafy hair and a bunch of bananas, whistling")
add("aziza", "Aziza", "BJ", "spirit", 2, "m", ["dark", "axe"], "ghost", ("#f2c14e", "#7fc06a", "#3b2a1c", "#fff8d6"),
    [["Firefly Spark", "magic", "fire", 1.1], ["Forest Gift", "buff", "mag", 1.4]], {},
    "Fairy folk of the Dahomey forests in Benin who live in anthills and silk-cotton trees. They are kind to hunters, and are said to have shared the knowledge of fire.",
    "a small glowing fairy with dragonfly wings sitting on an anthill under a silk-cotton tree, holding a firefly lantern")
add("abatwa", "Abatwa", "ZA", "wild", 1, "p", ["wind", "spear"], "humanoid", ("#c08a4a", "#5a8a3a", "#2b1d0e", "#fff1d0"),
    [["Ant Cavalry", "hit", None, .7, "all"], ["Tiny Arrow", "poison", None, 1.0]], {},
    "Tiny people of Zulu tales, small enough to hide under a blade of grass. If one asks where you first saw it, say from a far-off mountain: they hate being called small.",
    "a thumb-sized hunter with a tiny bow riding a big friendly ant through tall grass")
add("kalanoro", "Kalanoro", "MG", "wild", 2, "p", ["light", "bow"], "humanoid", ("#7a5a3a", "#3f8a6a", "#ffd23f", "#f0e0c0"),
    [["Nail Swipe", "hit", None, 1.3], ["Cave Echo", "status", None, 0, None, {"st": "blind", "ch": .5}]], {},
    "Shy forest folk of Madagascar with long hair, long nails and a taste for crayfish. Treat one kindly and it may share a secret of the forest.",
    "a shy little long-haired forest creature with long fingernails peeking from a mossy cave by a stream")
add("kongamato", "Kongamato", "ZM", "wild", 3, "p", ["bow", "ice"], "winged", ("#c0603a", "#e8b070", "#2b1d0e", "#fff3d6"),
    [["Swoop", "hit", None, 1.4], ["Wing Gust", "magic", "wind", .9, "all"]], {"rumor": True},
    "A winged creature said to haunt the swamps of western Zambia. Its name means 'overwhelmer of boats', yet no one has ever caught one.",
    "a round-bellied friendly pterosaur with leathery red wings gliding over swamp reeds")
add("ijapa", "Ijapa the Tortoise", "NG", "boss", 5, "m", ["axe", "thunder", "earth"], "beast", ("#8a7a3a", "#c9a24a", "#2b1d0e", "#fff1c0"),
    [["Shell Spin", "hit", None, 1.0, "all"], ["Silver Tongue", "status", None, 0, "all", {"st": "charm", "ch": .4}], ["Trickster's Feast", "heal", None, .2]],
    {"boss": True},
    "The clever tortoise of Yoruba tales, who talks his way out of every trap. His shell is cracked, folk say, from the day his greed made him fall from the sky.",
    "a big wise old tortoise with a patterned cracked shell, a sly grin and a feathered walking stick")
add("chipfalamfula", "Chipfalamfula", "ZW", "boss", 5, "m", ["thunder", "spear", "fire"], "octopus", ("#3a8ab0", "#9ad8e8", "#1a2a3a", "#ffffff"),
    [["River Gulp", "hit", None, 1.5], ["Tidal Embrace", "magic", "water", .9, "all", {"st": "soaked", "ch": .7}], ["Calm Waters", "heal", None, .2]],
    {"boss": True},
    "A river fish so vast that a whole village once lived inside it, safe from war, in a Shona tale of Zimbabwe. Its name means 'the one who closes the river'.",
    "an enormous gentle river fish with a tiny village of round huts glowing inside its translucent belly")
add("sankofa", "Sankofa", "CI", "wild", 2, "m", ["dark", "dagger"], "winged", ("#e0a030", "#2a8a6a", "#2b1d0e", "#fff6d6"),
    [["Look Back", "heal", None, .2], ["Egg of Wisdom", "magic", "light", 1.1]], {},
    "The bird of Akan lore that flies forward while looking back, an egg in its beak. Its name means 'go back and get it': learn from the past.",
    "a graceful bird flying forward while turning its head back, carrying a golden egg in its beak")
add("emela", "Emela-ntouka", "CG", "water", 4, "p", ["thunder", "spear"], "beast", ("#5a7a4a", "#a8c890", "#2b1d0e", "#fff6e0"),
    [["Horn Charge", "hit", None, 1.6], ["Swamp Wallow", "buff", "def", 1.5]], {"rumor": True},
    "'Killer of elephants': a horned river beast reported in the swamps of the Congo basin. Hunters say it is as big as an elephant, yet it only eats plants.",
    "a huge gentle one-horned swamp beast munching water lilies, mossy back, kind eyes")

# ---------------- Middle East and Central Asia ----------------
add("simurgh", "Simurgh", "IR", "boss", 5, "m", ["ice", "bow", "dark"], "winged", ("#3aa8a0", "#e8a040", "#2b1d0e", "#fff8e0"),
    [["Great Gale", "magic", "wind", 1.2, "all"], ["Ancient Wisdom", "buff", "mag", 1.5], ["Feather of Mending", "heal", None, .2]], {"boss": True},
    "The great kind bird of Persian myth, said to have seen the world end and begin again three times. A single feather burned in need calls her to help.",
    "a majestic peacock-like giant bird with teal and gold plumage, a dog-like gentle face and a long flowing tail")
add("huma", "Huma Bird", "IR", "wild", 3, "m", ["dark", "bow"], "winged", ("#f0c040", "#e86a3a", "#2b1d0e", "#fffbe0"),
    [["Shadow of Fortune", "buff", "spd", 1.5], ["Sunwing", "magic", "light", 1.2]], {},
    "A bird of Persian legend that never lands. If its shadow falls on you, it is said, fortune will follow, even to a crown.",
    "a radiant golden bird that never lands, gliding high with long ribbon-like tail feathers")
add("peri", "Peri", "IR", "spirit", 2, "m", ["dark", "axe"], "ghost", ("#e88ac0", "#9ad0f0", "#3b2a1c", "#ffffff"),
    [["Perfume Haze", "status", None, 0, "all", {"st": "sleep", "ch": .3}], ["Glimmer", "magic", "light", 1.2]], {},
    "Winged spirits of Persian tales, fond of perfume and sweet scents. Poets made them gentle, glittering beings who long for paradise.",
    "a gentle winged fairy with butterfly-like shimmering wings, holding a small perfume bottle")
add("shahmaran", "Shahmaran", "TR", "boss", 5, "m", ["fire", "axe", "light"], "serpent", ("#3a9a6a", "#e8c060", "#2b1d0e", "#fff8e0"),
    [["Venom Coil", "poison", None, 1.2], ["Healer's Gaze", "status", None, 0, "all", {"st": "slow", "ch": .5}], ["Serpent Wisdom", "heal", None, .2]], {"boss": True},
    "The wise Queen of Snakes of Anatolian and Kurdish tales: half woman, half serpent, keeper of every secret of healing.",
    "a serene crowned serpent queen with a kind face, a long jade-green scaled tail and a jewelled crown")
add("tulpar", "Tulpar", "KZ", "wild", 3, "p", ["ice", "bow"], "beast", ("#e8e0d0", "#7ab0e0", "#2b1d0e", "#ffffff"),
    [["Steppe Charge", "hit", None, 1.5], ["Wingbeat", "magic", "wind", 1.0, "all"]], {},
    "The winged horse of Turkic and Kazakh epics, carrying heroes across the steppe faster than the wind.",
    "a white winged horse with a braided mane galloping over green steppe grass")
add("lamassu", "Lamassu", "IQ", "town", 4, "p", ["thunder", "staff"], "beast", ("#c9a870", "#7a6a4a", "#2b1d0e", "#fff1d0"),
    [["Gate Ward", "wall", "def", 1.4], ["Horned Rush", "hit", None, 1.5]], {},
    "Winged bull guardians with human heads, carved at the gates of old Assyria. They stood watch so that no harm crossed the threshold.",
    "a stately winged bull with a kind bearded human face and a tall cap, sandstone colours")
add("zaratan", "Zaratan", "", "sea", 4, "p", ["thunder", "axe"], "crab", ("#5a8a5a", "#c9a870", "#2b1d0e", "#ffffff"),
    [["Island Slam", "hit", None, .9, "all"], ["Shell Retreat", "buff", "def", 1.7]], {},
    "An island that is really a giant sea turtle, in medieval Arabic and European tales. Sailors who lit a fire on its back learned that the hard way.",
    "a giant sleepy sea turtle with a small island of palm trees and sand on its shell")
add("deathworm", "Olgoi-Khorkhoi", "MN", "dry", 3, "p", ["ice", "spear"], "serpent", ("#d0503a", "#f0a070", "#2b1d0e", "#fff1d0"),
    [["Acid Spit", "poison", None, 1.2], ["Spark", "magic", "thunder", 1.1, None, {"st": "stun", "ch": .15}]], {"rumor": True},
    "The 'large intestine worm' of the Gobi in Mongolian tales, said to spit acid and give off sparks. Expeditions have searched for it for a hundred years.",
    "a chubby round red sand worm with a cheeky face poking out of a Gobi dune, tiny sparks around it")

# ---------------- South Asia ----------------
add("yali", "Yali", "IN", "town", 3, "p", ["water", "spear"], "beast", ("#c98a4a", "#e8c070", "#2b1d0e", "#fff1d0"),
    [["Pillar Pounce", "hit", None, 1.4], ["Stone Roar", "status", None, 0, None, {"st": "slow", "ch": .5}]], {},
    "A lion-like guardian with an elephant's trunk, carved on the pillars of South Indian temples.",
    "a playful lion-like guardian with a short elephant trunk and curly mane, sandstone and gold")
add("yeti", "Yeti", "NP", "wild", 4, "p", ["fire", "axe"], "humanoid", ("#e8eef8", "#9ab8d8", "#2b3a5a", "#ffffff"),
    [["Snowball Barrage", "hit", None, .8, "all", {"st": "freeze", "ch": .1}], ["Big Hug", "hit", None, 1.6]], {"rumor": True},
    "The snowman of the Himalayas, known from giant footprints in the snow. Every expedition finds tracks; none has found the Yeti.",
    "a big fluffy white snow ape with a gentle smile holding a snowball, Himalayan peaks behind")
add("druk", "Druk", "BT", "boss", 5, "m", ["earth", "spear", "dark"], "dragon", ("#e8f0f8", "#7ab0e0", "#e8a030", "#ffffff"),
    [["Thunder Roar", "magic", "thunder", 1.1, "all"], ["Jewel Claws", "hit", None, 1.5], ["Cloud Ride", "buff", "spd", 1.5]], {"boss": True},
    "The Thunder Dragon of Bhutan, whose voice is the thunder rolling through the valleys. Bhutan's own name, Druk Yul, means Land of the Thunder Dragon.",
    "a white and turquoise serpentine dragon holding glowing jewels in its claws among clouds and lightning")
add("gurulu", "Gurulu", "LK", "wild", 3, "m", ["ice", "dagger"], "winged", ("#e05a3a", "#f0c040", "#2b1d0e", "#fff6d6"),
    [["Serpent Hunter", "hit", None, 1.4], ["Mask Dance", "status", None, 0, "all", {"st": "blind", "ch": .45}]], {},
    "A great bird of Sri Lankan tales and masks, the old enemy of serpents. Dancers wear its beaked face to chase sickness away.",
    "a bright red and gold beaked bird with a decorative mask-like face and spread wings")

# ---------------- South-East Asia ----------------
add("kinnari", "Kinnari", "TH", "wild", 3, "m", ["dark", "bow"], "winged", ("#f0c050", "#e86aa0", "#3b2a1c", "#fffbe0"),
    [["Song of Himmapan", "status", None, 0, "all", {"st": "sleep", "ch": .35}], ["Feather Dance", "magic", "wind", 1.1]], {},
    "Graceful bird-maidens of the Himmapan forest in Thai legend, famed for their song and dance.",
    "a graceful half-bird half-maiden dancer with golden feathers and a pointed Thai crown")
add("orangpendek", "Orang Pendek", "ID", "wild", 2, "p", ["fire", "spear"], "humanoid", ("#9a6a3a", "#c99a5a", "#2b1d0e", "#fff1d0"),
    [["Fruit Throw", "hit", None, .8, "all"], ["Jungle Dash", "buff", "spd", 1.5]], {"rumor": True},
    "'Short person': a small, shy ape-man reported for centuries in the forests of Sumatra. Many have seen footprints; no photograph has held up.",
    "a small shy upright ape-man with tufty hair carrying a durian in a misty jungle")
add("bunian", "Orang Bunian", "MY", "spirit", 2, "m", ["dark", "dagger"], "ghost", ("#9ad8b0", "#f0e0a0", "#2b3a2a", "#ffffff"),
    [["Unseen Path", "buff", "spd", 1.5], ["Hidden Song", "status", None, 0, None, {"st": "charm", "ch": .3}]], {},
    "The hidden people of Malay tales, who live in a lovely unseen village in the forest. Travellers who hear distant music and laughter may have passed one.",
    "a translucent gentle forest spirit in elegant old Malay clothes holding a lantern, half visible")
add("lambana", "Lambana", "PH", "wild", 1, "m", ["dark", "dagger"], "ghost", ("#f0a0c0", "#a0e0a0", "#3b2a1c", "#ffffff"),
    [["Petal Shower", "magic", "light", .9, "all"], ["Flower Balm", "heal", None, .25]], {},
    "Tiny fairies of Philippine tales who tend flowers and forest pools. They are kind, unless someone harms their trees.",
    "a tiny fairy with sampaguita flowers in her hair and petal wings, sitting on a lily pad")
add("kimquy", "Kim Quy", "VN", "boss", 5, "m", ["thunder", "axe", "fire"], "crab", ("#e8c040", "#5a9a6a", "#2b1d0e", "#fff8d0"),
    [["Golden Shell", "wall", "def", 1.5], ["Lake Wave", "magic", "water", 1.0, "all"], ["Claw of Truth", "hit", None, 1.6]], {"boss": True},
    "The Golden Turtle of Vietnamese legend, who gave King An Duong Vuong a magic claw for his crossbow and took back the sword at Hoan Kiem Lake.",
    "a wise golden turtle with a jade sword on its shell rising from a calm lake with lotus flowers")
add("monkeyman", "Bukit Timah Monkey Man", "SG", "wild", 2, "p", ["fire", "sword"], "humanoid", ("#8a6a4a", "#c9a070", "#2b1d0e", "#fff1d0"),
    [["Banana Peel", "status", None, 0, None, {"st": "slow", "ch": .6}], ["Swing Kick", "hit", None, 1.3]], {"rumor": True},
    "A hairy, monkey-like figure said to roam the forest of Bukit Timah in Singapore. Sightings come and go; the bananas keep vanishing.",
    "a cheeky hairy monkey-like figure swinging from a vine holding a banana in a lush rainforest")
add("chinthe", "Chinthe", "MM", "town", 3, "p", ["water", "spear"], "beast", ("#f0d070", "#e8e0c8", "#2b1d0e", "#ffffff"),
    [["Twin Roar", "status", None, 0, "all", {"st": "stun", "ch": .15}], ["Gate Pounce", "hit", None, 1.4]], {},
    "Lion guardians that sit in pairs at the gates of pagodas in Myanmar, keeping watch day and night.",
    "a friendly white and gold lion guardian with a curly mane sitting proudly, pagoda gate behind")

# ---------------- East Asia ----------------
add("tanuki", "Tanuki", "JP", "town", 2, "m", ["fire", "dagger"], "beast", ("#8a6a4a", "#d8c0a0", "#2b1d0e", "#ffffff"),
    [["Leaf Disguise", "buff", "spd", 1.5], ["Belly Drum", "hit", None, .9, "all", {"st": "stun", "ch": .15}]], {},
    "The jolly raccoon dog of Japanese folklore, a master of disguise with a leaf on its head. Statues of it stand outside shops to bring good business.",
    "a jolly round raccoon dog with a leaf on its head, a straw hat and a big drum-like belly")
add("kodama", "Kodama", "JP", "wild", 1, "m", ["fire", "axe"], "ghost", ("#e8f0e0", "#7ab06a", "#2b3a2a", "#ffffff"),
    [["Echo", "magic", "wind", .9], ["Old Root", "heal", None, .25]], {},
    "Spirits that live in very old trees in Japan. The echo that answers you in the mountains is a kodama calling back.",
    "a small pale round-headed tree spirit with a tilted head sitting on a mossy cedar root")
add("kasaobake", "Kasa-obake", "JP", "town", 1, "p", ["fire", "dagger"], "blob", ("#d05a4a", "#f0e0c0", "#2b1d0e", "#ffffff"),
    [["One-Leg Hop", "hit", None, 1.2], ["Rain Twirl", "status", None, 0, "all", {"st": "soaked", "ch": .8}]], {},
    "An old paper umbrella that came to life after a hundred years, hopping on one leg with one big eye. Japanese tales say old things grow spirits.",
    "a red paper umbrella spirit with one big eye, a long tongue and a single leg in wooden geta, hopping in the rain")
add("tsuchinoko", "Tsuchinoko", "JP", "wild", 2, "p", ["ice", "axe"], "serpent", ("#7a8a4a", "#c9b080", "#2b1d0e", "#fff1d0"),
    [["Barrel Roll", "hit", None, 1.4], ["Sake Breath", "status", None, 0, None, {"st": "sleep", "ch": .3}]], {"rumor": True},
    "A short, fat snake reported across rural Japan, said to roll down slopes and jump a metre high. Towns have offered big rewards for one caught alive.",
    "a short chubby snake shaped like a little barrel, rolling happily down a grassy slope")
add("zashiki", "Zashiki-warashi", "JP", "town", 2, "m", ["dark", "bow"], "humanoid", ("#d05a5a", "#f0e0d0", "#2b1d0e", "#ffffff"),
    [["Prank", "status", None, 0, None, {"st": "blind", "ch": .4}], ["House Luck", "buff", "mag", 1.4]], {},
    "A child spirit of Japanese tales who lives in old houses and brings good fortune. When it leaves, the family's luck goes with it.",
    "a smiling child spirit in a red kimono with a bobbed haircut, holding a paper balloon in an old wooden house")
add("baku", "Baku", "CN", "spirit", 3, "m", ["light", "spear"], "beast", ("#b0a0d8", "#e8e0f8", "#2b2a4a", "#ffffff"),
    [["Dream Eater", "drain", None, 1.2], ["Soft Snore", "status", None, 0, "all", {"st": "sleep", "ch": .35}]], {"night": True},
    "A gentle chimera with an elephant's trunk that eats bad dreams. It began in Chinese lore; children in Japan once called 'Baku, eat my dream!' after a nightmare.",
    "a gentle tapir-like dream eater with a short trunk, pastel lavender fur and sleepy eyes, floating on a cloud")
add("jaderabbit", "Jade Rabbit", "CN", "boss", 5, "m", ["dark", "axe", "earth"], "beast", ("#f0f0f8", "#9ad8c0", "#e05a7a", "#ffffff"),
    [["Moon Pestle", "hit", None, 1.5], ["Moonbeam", "magic", "light", 1.0, "all"], ["Elixir of Life", "heal", None, .25]], {"boss": True, "night": True, "boost": [(9, 1, 10, 15)]},
    "The rabbit on the Moon of Chinese legend, forever pounding the elixir of life with a pestle. Look up at the full Moon at Mid-Autumn to see it.",
    "a white rabbit on the Moon pounding a glowing elixir in a jade mortar with a pestle, full moon behind")
add("jinchan", "Jin Chan", "CN", "town", 3, "m", ["ice", "spear"], "blob", ("#e8c040", "#c0503a", "#2b1d0e", "#fff8d0"),
    [["Coin Spit", "hit", None, 1.2], ["Lucky Croak", "buff", "mag", 1.4]], {"boost": [(1, 15, 2, 28)]},
    "The three-legged Money Toad of Chinese feng shui, with a coin in its mouth. Set one facing the door and wealth hops in.",
    "a plump golden three-legged toad with a square-holed coin in its mouth sitting on a pile of coins")
add("samjoko", "Samjok-o", "KR", "wild", 3, "m", ["ice", "bow"], "winged", ("#2a2a3a", "#f0a030", "#ffd23f", "#ffffff"),
    [["Sun Flare", "magic", "fire", 1.3], ["Triple Talon", "hit", None, .5, None, {"n": 3}]], {},
    "The three-legged crow of the Sun in Korean myth, painted on the banners of the ancient kingdom of Goguryeo.",
    "a glossy black three-legged crow inside a golden sun disc, wings spread")
add("bulgae", "Bulgae", "KR", "spirit", 2, "p", ["water", "spear"], "beast", ("#e86a3a", "#f0c040", "#2b1d0e", "#fff8d0"),
    [["Eclipse Bite", "hit", None, 1.4], ["Too Hot!", "magic", "fire", .8]], {"night": True},
    "The fire dogs of Korean legend, sent to steal the Sun and the Moon. Every eclipse is a bulgae taking a bite, then spitting it out: too hot, or too cold.",
    "a fluffy flame-coloured puppy with a fiery tail trying to bite a glowing sun that is too hot")

# ---------------- Europe ----------------
add("tomte", "Tomte", "SE", "town", 2, "m", ["fire", "axe"], "humanoid", ("#c0392b", "#e8e0d0", "#2b1d0e", "#ffffff"),
    [["Porridge Power", "heal", None, .2], ["Farm Prank", "status", None, 0, None, {"st": "slow", "ch": .5}]], {"boost": XMAS},
    "A small bearded farm gnome of Sweden who guards the house and the animals. Leave him porridge with butter at Christmas, or he will play tricks.",
    "a tiny old gnome with a long white beard and a pointed red cap carrying a bowl of porridge in a snowy farmyard")
add("julbock", "Yule Goat", "SE", "town", 2, "p", ["fire", "axe"], "beast", ("#e0b050", "#c0392b", "#2b1d0e", "#fff8d0"),
    [["Straw Butt", "hit", None, 1.4], ["Jingle", "wall", "spd", 1.3]], {"only": [(12, 1, 1, 6)]},
    "A straw goat of Scandinavian Christmas, once said to make sure the holiday was ready. Every year a giant one is raised in Gävle, Sweden.",
    "a cheerful goat made of golden straw tied with red ribbons, a little bell on its neck")
add("fatherxmas", "Father Christmas", "GB", "boss", 5, "m", ["fire", "bow", "dark"], "humanoid", ("#2f7a3a", "#e8e0d0", "#2b1d0e", "#ffffff"),
    [["Gift Barrage", "hit", None, 1.0, "all"], ["Snowy Sleigh", "magic", "ice", 1.1, "all"], ["Good Cheer", "heal", None, .2]], {"boss": True, "only": XMAS},
    "The old spirit of good cheer from English Christmas, in a long fur-trimmed robe and a crown of holly. Over time he and Santa Claus became one.",
    "a jolly old man with a long white beard, a long green fur-trimmed robe and a holly crown, carrying a sack of gifts")
add("jackfrost", "Jack Frost", "GB", "boss", 5, "m", ["fire", "axe", "light"], "humanoid", ("#9ad8f0", "#e8f8ff", "#1a3a5a", "#ffffff"),
    [["Frost Fern", "magic", "ice", 1.3, None, {"st": "freeze", "ch": .2}], ["Cold Snap", "status", None, 0, "all", {"st": "slow", "ch": .5}], ["Nip", "hit", None, 1.2]], {"boss": True, "winter": True},
    "The sprite of frost in English folklore, who paints ferns of ice on window panes on cold nights.",
    "a playful elfin boy made of frost with icicle hair and a paintbrush, painting ice ferns on a window")
add("brownie", "Brownie", "GB", "town", 1, "p", ["fire", "axe"], "humanoid", ("#8a5a3a", "#c9a070", "#2b1d0e", "#fff1d0"),
    [["Broom Sweep", "hit", None, .8, "all"], ["Tidy Up", "heal", None, .2]], {},
    "A shaggy little house spirit of Scotland who does the chores at night. A bowl of cream is the proper thanks; give it clothes and it leaves for good.",
    "a shaggy little brown house spirit with a broom and a bowl of cream by a cosy hearth")
add("pixie", "Pixie", "GB", "wild", 1, "m", ["dark", "dagger"], "ghost", ("#7ac0e8", "#a0e0a0", "#2b2a4a", "#ffffff"),
    [["Pixie-Led", "status", None, 0, None, {"st": "charm", "ch": .3}], ["Sparkle", "magic", "light", 1.0]], {},
    "Mischievous little folk of Cornwall and Devon who lead walkers astray. Turning your coat inside out breaks the spell of being 'pixie-led'.",
    "a mischievous little pixie with pointed ears, a pointed leaf cap and dragonfly wings on a moorland stone")
add("befana", "La Befana", "IT", "boss", 5, "m", ["fire", "spear", "light"], "humanoid", ("#5a3a6a", "#e8c060", "#2b1d0e", "#ffffff"),
    [["Broom Dive", "hit", None, 1.4], ["Lump of Coal", "hit", None, .8, "all", {"st": "blind", "ch": .3}], ["Sweets", "heal", None, .2]], {"boss": True, "only": [(1, 1, 1, 10)]},
    "The kind old witch of Italian Epiphany, who flies on her broom on the night of 5 January. Good children find sweets in their stockings, naughty ones a lump of coal.",
    "a kind smiling old woman in a patched shawl and headscarf riding a broom, a sack of sweets and stockings")
add("eastbunny", "Easter Bunny", "DE", "boss", 5, "m", ["fire", "sword", "dark"], "beast", ("#f0e8f0", "#f0c0d8", "#2b1d0e", "#ffffff"),
    [["Egg Toss", "hit", None, .9, "all"], ["Hop Hop", "buff", "spd", 1.5], ["Chocolate Treat", "heal", None, .2]], {"boss": True, "only": [(3, 15, 4, 30)]},
    "The egg-bringing hare of German Easter custom, the Osterhase, who judged whether children had been good. Settlers carried the tale to America.",
    "a large friendly hare with a basket of painted eggs on its back in a spring meadow")
add("heinzel", "Heinzelmännchen", "DE", "town", 2, "p", ["fire", "axe"], "humanoid", ("#2f6a9a", "#e8c060", "#2b1d0e", "#ffffff"),
    [["Night Shift", "hit", None, .6, None, {"n": 3}], ["Pea Slip", "status", None, 0, None, {"st": "slow", "ch": .5}]], {},
    "The little house elves of Cologne, who did the town's work at night until a curious tailor's wife scattered peas on the stairs to see them. They never came back.",
    "a little elf with a pointed cap and an apron, carrying tiny tools on a cobblestone stair")
add("melusine", "Mélusine", "FR", "boss", 5, "m", ["thunder", "spear", "dark"], "serpent", ("#3a8ab0", "#e8c0d0", "#1a2a3a", "#ffffff"),
    [["Spring Song", "status", None, 0, "all", {"st": "charm", "ch": .3}], ["Serpent Tail", "hit", None, 1.5], ["Fountain", "heal", None, .2]], {"boss": True},
    "A water fairy of French legend whose legs became a serpent's tail every Saturday. She built castles for the house of Lusignan, until her husband broke his promise not to look.",
    "a graceful fairy with long hair and a blue serpent tail bathing in a spring by a castle")
add("cagatio", "Caga Tió", "ES", "town", 2, "m", ["fire", "axe"], "blob", ("#8a5a3a", "#c0392b", "#2b1d0e", "#fff8d0"),
    [["Present Drop", "hit", None, .8, "all"], ["Log Roll", "hit", None, 1.3]], {"only": [(12, 8, 12, 25)]},
    "The smiling Christmas log of Catalonia. Families feed it all December, then on Christmas they sing and tap it with sticks until it drops presents.",
    "a smiling wooden log with little stick legs, a red barretina cap and a cosy blanket")
add("pegasus", "Pegasus", "GR", "boss", 5, "p", ["dark", "bow", "thunder"], "beast", ("#f8f8ff", "#9ad0f0", "#2b3a5a", "#ffffff"),
    [["Sky Gallop", "hit", None, 1.5], ["Storm Wings", "magic", "wind", 1.1, "all"], ["Hippocrene", "heal", None, .2]], {"boss": True},
    "The winged horse of Greek myth. Where his hoof struck Mount Helicon, the spring of the Muses began to flow.",
    "a white winged horse with great feathered wings rearing beside a mountain spring")
add("skarbnik", "Skarbnik", "PL", "dry", 3, "m", ["water", "axe"], "humanoid", ("#5a4a3a", "#e8c040", "#2b1d0e", "#fff1d0"),
    [["Miner's Lamp", "magic", "light", 1.2], ["Ore Shower", "hit", None, .9, "all"]], {},
    "The treasure keeper of the mines in Silesian tales, who rewards honest miners and leads lost ones out with his lamp.",
    "a small bearded mine spirit in an old miner's uniform holding a glowing lamp among crystals")
add("vodnik", "Vodník", "CZ", "water", 2, "m", ["thunder", "axe"], "humanoid", ("#5a9a5a", "#2f5a8a", "#2b1d0e", "#ffffff"),
    [["Puddle Splash", "status", None, 0, "all", {"st": "soaked", "ch": .7}], ["Water Tug", "hit", None, 1.3]], {},
    "The water goblin of Czech tales, green-skinned and dripping from his coat tails. He sits on a riverside willow, smoking a pipe and keeping his treasures in lidded teacups.",
    "a green-skinned water goblin in a tailcoat dripping water, smoking a pipe on a willow branch over a river")
add("yulelad", "Yule Lad", "IS", "town", 1, "p", ["fire", "dagger"], "humanoid", ("#7a5a4a", "#c0392b", "#2b1d0e", "#ffffff"),
    [["Sausage Grab", "steal", None, 0], ["Door Slam", "hit", None, 1.2, None, {"st": "stun", "ch": .1}]], {"only": [(12, 12, 1, 6)]},
    "One of the thirteen Yule Lads of Iceland, who come down from the mountains one by one before Christmas to lick spoons, slam doors and steal sausages.",
    "a mischievous scruffy Icelandic troll-boy in a woollen sweater sneaking off with a string of sausages")
add("haltija", "Haltija", "FI", "town", 2, "m", ["dark", "axe"], "ghost", ("#c0d8e8", "#e8c070", "#2b3a4a", "#ffffff"),
    [["Sauna Steam", "magic", "fire", .9, "all"], ["Home Ward", "wall", "def", 1.3]], {},
    "A guardian spirit of Finnish folklore that watches over a home, a sauna or a forest. Greet it politely when you step in.",
    "a little bearded guardian spirit in a felt hat sitting on a wooden sauna bench with a birch whisk")
add("vila", "Vila", "RS", "spirit", 3, "m", ["dark", "axe"], "ghost", ("#e8f0f8", "#9ae0b0", "#2b3a4a", "#ffffff"),
    [["Round Dance", "status", None, 0, "all", {"st": "charm", "ch": .3}], ["Healing Song", "heal", None, .25]], {},
    "Fairies of Slavic tales who dance in round glades and heal the heroes they favour. Never interrupt their round dance.",
    "a graceful fairy in a white flowing dress with a flower crown dancing in a forest glade")
add("turul", "Turul", "HU", "boss", 5, "p", ["thunder", "bow", "ice"], "winged", ("#c98a3a", "#f0d070", "#2b1d0e", "#fff8d0"),
    [["Falcon Dive", "hit", None, 1.6], ["Sky Cry", "magic", "wind", 1.0, "all"], ["Guiding Flight", "buff", "spd", 1.5]], {"boss": True},
    "The great falcon of Hungarian origin legends, who led the Magyars to their homeland. Its statue spreads its wings over Budapest's castle.",
    "a great golden falcon with outstretched wings holding a sword in its talons, regal")
add("dedmoroz", "Ded Moroz", "RU", "boss", 5, "m", ["fire", "axe", "light"], "humanoid", ("#2f5aa8", "#e8f0f8", "#2b1d0e", "#ffffff"),
    [["Frost Staff", "magic", "ice", 1.3], ["Troika Charge", "hit", None, 1.0, "all"], ["New Year Gift", "heal", None, .2]], {"boss": True, "only": [(12, 15, 1, 14)]},
    "Grandfather Frost of the Russian New Year, who brings gifts with his granddaughter Snegurochka, the Snow Maiden, in a sleigh pulled by three horses.",
    "a tall kindly grandfather in a long blue fur coat with a crystal staff and a white beard, snowflakes")
add("firebird", "Firebird", "RU", "boss", 5, "m", ["water", "ice", "bow"], "winged", ("#f07a2a", "#f0d040", "#c0392b", "#fff8d0"),
    [["Blazing Plume", "magic", "fire", 1.2, "all"], ["Feather Flash", "status", None, 0, "all", {"st": "blind", "ch": .45}], ["Golden Apple", "heal", None, .2]], {"boss": True, "night": True},
    "The glowing bird of Russian fairy tales, whose feathers light a dark room like a hundred candles. Heroes chase it for years; a single feather is a treasure.",
    "a radiant bird of glowing orange and gold flame-like feathers with a long trailing tail, holding a golden apple")
add("jackolantern", "Jack-o'-Lantern", "IE", "spirit", 2, "m", ["water", "dagger"], "blob", ("#f08a2a", "#5a8a3a", "#2b1d0e", "#fff6b0"),
    [["Turnip Glow", "magic", "fire", 1.1], ["Trick or Treat", "status", None, 0, None, {"st": "charm", "ch": .35}]], {"night": True, "only": [(10, 1, 11, 2)]},
    "In the Irish tale, Stingy Jack tricked the Devil and was left to wander with a coal in a carved turnip. Pumpkins took the turnip's place in America.",
    "a cheerful carved pumpkin lantern spirit with a warm glowing grin and little vine arms")
add("sandman", "The Sandman", "DK", "boss", 5, "m", ["light", "sword", "wind"], "humanoid", ("#3a4a8a", "#e8d080", "#2b1d0e", "#ffffff"),
    [["Sleep Sand", "status", None, 0, "all", {"st": "sleep", "ch": .5}], ["Dream Umbrella", "wall", "def", 1.4], ["Nightcap", "heal", None, .2]], {"boss": True, "night": True},
    "The bringer of sleep in European folklore, who sprinkles sand in children's eyes. Hans Christian Andersen named him Ole Lukøje, Ole Close-Eyes, and gave him an umbrella of dreams.",
    "a soft-smiling little old man in a starry blue nightgown and nightcap holding a dream umbrella and a pouch of glittering sand")
add("cupid", "Cupid", "IT", "boss", 5, "m", ["dark", "axe", "ice"], "humanoid", ("#f0c0c8", "#e8d070", "#2b1d0e", "#ffffff"),
    [["Golden Arrow", "status", None, 0, None, {"st": "charm", "ch": .55}], ["Heart Shot", "hit", None, 1.4], ["Flutter", "buff", "spd", 1.5]], {"boss": True, "only": [(2, 1, 2, 20)]},
    "The winged child of Roman myth whose golden arrows make people fall in love. The Greeks called him Eros.",
    "a cherubic winged child with curly hair, a small golden bow and heart-tipped arrows, among pink clouds")

# ---------------- The Americas ----------------
add("alebrije", "Alebrije", "MX", "town", 3, "m", ["water", "spear"], "dragon", ("#e05a9a", "#3ab0e0", "#2b1d0e", "#f0e040"),
    [["Colour Burst", "magic", "light", 1.0, "all"], ["Dream Shape", "buff", "atk", 1.4]], {"boost": [(10, 25, 11, 5)]},
    "A brightly painted fantasy creature of Mexican folk art, part lion, part dragon, part anything. Pedro Linares first saw them in a fever dream in 1936.",
    "a wildly colourful hand-painted folk-art creature, part jaguar part dragon with wings, covered in dots and stripes")
add("alux", "Alux", "MX", "wild", 1, "p", ["light", "axe"], "humanoid", ("#9a7a4a", "#5aa05a", "#2b1d0e", "#fff1d0"),
    [["Field Guard", "wall", "def", 1.3], ["Pebble Toss", "hit", None, .8, "all"]], {},
    "Little spirits of Maya folklore in Yucatán who guard fields and forests. Farmers build them tiny houses and leave offerings, and the aluxes keep the crops safe.",
    "a knee-high Maya field spirit in a woven hat sitting beside a tiny stone house in a cornfield")
add("fresnonc", "Fresno Nightcrawler", "US", "town", 1, "m", ["light", "sword"], "ghost", ("#f0f0f8", "#c0c8d8", "#2b2a3a", "#ffffff"),
    [["Long Stride", "hit", None, 1.2], ["Camera Glitch", "status", None, 0, None, {"st": "blind", "ch": .5}]], {"night": True, "rumor": True},
    "A pair of walking white legs caught on a security camera in Fresno, California, in 2007. Nobody knows what it is, but it seems in no hurry.",
    "a cute tall white creature that is mostly a pair of long legs with a tiny round head, strolling on a lawn")
add("squonk", "Squonk", "US", "wild", 2, "m", ["fire", "axe"], "blob", ("#c09a7a", "#e8c0b0", "#2b1d0e", "#ffffff"),
    [["Tearful Wail", "status", None, 0, "all", {"st": "slow", "ch": .5}], ["Puddle of Tears", "magic", "water", .9, None, {"st": "soaked", "ch": .8}]], {},
    "A sad, warty creature of Pennsylvania's hemlock forests in old lumberjack tales. It weeps all the time, and when caught it dissolves into a puddle of tears.",
    "a small sad but adorable warty creature with droopy ears and big teary eyes sitting under a hemlock tree")
add("paulbunyan", "Paul Bunyan", "US", "boss", 5, "p", ["fire", "dagger", "wind"], "humanoid", ("#c0392b", "#2f5aa8", "#2b1d0e", "#ffffff"),
    [["Axe Swing", "hit", None, 1.1, "all"], ["Babe's Charge", "hit", None, 1.6], ["Flapjack Feast", "heal", None, .2]], {"boss": True},
    "The giant lumberjack of North American tall tales, with Babe the Blue Ox at his side. Their footprints filled with rain, they say, and became Minnesota's ten thousand lakes.",
    "a giant friendly lumberjack in a red flannel shirt with a huge axe, a big blue ox beside him")
add("caddy", "Caddy", "CA", "sea", 3, "p", ["thunder", "spear"], "serpent", ("#5a7a8a", "#a8c8d0", "#2b1d0e", "#ffffff"),
    [["Neck Whip", "hit", None, 1.4], ["Sea Spray", "status", None, 0, "all", {"st": "soaked", "ch": .8}]], {"rumor": True},
    "Cadborosaurus, a long-necked sea serpent with a horse-like head, reported off British Columbia for over a century. Locals call it Caddy, fondly.",
    "a friendly long-necked sea serpent with a horse-like head and humps rising from a misty bay")
add("menehune", "Menehune", "HI", "wild", 1, "p", ["water", "axe"], "humanoid", ("#9a6a3a", "#5ab0a0", "#2b1d0e", "#fff1d0"),
    [["Stone Chain", "hit", None, .6, None, {"n": 3}], ["Night Build", "wall", "def", 1.3]], {},
    "The little builders of Hawaiian legend, said to finish fishponds and stone walls in a single night. They love bananas and fish.",
    "a cheerful little Hawaiian builder carrying a stone by a fishpond wall, a banana tucked in his belt")
add("pincoya", "Pincoya", "CL", "sea", 3, "m", ["thunder", "axe"], "ghost", ("#3ab0c0", "#e8d0a0", "#1a2a3a", "#ffffff"),
    [["Tide Dance", "magic", "water", .9, "all", {"st": "soaked", "ch": .5}], ["Bounty", "heal", None, .2]], {},
    "A sea spirit of Chiloé in Chile whose dance brings fish to the shore. When she dances facing the sea, the catch will be plentiful.",
    "a joyful sea maiden with long golden hair and a seaweed dress dancing on a rocky shore, fish leaping")
add("ucumar", "Ucumar", "AR", "wild", 3, "p", ["fire", "spear"], "humanoid", ("#6a4a3a", "#a8886a", "#2b1d0e", "#fff1d0"),
    [["Mountain Hug", "hit", None, 1.5], ["Uhu Call", "status", None, 0, "all", {"st": "stun", "ch": .2}]], {"rumor": True},
    "A big hairy wild man of the northern Argentine Andes, the Yeti's cousin in local tales. Listen for its call, 'uhu, uhu', in the hills.",
    "a big shaggy friendly wild man of the Andes carrying a sack of corn on a mountain path")
add("papabois", "Papa Bois", "TT", "boss", 5, "p", ["fire", "axe", "thunder"], "humanoid", ("#6a8a3a", "#8a5a3a", "#2b1d0e", "#fff1d0"),
    [["Horn Call", "status", None, 0, "all", {"st": "slow", "ch": .5}], ["Forest Fury", "hit", None, 1.5], ["Leaf Mend", "heal", None, .2]], {"boss": True},
    "The old keeper of the forest in Trinidad and Tobago, with goat legs, leaves in his beard and a cow-horn to warn the animals of hunters.",
    "a kindly old forest keeper with goat legs, a leafy beard and a curved horn, deer and birds around him")
add("hojarasquin", "Hojarasquín", "CO", "wild", 3, "m", ["fire", "axe"], "tree", ("#5a8a3a", "#a8c870", "#2b1d0e", "#ffffff"),
    [["Leaf Storm", "magic", "wind", 1.0, "all"], ["Moss Cloak", "buff", "def", 1.5]], {},
    "A forest guardian of Colombian folklore covered in leaves and moss, who protects the animals and leads hunters astray.",
    "a tall gentle forest guardian made of leaves and moss with glowing eyes, a little sloth on its shoulder")
add("guije", "Güije", "CU", "water", 1, "p", ["light", "spear"], "humanoid", ("#3a6a5a", "#8ad0b0", "#2b1d0e", "#ffffff"),
    [["Splash Prank", "status", None, 0, None, {"st": "soaked", "ch": .7}], ["Tug", "hit", None, 1.2]], {},
    "Small river imps of Cuban folklore who live in pools under the trees and play tricks on swimmers.",
    "a small grinning river imp with webbed hands peeking out of a lily-covered pool under a ceiba tree")
add("uirapuru", "Uirapuru", "BR", "wild", 2, "m", ["dark", "bow"], "winged", ("#c0703a", "#5aa05a", "#2b1d0e", "#fff1d0"),
    [["Forest Song", "status", None, 0, "all", {"st": "sleep", "ch": .35}], ["Lucky Feather", "buff", "spd", 1.5]], {},
    "A little Amazon bird whose song is so lovely the whole forest falls silent to listen. Its feather is a charm for luck.",
    "a small brown and orange songbird singing on a branch, musical notes and silent listening animals around")

# ---------------- Oceania ----------------
add("minmin", "Min Min Light", "AU", "spirit", 2, "m", ["dark", "dagger"], "ghost", ("#f0f0b0", "#a0e8f0", "#2b3a4a", "#ffffff"),
    [["Follow Glow", "magic", "light", 1.1], ["Drift Away", "buff", "spd", 1.6]], {"night": True, "rumor": True},
    "Glowing lights that follow travellers across outback Queensland. Stockmen have told of them since the early 1900s, and they still slip away when chased.",
    "a playful floating ball of soft white-blue light with a faint smile over red outback dirt")
add("hokioi", "Hōkioi", "NZ", "wild", 4, "p", ["thunder", "bow"], "winged", ("#5a4a3a", "#c0a070", "#e8a030", "#ffffff"),
    [["Great Talon", "hit", None, 1.6], ["Sky Shriek", "status", None, 0, "all", {"st": "stun", "ch": .2}]], {},
    "A giant bird of Māori tradition, linked to the long-lost Haast's eagle, the largest eagle that ever lived.",
    "a giant majestic eagle with brown and cream plumage and a red-tipped crest, soaring over native bush")
add("ropen", "Ropen", "PG", "wild", 3, "m", ["dark", "bow"], "winged", ("#3a3a5a", "#f0e080", "#ffd23f", "#ffffff"),
    [["Night Glow", "magic", "light", 1.1], ["Glide", "hit", None, 1.3]], {"night": True, "rumor": True},
    "A glowing flying creature reported over the islands of Papua New Guinea at night. Some say it is a giant bat; others say something older.",
    "a gentle glowing long-tailed flying creature with soft yellow light along its wings over a moonlit island")
add("veli", "Veli", "FJ", "wild", 1, "m", ["fire", "axe"], "humanoid", ("#7a5a3a", "#5ab07a", "#2b1d0e", "#fff1d0"),
    [["Forest Blessing", "heal", None, .2], ["Coconut Bonk", "hit", None, 1.1]], {},
    "The little people of Fijian legend, who live deep in the forest and bless those who respect it.",
    "a tiny forest person with a hibiscus behind the ear holding a coconut in a lush Fijian forest")

# ---------------- Everywhere ----------------
add("unicorn", "Unicorn", "", "wild", 4, "m", ["dark", "axe"], "beast", ("#f8f8ff", "#e8c0f0", "#2b3a5a", "#ffffff"),
    [["Healing Horn", "heal", None, .25], ["Radiant Charge", "magic", "light", 1.3]], {},
    "A white horse with a single spiralling horn, said to cure poison with a touch. It is Scotland's national animal, and tales of one-horned beasts reach back to ancient India.",
    "a white unicorn with a pearly spiralled horn and a pastel rainbow mane in a flower meadow")
add("toothfairy", "Tooth Fairy", "US", "boss", 5, "m", ["dark", "axe", "earth"], "ghost", ("#e8e0f8", "#9ad0f0", "#2b3a5a", "#ffffff"),
    [["Tooth Sparkle", "magic", "light", 1.2], ["Pillow Dust", "status", None, 0, "all", {"st": "sleep", "ch": .4}], ["Coin Swap", "steal", None, 0]], {"boss": True, "night": True},
    "The fairy who swaps a lost tooth under the pillow for a coin, from tales told in America and Britain for over a hundred years.",
    "a tiny sparkling fairy in a nightgown with a wand, a big silver coin and a little tooth, over a pillow")

