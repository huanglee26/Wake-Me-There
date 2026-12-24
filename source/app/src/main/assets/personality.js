"use strict";
/* v0.53: recruit personalities. Each adventurer has one personality, fitted to their story. It gives a small battle Trait
   (about 3 to 5%), shapes what they say in battle (speech bubbles), and shapes how they chat when you meet them roaming the world:
   about the ground they stand on, the hour, the live weather, the season, the local food and your adventure. */

var PERSONA = {
  brave: {name: "Brave", trait: "ATK +5% below half HP"},
  cheerful: {name: "Cheerful", trait: "Party SPD +3%"},
  stoic: {name: "Stoic", trait: "Damage taken −4%"},
  grumpy: {name: "Grumpy", trait: "5% chance to counter physical hits"},
  shy: {name: "Shy", trait: "Evades 5% of physical hits; foes target them less"},
  cocky: {name: "Cocky", trait: "5% chance of a critical hit; foes target them more"},
  wise: {name: "Wise", trait: "Spells deal 5% more"},
  mischievous: {name: "Mischievous", trait: "Hits may pocket a few Lumens"},
  gentle: {name: "Gentle", trait: "Heals restore 2% more"},
  hothead: {name: "Hot-headed", trait: "Fire damage +5%, DEF −3%"}
};
var PERSONA_OF = {brom: "brave", aveline: "brave", dayang: "brave", lira: "cheerful", pip: "cheerful", rosalind: "cheerful",
  garran: "stoic", morwen: "stoic", sela: "wise", oswin: "wise", tala: "wise", tomas: "gentle", ilse: "gentle", fenna: "gentle",
  hana: "shy", lumi: "shy", cedric: "cocky", vlad: "cocky", sterling: "cocky", hob: "grumpy", jax: "grumpy", bjorn: "grumpy",
  mira: "mischievous", goldie: "mischievous", ruka: "mischievous", kaya: "hothead", kit: "hothead"};
function personaOf(id) {
  id = String(id || ""); if (PERSONA_OF[id]) return PERSONA_OF[id];
  if (!id) return ""; var k = Object.keys(PERSONA), h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; // soul champions: a steady pick
  return k[h % k.length];
}
function personaLabel(id) { var p = PERSONA[personaOf(id)]; return p ? p.name : ""; }

// ---------- what they say ----------
// {food} local food · {lv} your level · {temp} temperature · {season} the season · {mission} their contract · {storm} the severe weather's name
var PL = {
  brave: {
    hi: ["Well met, friend!", "Ho there! The road's better with company."],
    road: ["A good road. Roads lead to adventures.", "Stay on the road, and keep your eyes open."],
    open: ["Open ground. Nowhere for a monster to hide. Good.", "Wide fields like this make my blood sing."],
    forest: ["The trees are thick here. Stay close behind me.", "Forests hide danger. Lucky for us, I don't scare."],
    water: ["The water's calm. For now.", "I'd swim it if I had to. Don't tell anyone I can't."],
    town: ["A town! Folk here sleep sound because people like us walk the roads.", "I'll guard the gate while you shop."],
    dungeon: ["I can feel a dungeon nearby. Shall we?", "There's a dungeon close. My sword's itching."],
    dawn: ["Up at dawn? A true adventurer!", "First light. The best hour to set out."],
    morning: ["Morning! A fine day for a quest.", "The sun's up and so am I. Let's move."],
    noon: ["High noon. Hold your shield over your head.", "Midday already? We've barely started!"],
    golden: ["The light's turning gold. One more battle before dark?", "Look at that sky. Worth fighting for."],
    night: ["Night monsters are bolder. So am I.", "Keep the torch lit. I'll take first watch."],
    clear: ["Clear skies! Nothing between us and glory.", "Not a cloud. The heavens are on our side."],
    cloudy: ["Grey skies don't slow a hero.", "Clouds rolling in. Good weather for a march."],
    rain: ["A bit of rain never stopped me.", "Rain on my armour. I'll rust before I quit."],
    storm: ["Thunder! Let it roar. I'll roar back.", "Lightning's close. Stand tall, but not too tall."],
    snow: ["Snow! Stamp your feet and keep moving.", "Cold enough to freeze a dragon's breath."],
    fog: ["Can't see ten paces. Stay by my side.", "Fog like this hides ambushes. Shields up."],
    hot: ["Hot as a forge at {temp}°. Drink water, hero.", "This heat tests even me."],
    cold: ["{temp}°! Cold wind, warm heart.", "Brr. Even my sword is shivering."],
    severe: ["{storm}! Brave isn't foolish. Get indoors, friend.", "Even I wait out a {storm}. Stay safe inside."],
    food: ["After a fight, nothing beats {food}.", "I'd cross a dragon's den for a plate of {food}."],
    season: ["The {season} suits a hero.", "Every {season} brings new quests."],
    adv: ["Lv {lv}! You've grown strong.", "You've won {wins} battles. Songs will be sung!"],
    mission: ["Prove yourself and I'll fight beside you. {mission}.", "Show me your mettle: {mission}."],
    start: ["Stand firm! For glory!", "Behind me, everyone!"], trait: ["Not yet! I fight on!", "Pain only makes me stronger!"],
    skill: ["Have at you!", "Take this!"], low: ["Just a scratch!", "I won't fall here!"], ko: ["Keep... fighting...", "Go on without me..."],
    win: ["Victory! As it should be.", "Another battle won!"]
  },
  cheerful: {
    hi: ["Hiii! Oh, it's you! Hello!", "Yay, a friendly face!"],
    road: ["Roads are like ribbons tying towns together!", "I love roads. You never know who you'll meet!"],
    open: ["So much room to run! Race you!", "Look at all this sky!"],
    forest: ["The trees are whispering. I think they like us!", "Ooh, I heard a bird! Or a monster. Probably a bird!"],
    water: ["Splash! Wanna skip stones?", "The water's sparkling! So pretty!"],
    town: ["A town! Let's buy snacks!", "I love towns! So many friends to make!"],
    dungeon: ["A dungeon! Treasure, here we come!", "Ooh, a spooky dungeon nearby. Let's peek!"],
    dawn: ["Good morning, sunshine! Wait, it's barely morning!", "The sky's all pink! Best start ever!"],
    morning: ["Morning! Today's gonna be great!", "Rise and shine, it's adventure time!"],
    noon: ["Lunchtime! It's always lunchtime somewhere!", "Sun's straight up! Shadows are tiny!"],
    golden: ["Everything's glowing gold! Like treasure!", "Sunset soon! Let's watch it together!"],
    night: ["Look, stars! Make a wish!", "Night walks are cosy, aren't they?"],
    clear: ["Sunny day! Perfect!", "Blue sky, happy me!"],
    cloudy: ["That cloud looks like a slime! Hehe.", "Clouds are just sky pillows!"],
    rain: ["Puddles! Jump in with me!", "Rain smells so nice!"],
    storm: ["Eek, thunder! Okay, that one was big!", "Lightning! Let's count to the boom!"],
    snow: ["Snow! Let's build a snow-slime!", "Snowflakes on my nose!"],
    fog: ["It's like walking in a cloud!", "Spooky fog! Hold my hand?"],
    hot: ["{temp}°! I'm melting like ice cream!", "So hot! Let's find shade and something cold!"],
    cold: ["{temp}°! Brrr! Hug for warmth?", "My nose is an icicle!"],
    severe: ["A {storm}? Let's stay in and play cards!", "Indoors, please! A {storm} is no fun at all."],
    food: ["Have you tried the {food} here? So good!", "I could eat {food} every single day!"],
    season: ["It's {season}! My favourite! They're all my favourite!", "Happy {season}!"],
    adv: ["Lv {lv}? Wow, you're amazing!", "{wins} wins! Let's celebrate!"],
    mission: ["Wanna team up? {mission}, then we're besties!", "Oh! If you do this, I'll join you: {mission}!"],
    start: ["Let's do our best!", "We've got this, team!"], trait: ["Go go go, everyone!", "Pick up the pace, friends!"],
    skill: ["Here goes!", "Hiyah!"], low: ["Ow ow ow!", "Still smiling!"], ko: ["Sorry, everyone...", "I'll cheer from here..."],
    win: ["We did it! Yay!", "High five!"]
  },
  stoic: {
    hi: ["...Hm. You.", "Traveller."],
    road: ["The road endures.", "Roads remember every step."],
    open: ["Open ground. Clear sight lines.", "Nothing to hide behind. For them, or for us."],
    forest: ["The forest watches.", "Old trees. Older than kingdoms."],
    water: ["Still water. A still mind.", "The river does not hurry. Neither should we."],
    town: ["People. Noise. I will wait at the gate.", "This town is well defended. Good."],
    dungeon: ["A dungeon lies near. I sense it.", "Below us, something stirs."],
    dawn: ["Dawn. The day begins as all days do.", "First light. I have been awake an hour."],
    morning: ["Morning. Duty calls.", "A clear head for a clear morning."],
    noon: ["Noon. The sun is merciless. So am I.", "Half the day gone. Use the rest well."],
    golden: ["The light fades. Prepare.", "Dusk approaches."],
    night: ["Night. My watch begins.", "The dark holds no fear for the prepared."],
    clear: ["Clear sky.", "No clouds. No excuses."],
    cloudy: ["Overcast. Fitting.", "The clouds gather. Unimportant."],
    rain: ["Rain. It washes away the weak.", "I do not mind the rain."],
    storm: ["Thunder. Noise without meaning.", "The storm tests resolve."],
    snow: ["Snow. Silence.", "The cold sharpens the mind."],
    fog: ["Fog. Trust your ears.", "Unseen foes are still foes."],
    hot: ["{temp}°. Endure.", "Heat is only a feeling."],
    cold: ["{temp}°. Tolerable.", "Cold. It keeps me awake."],
    severe: ["A {storm}. Even stone seeks shelter. Go indoors.", "Wait out the {storm}. Patience is strength."],
    food: ["{food}. Adequate.", "...The {food} here is acceptable. Very acceptable."],
    season: ["{season}. Seasons pass. I remain.", "It is {season}. Nothing more."],
    adv: ["Lv {lv}. You progress.", "{wins} victories. Do not grow proud."],
    mission: ["Earn my blade. {mission}.", "Words mean little. {mission}."],
    start: ["Hold the line.", "..."], trait: ["I do not bend.", "Insufficient."],
    skill: ["Now.", "Fall."], low: ["Not enough.", "I remain standing."], ko: ["...Forgive me.", "My watch... ends."],
    win: ["It is done.", "As expected."]
  },
  grumpy: {
    hi: ["What do you want?", "Oh. It's you. Fine."],
    road: ["Roads. Hard on the knees.", "Who builds a road this bumpy?"],
    open: ["Too much sky. Makes me nervous.", "Nothing out here but wind and complaints. Mine."],
    forest: ["Trees. Roots. Bugs. Wonderful.", "If one more branch hits my face..."],
    water: ["Water. Rusts everything I own.", "Don't splash me."],
    town: ["Towns. Loud. Overpriced.", "Shops charge too much. Always have."],
    dungeon: ["A dungeon. Of course there's a dungeon.", "Dark, damp, full of monsters. My favourite. Not."],
    dawn: ["Too early. Way too early.", "Who wakes up at dawn? You, apparently."],
    morning: ["Morning. Haven't had my tea.", "Don't talk to me before noon."],
    noon: ["Noon. Hot and hungry.", "Lunch better be good."],
    golden: ["Sun's setting. Finally.", "Day's nearly over. Good riddance."],
    night: ["Night. Can't see a thing.", "Should be in bed. So should you."],
    clear: ["Too sunny. Squinting gives me a headache.", "Clear sky. Means it'll be hot. Great."],
    cloudy: ["Grey. Matches my mood.", "Clouds. At least it's not sunny."],
    rain: ["Rain. Soaked to the boots. Again.", "Of course it's raining."],
    storm: ["Thunder. Can't hear myself grumble.", "Lightning. Stand away from me, I'm made of metal."],
    snow: ["Snow. Cold feet, cold hands, cold everything.", "Who ordered snow? Not me."],
    fog: ["Fog. Walked into a tree already.", "Can't see. Don't like it."],
    hot: ["{temp}°. Ridiculous.", "Too hot to work, too hot to fight."],
    cold: ["{temp}°. My joints hate this.", "Freezing. Typical."],
    severe: ["A {storm}. Inside. Now. Don't argue.", "I'm not going out in a {storm}, and neither are you."],
    food: ["The {food} here? ...Fine, it's good. Don't tell anyone.", "Only thing worth this trip is the {food}."],
    season: ["{season}. Every year, same thing.", "Don't like {season}. Don't like any season."],
    adv: ["Lv {lv}. Hmph. Not bad.", "{wins} wins. Still sloppy footwork."],
    mission: ["Want my help? {mission}. Then we'll talk.", "{mission}. No shortcuts."],
    start: ["Let's get this over with.", "Ugh. Monsters."], trait: ["Hit me? Hit you back!", "Bad idea, pal."],
    skill: ["Hmph!", "Out of my way!"], low: ["That hurt, you know.", "Ow. Rude."], ko: ["Knew this would happen...", "Ugh..."],
    win: ["Done. Can I go home?", "Hmph. Easy."]
  },
  shy: {
    hi: ["Oh! H-hello...", "Um... hi. Sorry. Hi."],
    road: ["Lots of people use this road... I'll walk at the edge.", "The road's nice. Quiet, at least right now."],
    open: ["So open... everyone can see me.", "I'd feel better near some trees."],
    forest: ["The forest is nice. Nobody stares.", "I like the trees. They don't talk much."],
    water: ["The water's pretty... I like listening to it.", "Maybe we could sit by the water. If you want."],
    town: ["T-too many people...", "I'll wait here. You go ahead."],
    dungeon: ["A dungeon nearby... I'll be brave. Probably.", "Um, there's a dungeon. If you're going... I'll come."],
    dawn: ["It's so quiet at dawn. I like it.", "Nobody's awake yet. It's nice."],
    morning: ["G-good morning.", "The morning light is soft. Like a blanket."],
    noon: ["So bright... I'll stand in the shade.", "It's lunchtime... did you eat?"],
    golden: ["The sunset is beautiful... sorry, I said that out loud.", "Golden light makes everything gentle."],
    night: ["The stars are out... they don't mind if I stare.", "Night is calm. I'm less nervous at night."],
    clear: ["It's a nice day... isn't it?", "The sky is so blue."],
    cloudy: ["Clouds... they're kind of cosy.", "Cloudy days are calm. I like them."],
    rain: ["I like the sound of rain... sorry, is that weird?", "Rain means fewer people outside..."],
    storm: ["Th-thunder! S-sorry, I jumped.", "I don't like lightning..."],
    snow: ["Snow makes everything quiet.", "Snowflakes are all different. Like people."],
    fog: ["Fog's nice. Nobody can see me.", "In the fog, I don't feel watched."],
    hot: ["{temp}°... I'm wilting.", "So warm... do you have water?"],
    cold: ["{temp}°... I should've brought a scarf.", "C-cold..."],
    severe: ["A {storm}... please stay somewhere safe.", "Um... the {storm} is scary. Let's both go inside."],
    food: ["I-I found a stall with {food}... want some?", "{food} is my comfort food... is that silly?"],
    season: ["It's {season}... it feels gentle.", "I like {season}. Quietly."],
    adv: ["Lv {lv}... you're really strong.", "{wins} wins... I'm proud of you. Um. Sorry."],
    mission: ["If... if you {mission}... maybe I could join you?", "Um, {mission}... then I'd like to come along."],
    start: ["I-I'll try my best!", "Please be gentle..."], trait: ["Eep! Missed me!", "Oh! I dodged!"],
    skill: ["H-here!", "Sorry!"], low: ["It hurts...", "I'm okay... I think."], ko: ["S-sorry...", "I tried..."],
    win: ["We won? We won!", "I... I helped, right?"]
  },
  cocky: {
    hi: ["Oh, look who it is. A fan?", "Ah, you've come to see me. Naturally."],
    road: ["A road. They should name it after me.", "I walk roads like a parade."],
    open: ["Open ground. Room for my audience.", "Wide open. Perfect for showing off."],
    forest: ["Even the trees bow to me. Watch.", "Monsters hide in forests. From me, mostly."],
    water: ["My reflection looks fantastic today.", "The water's lucky to reflect me."],
    town: ["They'll want autographs. Form a queue.", "This town's never seen style like mine."],
    dungeon: ["A dungeon? I'll clear it before breakfast.", "Point me at the dungeon. Watch and learn."],
    dawn: ["Dawn? I look good at any hour.", "Early start? I was born ready."],
    morning: ["Morning. Admire me while the light's good.", "A fine morning for being magnificent."],
    noon: ["Noon. The sun's jealous of me.", "Even at noon I'm the brightest thing here."],
    golden: ["Golden hour. My best light.", "The sunset's trying to outshine me. Cute."],
    night: ["Night. The stars come out to see me.", "Darkness can't dim this."],
    clear: ["Clear skies. Nothing hides my brilliance.", "Perfect weather for a perfect me."],
    cloudy: ["Clouds? I'll be the sunshine.", "Grey day. Good thing I'm here."],
    rain: ["Rain? Ruins the hair. Still gorgeous.", "Even soaked, I'm stylish."],
    storm: ["Thunder? Sounds like applause.", "Lightning wishes it had my speed."],
    snow: ["Snow. A white carpet for my entrance.", "Cold? I'm too cool to notice."],
    fog: ["Fog. Now they can't see me coming. Pity.", "Hidden in fog? A waste of my looks."],
    hot: ["{temp}°. Hot, like me.", "This heat? I've been called hotter."],
    cold: ["{temp}°. I'm cool, so I fit right in.", "Cold, but I still look warm."],
    severe: ["A {storm}. Even I take a break. Inside, quickly.", "A {storm}? Stay in. Wait for me there."],
    food: ["The {food} here is almost as good as me.", "I only eat the finest {food}. Obviously."],
    season: ["{season}? My season. They all are.", "Every {season} needs a star. Hello."],
    adv: ["Lv {lv}? Not bad. Not me, but not bad.", "{wins} wins. I'd have doubled it."],
    mission: ["Want me on your team? Earn it. {mission}.", "Do this and I'm yours: {mission}. You're welcome."],
    start: ["Watch closely. You'll learn something.", "Let's give them a show!"], trait: ["Critical! Of course.", "Too easy!"],
    skill: ["Behold!", "Try to keep up!"], low: ["Not the face!", "A lucky shot!"], ko: ["Impossible...", "This never happened..."],
    win: ["Flawless. As always.", "Applause, please."]
  },
  wise: {
    hi: ["Ah, well met. Sit a while.", "Greetings, young one."],
    road: ["Every road was once a footpath someone chose.", "Roads carry stories as well as travellers."],
    open: ["In open ground, the wind tells you much.", "From here, one sees how small we are."],
    forest: ["Forests are libraries written in roots.", "Listen. The forest is older than any book."],
    water: ["Water takes the shape of what holds it. A lesson.", "Rivers are patient teachers."],
    town: ["Towns gather knowledge, and gossip.", "Every town has a scholar. And a liar."],
    dungeon: ["A dungeon lies close. The old magic pools there.", "Dungeons are memories the earth keeps."],
    dawn: ["Dawn: the hour between dreams and deeds.", "Early light is honest light."],
    morning: ["Morning. The mind is clearest now.", "A good morning for study, or a walk."],
    noon: ["Noon. Even shadows rest.", "The sun at its height. All things peak, then fall."],
    golden: ["The golden hour. Reflect on the day.", "As the light softens, so should we."],
    night: ["The stars were mapped long before us.", "Night is when the old spells stir."],
    clear: ["A clear sky. Light magic flows strongly.", "Clear weather. Clear thoughts."],
    cloudy: ["Clouds soften the sun. Not all cover is bad.", "An overcast sky. Neither bright nor dark."],
    rain: ["Rain feeds the land. Thunder magic grows.", "Water from the sky. The oldest gift."],
    storm: ["Storms charge the air. Thunder spells strike harder.", "Respect the storm. It answers to no one."],
    snow: ["Snow: water at rest. Ice magic sharpens.", "Each flake falls alone, yet they cover the world together."],
    fog: ["Fog blurs the eye, not the mind.", "In fog, trust what you know, not what you see."],
    hot: ["{temp}°. Fire spells burn fiercer today.", "Heat like this is a teacher of patience."],
    cold: ["{temp}°. Ice magic thrives. Keep warm.", "Cold air carries sound far. Listen."],
    severe: ["A {storm} brings real danger. The wise stay indoors.", "Shelter from the {storm}. Knowledge waits; lives do not."],
    food: ["The {food} here tells the story of its people.", "A wise traveller always tries the {food}."],
    season: ["{season}: the world turns, and so must we.", "Each {season} has its own lessons."],
    adv: ["Lv {lv}. Strength grows with every step.", "{wins} victories. And how many lessons?"],
    mission: ["A test of character: {mission}.", "Show me wisdom in action. {mission}."],
    start: ["Think before you strike.", "Mind their weak points."], trait: ["Knowledge is power.", "The spell runs true."],
    skill: ["By the old words!", "Hear me!"], low: ["Hm. A setback.", "Steady..."], ko: ["Learn from this...", "My lesson ends..."],
    win: ["Well reasoned, everyone.", "A sound victory."]
  },
  mischievous: {
    hi: ["Psst! Over here! Hehe.", "Oh! Didn't see you there. Or did I?"],
    road: ["Roads are great. Lots of pockets passing by.", "I know a shortcut. Probably."],
    open: ["Nowhere to hide! Good thing I'm quick.", "Open fields are for running away. Wheee!"],
    forest: ["Forests are perfect for hide and seek!", "I hid a coin under a tree here once. Which tree..."],
    water: ["Bet I can splash you from here.", "Fish are terrible at keeping secrets."],
    town: ["Ooh, a town. Full of shiny things.", "Stay close and keep an eye on your coins. Hehe."],
    dungeon: ["A dungeon! Unlocked chests, here I come.", "Dungeons mean treasure. Treasure means me."],
    dawn: ["Dawn! Everyone's asleep. Opportunities!", "Up early to beat the crowds. Of pockets."],
    morning: ["Morning! What mischief today?", "The early thief catches the coin."],
    noon: ["Noon. Everyone's at lunch. Hehe.", "Lunch? Already ate yours. Kidding! Mostly."],
    golden: ["Golden light! Like gold coins!", "Sunset. Perfect sneaking light."],
    night: ["Night! My favourite time.", "In the dark, nobody sees me. That's the point."],
    clear: ["Sunny! Shiny things sparkle more.", "Too bright to sneak. Boo."],
    cloudy: ["Cloudy. Shadows everywhere. Nice.", "Clouds are hiding the sun. I respect that."],
    rain: ["Rain! Everyone runs inside. Hehe.", "Rain covers footsteps. Very handy."],
    storm: ["Thunder! Great cover for sneaking.", "Lightning shows where everyone is. Rude."],
    snow: ["Snow shows footprints. Worst weather for me.", "Snowball ambush! Duck!"],
    fog: ["Fog! Best weather ever!", "Can't see me? Exactly!"],
    hot: ["{temp}°. Too hot to run. Too hot to sneak.", "So hot even my mischief is sweating."],
    cold: ["{temp}°. Cold fingers are clumsy fingers.", "Brr. Lend me your coat? I'll give it back. Maybe."],
    severe: ["A {storm}? Even I'm staying in. Go on, inside!", "No pranks in a {storm}. Stay safe, okay?"],
    food: ["I may have borrowed some {food}. Want a bite?", "Best {food} in town? I know a back door."],
    season: ["{season}! New pockets, new tricks.", "{season} is great for sneaking. Every season is."],
    adv: ["Lv {lv}! Strong enough to catch me yet?", "{wins} wins? I counted. Twice."],
    mission: ["I'll join you, for a price: {mission}.", "Hehe. {mission}, and I'm all yours."],
    start: ["Let's make some trouble!", "Hehe, this'll be fun."], trait: ["Ooh, shiny!", "Finders keepers!"],
    skill: ["Surprise!", "Gotcha!"], low: ["Hey, no fair!", "Okay, ow."], ko: ["Caught me...", "Not my best trick..."],
    win: ["Easy pickings!", "Hehe, that went well."]
  },
  gentle: {
    hi: ["Oh, hello, dear. Are you well?", "Welcome, friend. Rest a little."],
    road: ["Mind your step on the road, dear.", "This road leads home for someone."],
    open: ["Such a peaceful field.", "The grass is soft here. A good place to rest."],
    forest: ["The forest is full of healing herbs.", "Breathe deep. The trees are kind."],
    water: ["Clean water is a blessing.", "Sit by the water and let your worries float away."],
    town: ["Such kind folk in this town.", "Let's see if anyone here needs help."],
    dungeon: ["A dungeon near... please be careful.", "If you go below, I'll keep you healed."],
    dawn: ["Dawn already. Did you sleep, dear?", "A gentle start to the day."],
    morning: ["Good morning. Have you eaten?", "The morning air is good for the heart."],
    noon: ["It's noon. Take a break, dear.", "The sun's strong. Rest in the shade."],
    golden: ["What a lovely evening light.", "Evening's coming. Let's head somewhere safe."],
    night: ["It's late. Don't push yourself.", "The night is calm. Sleep well tonight."],
    clear: ["A beautiful clear day.", "Sunshine is good for the soul."],
    cloudy: ["Cloudy, but still pleasant.", "A soft grey sky. Very restful."],
    rain: ["Rain for the gardens. Keep dry, dear.", "Take my cloak, you'll catch a chill."],
    storm: ["Thunder... let's find a roof, shall we?", "Storms pass. Stay safe until it does."],
    snow: ["Snow! Wrap up warm, dear.", "Lovely snow. Mind the ice."],
    fog: ["Stay close in this fog, dear.", "Fog makes the world feel quiet and safe."],
    hot: ["{temp}°. Please drink some water.", "So warm today. Rest in the shade, dear."],
    cold: ["{temp}°. Are you warm enough?", "Cold today. I brought an extra scarf."],
    severe: ["A {storm}! Please go inside, dear. I'll worry otherwise.", "Stay sheltered until the {storm} passes. Promise me."],
    food: ["Have some {food}. You look hungry.", "Warm {food} heals the heart."],
    season: ["{season} is a blessing in its own way.", "I hope you're enjoying the {season}."],
    adv: ["Lv {lv}. You've worked so hard.", "{wins} battles... are you hurt anywhere?"],
    mission: ["I'd gladly help you. Only {mission}.", "If you {mission}, I'll come and look after you."],
    start: ["I'll keep everyone safe.", "Be careful, everyone."], trait: ["There, there. All better.", "A little extra care."],
    skill: ["Please, heal!", "Be well!"], low: ["I'm fine, don't worry.", "Just a little hurt..."], ko: ["Stay safe, everyone...", "I'm sorry..."],
    win: ["Is everyone all right?", "Thank goodness."]
  },
  hothead: {
    hi: ["Hey! You! Fight me! Kidding. Unless?", "Finally, someone interesting!"],
    road: ["Roads are boring. Where are the monsters?", "Let's run it! Last one there's a slime!"],
    open: ["Open ground! Room to swing!", "Come out, monsters! I'm right here!"],
    forest: ["Forests are full of ambushes. Bring them on!", "If something jumps out, it's mine!"],
    water: ["Water. Puts out fires. Don't like it.", "Bet I could boil this lake if I got angry enough."],
    town: ["Towns are too quiet. Let's go hunt.", "Is there an arena here? There should be."],
    dungeon: ["A dungeon! Finally, some action!", "Let's smash that dungeon wide open!"],
    dawn: ["Dawn! Perfect time for a fight!", "Up early to beat the monsters. Literally."],
    morning: ["Morning! I already fought three slimes.", "Breakfast, then battle!"],
    noon: ["Noon! Peak fighting hours!", "The sun's blazing. So am I!"],
    golden: ["Sunset's the colour of fire! Love it!", "One more fight before dark!"],
    night: ["Night monsters! The tough ones!", "Can't sleep. Too fired up."],
    clear: ["Sunny! Fire magic loves this!", "Clear skies, clear target!"],
    cloudy: ["Clouds. Boring.", "Grey sky. I'll brighten it with a fireball."],
    rain: ["Rain! Ugh! My fire!", "Stupid rain. Fizzles my flames."],
    storm: ["Thunder! Now THAT'S my kind of weather!", "Storms are loud and angry. Like me!"],
    snow: ["Snow? I'll melt it!", "Cold? Not near me."],
    fog: ["Fog! Can't see what to punch!", "Show yourselves, cowards!"],
    hot: ["{temp}°! Now we're talking!", "This heat? Feels like home!"],
    cold: ["{temp}°! I'll warm us up. With fire.", "Cold just makes me angrier."],
    severe: ["A {storm}?! Can't punch weather. Get inside!", "Fine! I'll wait out the {storm}. Inside. You too!"],
    food: ["{food}! Extra spicy!", "Fighting makes me starving. Where's the {food}?"],
    season: ["{season}! Hot season or not, I'm burning!", "Who cares about {season}? Let's fight!"],
    adv: ["Lv {lv}? Spar with me!", "{wins} wins? I'd have made it {wins2}!"],
    mission: ["Want me in your party? {mission}! Go, go!", "{mission}! What are you waiting for?!"],
    start: ["Let's GO!", "Burn them down!"], trait: ["Burn!", "Feel the heat!"],
    skill: ["Rraaah!", "Take that!"], low: ["Is that all?!", "Just getting warmed up!"], ko: ["Not... done...", "Rematch... later..."],
    win: ["HA! Next!", "Too easy! More!"]
  }
};

// ---------- the world around them: food by region, season, place, weather ----------
function personaFoods(lat, lon) {
  var m = new Date().getMonth(), d = new Date().getDate(), out;
  var inb = function (a, b, c, e) { return lat >= a && lat <= b && lon >= c && lon <= e; };
  if (inb(4, 21.5, 116, 127)) {
    out = ["adobo", "sinigang", "pancit", "taho", "lechon", "halo-halo"];
    if (inb(12.5, 14.3, 122.5, 124.6)) out = out.concat(["Bicol Express", "laing", "pili nut candy"]);
    if (m === 11 && d >= 16) out = ["puto bumbong", "bibingka", "hamon", "queso de bola"]; // Simbang Gabi and Noche Buena season
    else if (m === 11 || m === 0 && d <= 6) out = out.concat(["bibingka", "puto bumbong"]);
  } else if (inb(30, 46, 129, 146)) out = ["ramen", "onigiri", "takoyaki", "mochi"];
  else if (inb(33, 39, 124, 130)) out = ["tteokbokki", "kimchi stew", "hotteok"];
  else if (inb(18, 54, 73, 135)) out = ["dumplings", "baozi", "congee", "noodles"];
  else if (inb(-11, 24, 92, 141)) out = ["satay", "nasi goreng", "mango sticky rice", "pho"];
  else if (inb(6, 36, 68, 92)) out = ["masala chai", "samosas", "biryani"];
  else if (inb(12, 42, 34, 63)) out = ["falafel", "shawarma", "baklava"];
  else if (inb(35, 71, -11, 40)) out = ["fresh bread", "hearty stew", "pastries", "cheese"];
  else if (inb(-35, 37, -18, 52)) out = ["jollof rice", "fried plantains", "tagine"];
  else if (inb(15, 72, -170, -52)) out = ["pancakes", "tacos", "apple pie"];
  else if (inb(-56, 13, -82, -34)) out = ["empanadas", "arepas", "açaí bowls"];
  else if (inb(-48, -10, 110, 180)) out = ["meat pies", "pavlova", "fish and chips"];
  else out = ["travel bread", "hot soup"];
  var t = window.WX && WX.temp;
  if ((window.WX && /rain|storm|snow/.test(WX.kind || "")) || (t != null && t < 14)) out = out.concat(["a hot bowl of soup"]);
  if (t != null && t >= 32) out = out.concat(lat >= 4 && lat <= 21.5 && lon >= 116 && lon <= 127 ? ["halo-halo", "buko juice"] : ["something ice-cold"]);
  return out;
}
function personaPlace(o) {
  var near = function (arr, m) { return (arr || []).some(function (x) { return x && x.lat != null && metresApart(o, x) < m; }); };
  if (window.WD && near(WD.duns, 500)) return "dungeon";
  if (window.WD && near(WD.shops, 400)) return "town";
  var g = window.WD && WD.ground; return g === "road" || g === "forest" || g === "water" ? g : "open";
}
function personaWeather() {
  if (!window.WX || !WX.kind) return "";
  if (WX.sev && window.WX_SEV && WX_SEV[WX.sev] && WX.sev !== "heat" && WX.sev !== "freeze") return "severe";
  if (WX.temp != null && WX.temp >= 33) return "hot";
  if (WX.temp != null && WX.temp <= 5) return "cold";
  return ({clear: "clear", cloudy: "cloudy", rain: "rain", storm: "storm", snow: "snow", fog: "fog"})[WX.kind] || "";
}
function personaFill(s, id) {
  var h = (G.st && G.st.hero) || {}, o = worldOrigin() || {}, foods = personaFoods(o.lat || 14, o.lon || 121), rs = (G.st && G.st.recruits || {})[id] || {};
  var sea = typeof wxSeason === "function" ? wxSeason().name.toLowerCase() : "season";
  return s.replace(/\{food\}/g, foods[Math.floor(Math.random() * foods.length)]).replace(/\{lv\}/g, h.lv || 1).replace(/\{wins2\}/g, (h.wins || 0) * 2).replace(/\{wins\}/g, h.wins || 0)
    .replace(/\{temp\}/g, window.WX && WX.temp != null ? Math.round(WX.temp) : "?").replace(/\{season\}/g, sea)
    .replace(/\{storm\}/g, typeof wxSevName === "function" && wxSevName() ? wxSevName().toLowerCase() : "storm")
    .replace(/\{mission\}/g, rs.mission ? rs.mission.charAt(0).toLowerCase() + rs.mission.slice(1) + (rs.need ? " (" + Number(rs.n || 0).toLocaleString() + " of " + Number(rs.need).toLocaleString() + ")" : "") : "walk with me a while");
}
function personaPick(arr) { return arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : ""; }
/** One line for a roaming chat: severe weather comes first (safety), then a mix of place, hour, weather, food, season and your adventure. */
function personaChat(id, topic) {
  var L = PL[personaOf(id)] || PL.cheerful, o = worldOrigin();
  var wx = personaWeather(), per = typeof todPeriod === "function" ? todPeriod() : "noon";
  var topics = {place: function () { return personaPick(L[o ? personaPlace(o) : "open"]); }, time: function () { return personaPick(L[per]); },
    weather: function () { return personaPick(L[wx || "clear"]); }, food: function () { return personaPick(L.food); },
    season: function () { return personaPick(L.season); },
    adv: function () { var w = ((G.st && G.st.hero) || {}).wins || 0; return personaPick(w < 5 ? L.adv.filter(function (x) { return x.indexOf("{wins") < 0; }) : L.adv); }}; // no "0 wins" talk
  if (!topic) topic = wx === "severe" ? "weather" : personaPick(Object.keys(topics));
  var tx = personaFill(topics[topic](), id);
  return {topic: topic, text: tx.charAt(0).toUpperCase() + tx.slice(1)};
}

// ---------- meeting them on the map ----------
var PCHAT = {last: ""};
(function () {
  if (typeof worldTap !== "function") return;
  var _tap = worldTap;
  worldTap = function (id) {
    if (String(id).indexOf("folk:") !== 0) return _tap.apply(this, arguments);
    var key = String(id).slice(5), q = ((WD.data || {}).folk || []).filter(function (x) { return x.key === key; })[0];
    if (q) folkCard(q);
  };
})();
function folkCard(q) {
  var o = worldOrigin(), card = $("gpop"), box = $("gpopin"); if (!o || !card || !box) return;
  var p = wander({sid: "folk:" + q.key, lat: q.lat, lon: q.lon}, Date.now()), d = Math.round(metresApart(o, p));
  var rs = (G.st.recruits || {})[q.id] || {}, ri = window.RECRUIT && RECRUIT[q.id], pk = personaOf(q.id), P = PERSONA[pk], L = PL[pk] || PL.cheerful;
  var team = (G.st.team || []).map(function (a) { return a.id; }), joined = !!rs.joined;
  box.replaceChildren();
  var r = el("div", "gprow"), t = el("span");
  t.append(el("b", "", q.name), el("small", "", (gcat().jobs[q.job] || {}).name + " · " + P.name + " · " + (d <= 200 ? "Close by" : d + " m away")));
  r.append(srwCanvas(ri ? ri.srw : srwOf(q.look, q.job), "down", 44), t); box.append(r);
  var say = el("p", "folksay"); box.append(say);
  var talk = function (topic) { var c = personaChat(q.id, topic), n = 0; while (c.text === PCHAT.last && n++ < 6) c = personaChat(q.id); PCHAT.last = c.text; say.textContent = "“" + c.text + "”"; };
  var trait = el("small", "folktrait", "Trait · " + P.trait); box.append(trait);
  if (d > 200) { say.textContent = "“" + personaFill(personaPick(L.hi), q.id) + "”"; say.classList.add("far");
    var w = btn("Walk closer to talk (" + d + " m)", function () { toast("Walk within about 200 m"); }, true); w.className = "gbig off"; box.append(w); card.hidden = false; return; }
  say.textContent = "“" + personaFill(personaPick(L.hi), q.id) + " " + personaChat(q.id).text + "”";
  var row = el("div", "folkbtns");
  var tb = btn("Talk", function () { talk(); }); row.append(tb);
  if (!joined) {
    var done = rs.n >= rs.need;
    var rb = btn(done ? "Recruit" : "Contract", function () {
      if (!done) { say.textContent = "“" + personaFill(personaPick(L.mission), q.id) + "”"; return; }
      var g = gcall("recruit", {id: q.id}); if (g.error) return toast(g.error);
      toast(q.name + " joins you!"); say.textContent = "“" + personaFill(personaPick(L.win), q.id) + "”"; rb.disabled = true; rb.className = "off";
    });
    row.append(rb);
  } else { // v0.63: a toggle: join the team, leave it, or (team full) take someone's place
    var cap = G.st.teamCap != null ? G.st.teamCap : 3, inTeam = team.indexOf(q.id) >= 0;
    var setTeam = function (ids, msg) { var g = gcall("team", {ids: ids}); if (g && g.error) return toast(g.error); gstate(); toast(msg); card.hidden = true; worldLoad(true); };
    var jb = btn(inTeam ? "Leave the team" : "Join the team", function () {
      if (inTeam) return setTeam(team.filter(function (x) { return x !== q.id; }), q.name + " leaves the team");
      if (team.length < cap) return setTeam(team.concat([q.id]), q.name + " joins the team");
      var pick = el("div", "folkswap"); pick.append(el("p", "folkswaphead", "The team is full (" + team.length + "/" + cap + "). Who steps out?"));
      (G.st.team || []).forEach(function (a) {
        var sb = btn(a.name || a.id, function () { setTeam(team.map(function (x) { return x === a.id ? q.id : x; }), q.name + " takes " + (a.name || "their") + "'s place"); });
        pick.append(sb);
      });
      var old = box.querySelector(".folkswap"); if (old) old.remove(); box.append(pick);
    });
    row.append(jb);
  }
  box.append(row);
  card.hidden = false;
}

// ---------- battle: Traits and speech bubbles ----------
var PB = {said: {}};
function pU(u) { return u && u.rid ? personaOf(u.rid) : ""; }
function persSay(u, kind, chance) {
  if (!u || !u.rid || (chance != null && Math.random() > chance)) return;
  var k = u.rid + kind, now = Date.now(); if (PB.said[k] && now - PB.said[k] < 7000) return; PB.said[k] = now;
  var L = PL[pU(u)]; if (!L || !L[kind]) return;
  var host = null;
  if (window.RT && RT.units && B && B.rt) { var m = RT.units.filter(function (x) { return x.u === u; })[0]; host = m && m.el; }
  if (!host && typeof spriteOf === "function") host = spriteOf(u);
  if (!host || !host.getBoundingClientRect) return;
  var r = host.getBoundingClientRect(); if (!r.width) return;
  var b = el("div", "pbubble", personaPick(L[kind])); document.body.append(b);
  var x = Math.max(8, Math.min(innerWidth - b.offsetWidth - 8, r.left + r.width / 2 - b.offsetWidth / 2));
  b.style.left = x + "px"; b.style.top = Math.max(6, r.top - b.offsetHeight - 6) + "px";
  setTimeout(function () { b.classList.add("out"); }, 1900); setTimeout(function () { b.remove(); }, 2300);
}
/** The Trait's effect on one hit: a damage multiplier, or 0 for a Shy evade. Used by turn battles (hurt) and real-time battles (rtHit). */
function persHit(src, t, o) {
  o = o || {}; var k = 1, ps = pU(src), pt = pU(t), types = o.types || [];
  if (pt === "shy" && o.phys && src && src.side === "foe" && Math.random() < .05) { persSay(t, "trait"); return 0; }
  if (ps === "brave" && src.hp < src.mhp / 2) { k *= 1.05; persSay(src, "trait", .25); }
  if (ps === "wise" && o.magic) { k *= 1.05; persSay(src, "trait", .12); }
  if (ps === "hothead" && types.indexOf("fire") >= 0) { k *= 1.05; persSay(src, "trait", .2); }
  if (ps === "cocky" && !o.counter && Math.random() < .05) { k *= 1.5; o.pcrit = true; persSay(src, "trait"); }
  if (pt === "stoic") k *= .96;
  if (pt === "hothead") k *= 1.03;
  return k;
}
(function () {
  if (typeof hurt !== "function") return;
  var _hurt = hurt;
  hurt = function (src, t, d, o) {
    o = o || {};
    if (!t || t.hp <= 0) return _hurt.apply(this, arguments);
    var k = (src && src.rid) || (t && t.rid) ? persHit(src, t, o) : 1;
    if (k === 0) { floatTxt(t, "Miss"); return 0; }
    if (o.pcrit) floatTxt(t, "Critical!", "#ffd23f");
    var before = t.hp, dealt = _hurt.call(this, src, t, d * k, o);
    if (pU(src) === "mischievous" && dealt > 0 && B && Math.random() < .06) { var c = 1 + Math.floor(Math.random() * 3); B.stolen = (B.stolen || 0) + c; floatTxt(src, "+" + c + " Lumens", "#ffd23f"); persSay(src, "trait"); }
    if (t.rid && t.hp > 0 && t.hp < t.mhp * .3 && before >= t.mhp * .3) persSay(t, "low");
    if (t.rid && t.hp <= 0 && before > 0) persSay(t, "ko");
    if (pU(t) === "grumpy" && o.phys && !o.counter && t.hp > 0 && src && src.hp > 0 && src.side !== t.side && Math.random() < .05) {
      persSay(t, "trait"); floatTxt(t, "Counter", "#ffd23f");
      _hurt.call(this, t, src, bStat(t, "atk") * 100 / (100 + bStat(src, "def") * 4) * .8, {phys: true, counter: true, types: [t.wtype || "bonk"]});
    }
    return dealt;
  };
})();
// Shy: foes pick them less; Cocky: foes pick them more
(function () {
  if (typeof pickTarget !== "function") return;
  var _pt = pickTarget;
  pickTarget = function (list) {
    var t = _pt.apply(this, arguments);
    if (!list || list.length < 2 || !t || t.side === "foe" || (t.provoke > 0)) return t;
    var cocky = list.filter(function (u) { return pU(u) === "cocky" && u.hp > 0; })[0];
    if (cocky && cocky !== t && Math.random() < .12) return cocky;
    if (pU(t) === "shy" && Math.random() < .2) { var o = list.filter(function (u) { return u !== t && u.hp > 0; }); if (o.length) return o[Math.floor(Math.random() * o.length)]; }
    return t;
  };
})();
// Gentle: heals from them restore 2% more; recruits sometimes call out their skills
(function () {
  if (typeof doAction !== "function") return;
  var _da = doAction;
  doAction = function (u, x, targets) {
    var gentle = pU(u) === "gentle" && x && /heal|cure|revive/.test(x.kind || ""), hp0 = gentle && targets ? targets.map(function (t) { return t.hp; }) : null;
    if (u && u.rid && x && u.side !== "foe") persSay(u, "skill", .18);
    var r = _da.apply(this, arguments);
    if (hp0) targets.forEach(function (t, i) { var g = t.hp - hp0[i]; if (g > 0 && t.hp < t.mhp) { var ex = Math.max(1, Math.round(g * .02)); t.hp = Math.min(t.mhp, t.hp + ex); } });
    if (hp0) persSay(u, "trait", .2);
    return r;
  };
})();
// battle start (Cheerful lifts the party's SPD) and the win
(function () {
  var _bs = battleStart;
  battleStart = function () {
    var r = _bs.apply(this, arguments);
    try {
      PB.said = {};
      var allies = (B && B.party || []).filter(function (u) { return u.rid && u.hp > 0; });
      if (allies.some(function (u) { return pU(u) === "cheerful"; })) B.party.forEach(function (u) { if (u.spd) u.spd = Math.round(u.spd * 1.03 * 100) / 100; });
      var who = allies[Math.floor(Math.random() * allies.length)];
      if (who) setTimeout(function () { persSay(who, pU(who) === "cheerful" && Math.random() < .5 ? "trait" : "start", .75); }, 900);
    } catch (e) {}
    return r;
  };
  var _be = battleEnd;
  battleEnd = function (won) {
    try { if (won && B) { var a = (B.party || []).filter(function (u) { return u.rid && u.hp > 0; }), w = a[Math.floor(Math.random() * a.length)]; if (w) persSay(w, "win", .8); } } catch (e) {}
    return _be.apply(this, arguments);
  };
})();

// ---------- Party: the personality on each recruit ----------
(function () {
  var _pt = partyTab;
  partyTab = function (b, st) {
    _pt.apply(this, arguments);
    try {
      var rs = st.recruits || {};
      // each recruit row ends with its name in a <b>; add the personality under it
      [].forEach.call(b.querySelectorAll(".grow"), function (row) {
        var name = row.querySelector("b"); if (!name) return;
        var id = Object.keys(rs).filter(function (k) { return rs[k].name === name.textContent.split(" · ")[0]; })[0]; if (!id || row.querySelector(".ptag")) return;
        var P = PERSONA[personaOf(id)]; if (!P) return;
        var tg = el("small", "ptag", P.name + " · " + P.trait); name.after(tg);
      });
    } catch (e) {}
  };
})();
