"""Hand-written item list for Hundredfold. build_items.py turns this into items.csv.
Weapons:  Name;rarity;[element;]effect   listed from early floors to late floors.
Rarity: C common, U uncommon, R rare, E epic, M mythic, G golden.
"""
WEAPONS = {
"Sword": """Plain Tom;C;
Waker's Blade;C;
Hayward Falchion;U;+10% damage to beasts
Latchford Militia Sword;U;+4% defense while blocking
Rook's Borrowed Sword;R;Steals 1 to 3 coins per hit
Canyon Saber;U;Bleeds on the third combo hit
Broadleaf;R;Heals 1% health when you fell a tree or an enemy
Lamplighter's Edge;R;Glows brighter near secrets
Ferryman's Fare;R;+20% damage while standing in water
Duelist's Estoc;E;Each parry adds 4% damage, up to 20%
The Second Opinion;E;Every sixth hit strikes again from the other side
Hearthguard;E;+12% damage near a campfire or inside a town
Clockhand;E;Hits on the beat of the clock tower deal 25% more
Gravesong Blade;E;Slain undead stay down for good
Widowmaker's Apology;M;Unique ability, Sorry: undo the last damage you took by dealing it to the target
The Last Word in Swords;M;Unique ability, Full Stop: the target cannot use abilities for 5 seconds
Thirsting Blade;M;Hits give 3 mana, but you regenerate half as fast. Unique ability, Drink Deep: drain mana from everything around you
Honest Steel;M;Never has abilities. Ignores half of armor
Morning, Finally;G;Unique abilities, First Light: a wave of dawn crosses the arena. New Day: reset every cooldown once per fight""",
"Greatsword": """Fence Post;C;
Old Two-Hander;C;
Miller's Regret;R;Sweeps push enemies back
Oxbow Cleaver;U;+10% damage to anything larger than you
Canyon Splitter;U;Heavy hits crack shields
Bogwood Slab;R;Slows whatever it hits
Dwarven Doorstop;R;You cannot be knocked back while charging
The Long Argument;E;Each heavy hit in a row does 8% more
Gatebreaker;E;Double damage to structures and constructs
Tidewall;E;Heavy attacks send a small wave forward
Ashen Verdict;E;Burning enemies take 15% more
Frostgiant's Toothpick;E;Third heavy hit freezes
The Weight of It;M;Never has abilities. Each swing briefly shakes everyone near off balance
Azhrakar's Last Tooth;M;Unique ability, Crownfire: breathe a cone of dragon flame
Hekaton's Letter Opener;M;Unique ability, Hundred Hands: ghostly arms repeat your swing six times
Mountain, Sharpened;M;Unique ability, Landslide: ride a wave of stone across the arena
The Sky's Other Half;G;Unique abilities, Split Heaven: one cut from the clouds to the ground. Hold Up: the next lethal hit on any friend is stopped""",
"Rapier": """Practice Foil;C;
Tailor's Needle;C;
Orchard Pricker;U;+8% attack speed at full health
Courier's Rapier;U;+5% move speed while held
Wasp;R;Hits in a row build a poison sting
Glass Stem;R;+25% damage, but shatters for 10 seconds if you are hit hard
Sparkwire;R;Thrusts arc to a second enemy
Masquerade Pin;E;First hit from behind is always critical
Quill of the Head Librarian;E;Writes on the enemy: each hit adds 1% damage taken
Icicle;E;Thrusts chill, and the fifth one freezes
Hummingbird;E;Dodging within half a second of a hit costs no stamina
Lady Rue's Thorn;E;Parries leave a thorn that bursts after 3 seconds
Sir Bramble's Thorn;E;Hits heal 1% health on thorned enemies
Point Taken;M;Unique ability, Conclusion: every weak point you made goes off at once
The Undefeated's Farewell;M;Unique ability, En Garde: you and one enemy fight alone for 8 seconds
Threadneedle;M;Unique ability, Stitch: sew an enemy to the spot with light
One Clean Line;G;Unique abilities, Straight Through: pierce the whole arena. Perfect Form: every parry window doubles for 10 seconds""",
"Spear": """Sharpened Pole;C;
Boar Spear;C;
Millpond Trident;U;+10% damage to water creatures
Gate Guard's Partisan;U;+6% defense against charges
Shepherd's Long Crook;R;Heavy attack hooks and pulls small enemies
Stilt-Walker;R;+15% jump height
Scorpion Tail;R;Poisons, stacking three times
Whalebone Oath;E;Thrown attacks return faster
Reefheart Trident;E;Hits in rain or water strike twice
Dragoon's Mistake;E;Falling attacks deal 30% more
Stag Antler;E;+12% damage while mounted
Icebreaker Pike;E;Shatters frozen enemies for double
Banner of the Frozen War;E;Allies near you deal 6% more
Emperor Maroval's Trident;M;Unique ability, High Tide: a tall wave carries everyone away from you
The Needle of North;M;Unique ability, Lodestar: thrown spear drags every enemy toward it
Thunderhead's Rod;M;Unique ability, Grounded: plant the spear and lightning strikes it over and over
Pillar of the First Floor;G;Unique abilities, Held Up: the ground rises under you. Never Alone: a spear falls for every living friend""",
"Daggers": """Kitchen Knives;C;
Rusty Pair;C;
Bandit's Apology;U;+10% coins from people
Fishwife's Blades;U;+10% damage to fish and water creatures
Rat Teeth;R;Attacks speed up as enemies near you increase
Moth Wings;R;Silent. Enemies notice you later at night
Card Sharps;R;Every tenth hit has a random element
Spider's Handshake;E;Hits build webbing that slows
Left and Leaving;E;After Shadowstep, your next hit does 30% more
The Prince's Teeth;E;Hits from behind steal a small stat
Icepicks;E;Climb ice walls. Chills on hit
Scissors of the Hand Above;E;Cuts enemy summons free of their master
Smoke and Mirror;E;Dodging leaves a copy for one second
Nobody's Knives;M;Unique ability, Who?: every enemy forgets you exist for 4 seconds
Heartstrings;M;Unique ability, Pull: threads tied by your hits all tighten at once
Thirteen O'Clock;M;Unique ability, Stolen Minute: strike eight times between two seconds
The Count's Errors;G;Unique abilities, Miscount: your next ten hits land twice. Rounding Down: finish any normal enemy under 20%""",
"Sickles and scythe": """Hay Hook;C;
Harvest Sickles;C;
Reedcutter;U;+15% herbs gathered
Marshlight Sickles;U;Glow in the dark. Bleeds last longer
Barrow Scythe;R;+15% damage to undead
Crow's Beak;R;Crows mark enemies you bleed
Vinecutter;R;+20% damage to plants
Pale Harvest;E;Bleeding enemies heal you a little when they die
Tidehook Sickles;E;Pull range +30%
Mooncalf;M;Unique ability, Low Tide: enemies you have hit are all pulled to you
Winter Wheat;E;Sweeps leave frost on the ground
The Scarecrow's Other Arm;E;+25% damage to enemies looking away
Ossuary Hook;E;Each kill adds a bone that orbits and strikes
Queen Ossandra's Season;M;Unique ability, Autumn: every bleed on the field finishes at once
The Moor-Mother's Claw;M;Unique ability, Howl: weaker enemies flee, stronger ones slow
Tithe Collector;M;Unique ability, Final Notice: marks a target. Its death heals the party by a quarter
The End of the Row;G;Unique abilities, All of It: a sweep that circles the arena. Replant: fallen friends rise as flowers, then themselves""",
"Axe and hammer": """Splitting Axe;C;
Tent Mallet;C;
Timberwake Felling Axe;U;+15% wood. Works as an axe tool
Hesta's Spare Hammer;U;+8% armor broken
Slate Maul;R;+20% damage to stone enemies
Greta's Night Shift;R;+15% damage after dark
Butcher of Boars;R;+20% meat from animals
Hammerdeep Pick-Axe;E;Mines while it fights. Hits may drop ore
Anvil on a Stick;E;Charged hits ring and stun twice as long
Kingsoak Hewer;E;Falling trees do double damage to enemies
Volcanic Maul;E;Slams leave a burning crack
Yeti's Knuckle;E;Thrown weapons return faster and freeze
The Quiet Mountain;M;Never has abilities. The hardest-hitting weapon of its level
Smith-Mother's Second Best;M;Unique ability, Reforge: turn a blocked attack into a hammer blow of the same size
Thunderfoot's Tusk;M;Unique ability, Stampede: ghost mammoths run through the arena
Titan's Tack Hammer;M;Unique ability, Tap: a very small tap that does a very large thing
The Hundredth Nail;G;Unique abilities, Hammer Down: nail a boss in place for 3 seconds. Unfinished Work: repeat every ability from the last minute""",
"Shield": """Barrel Lid;C;
Wooden Round;C;
Latchford Buckler;U;+0.02 s parry window
Tower Door;U;+8% defense, slower walking
Fold-Stone Shield;R;+10% defense against thrown things
Turtle's Back;R;Duck behind it to take no damage from the front
Mirror Tray;R;Reflects weak spells
Bramble Shield;E;Attackers bleed
Pavise of the Refuge;E;Plant it to cover two people
Drowned Bell;E;Blocks ring and slow enemies
Sun-Dial;E;Every twelfth block is a free parry
Kiln Lid;E;Blocked fire heals you
Snowplow;E;Charge pushes everything ahead of you
The Shield of the Refuge;M;Unique ability, Behind Me: all damage to friends goes to your shield for 5 seconds
The Gaoler's Door;M;Unique ability, Lock Up: trap an enemy inside for 6 seconds
Doorkeeper's Vow;M;Unique ability, Not Today: nothing may pass the line you draw
The Lid;G;Unique abilities, Closed: the party cannot be hurt for 4 seconds. Opened: release all of it""",
"Bow": """Willow Bow;C;
Hunter's Bow;C;
Fallowell Bow;U;+10% damage from inside a forest
Reedmere Fishing Bow;U;Arrows shot into water can catch fish
Three Sisters;R;Third arrow in a row is always critical
Stormbirch Recurve;R;Arrows arc lightning in rain
Thrush;R;Silent. Birds do not flee
Rootstring;E;Arrows sprout and hold small enemies
Second Sight;E;Weak points glow for you
Magpie's Bow;E;Arrows return to your quiver half the time
Emberstring;E;Full draws set arrows alight
Aurora Bow;E;Arrow element changes with the color of the sky
Swanneck;E;+25% damage to targets below you
Ithrael's Regret;M;Unique ability, The One: a single arrow that cannot be dodged
The Flock;M;Unique ability, Migration: a hundred paper birds follow your aim
Heartwood Bow;M;Unique ability, Grow: an arrow becomes a tree where it lands
What the Wind Said;G;Unique abilities, Whisper: every arrow you ever missed this fight hits now. Everywhere: shoot from ten places at once""",
"Longbow": """Yew Longbow;C;
Watchtower Bow;C;
Gamekeeper's Bow;U;+12% damage to beasts
Cliffside Bow;U;+10% damage from high ground
Patience;R;Each second of stillness adds 5% damage, up to 25%
Heron;R;No slowdown while standing in water
Longmarch;R;+20% arrow speed
Lighthouse Bow;E;Hits light the target up for everyone
Bannerbow;E;Hits rally allies near the target
Glacier's Rib;E;Arrows leave a wall of ice
The Mile;E;No limit to range
Pharaoh's Shadow;E;Arrows cast shadows that pin
Crowfield Longbow;E;Kills send a crow to the next target
Meteor Draw;M;Unique ability, Aim Higher: call a falling star down onto your arrow
The Far Side of Sorry;M;Unique ability, Through: the arrow passes walls
Last Archer's Longbow;M;Unique ability, Horizonfall: the arrow lands one minute later, enormous
Star That Stayed;G;Unique abilities, Constellation: link up to seven targets. Fixed Point: the world turns around your arrow""",
"Crossbow": """Rabbit Popper;C;
Militia Crossbow;C;
Gatekeeper's Arbalest;U;+15% damage to the first target hit
Tinker's Repeater;U;Loads two bolts
Scattershot;R;Fires a cone at close range
Harpooner;R;Bolts reel small targets in
Quarry Bolt-Gun;R;+20% damage to armor
Hornet;E;Bolts turn slightly toward targets
Clockwork Twin;E;Every fourth shot is free
Tarbolt;E;Hits slow and can be set on fire
The Conductor's Ticket;E;Punches holes: each hit on one spot adds 5%
Paperlantern Popper;E;Bolts burst into sparks that blind
Snowed In;E;Snare traps freeze
The Turncoat;M;Unique ability, Change Sides: an enemy fights for you for 8 seconds
Siegebreaker;M;Unique ability, Ram: a bolt the size of a tree
Lady Luck's Crossbow;M;Unique ability, Loaded: roll a die, fire that many rockets
Argument Ender;G;Unique abilities, Period: one bolt, one enormous hole. Rewind: every bolt flies back through the enemy""",
"Staff": """Walking Stick;C;light;
Hedge Wand;C;wind;
Shepherd's Crook;R;wind;Hushed enemies hesitate before attacking you
Candle Staff;U;fire;Lights dark places
Puddle Staff;U;frost;Works better in rain
Kindling;R;fire;Burns spread to one more enemy
Jar of Weather;R;lightning;Rainy days add 15% damage
Lantern on a Pole;R;light;Heals work 10% better
Kilnheart;E;fire;Each fire spell makes the next 8% stronger
Drowned Choirstaff;E;frost;Party mana regeneration +0.3 per second
Mushroom King's Scepter;E;shadow;Weakened enemies may attack each other
Weathervane;E;wind;Movement abilities cost half
Icemirror Rod;E;frost;Frozen enemies reflect your next spell to another
Ossandra's Finger;E;shadow;Raised dead last twice as long
Pyraxis's Matchstick;M;fire;Unique ability, Eruption: the ground becomes a volcano
Karrun's Lightning Rod;M;lightning;Unique ability, Storm's Mouth: you become the cloud
Saint Auriel's Crozier;M;light;Unique ability, Grounded Wings: feathers shield everyone
The Eclipse;M;shadow;Unique ability, Lights Out: enemies cannot see for 6 seconds
Oriel's Lantern;G;light;Unique abilities, Do Not Go Quiet: nobody can die for 5 seconds. Every Color: cast all six elements at once""",
"Magic sword": """Glowworm;C;light;
Hedge Blade;U;wind;
Tinderblade;U;fire;Lights campfires
Voltgrass;E;lightning;Abilities cost 10% less in storms
Rimeknife;R;frost;+15% damage to slowed enemies
Marsh Lantern;R;shadow;Weakened enemies glow
Kite;R;wind;+10% jump height, softer landings
Forgefire;E;fire;Ember Edge lasts 50% longer
Cloudcutter;E;wind;Air slashes travel twice as far
Aurora's Edge;E;frost;Changes the color of its trail with its power
Vesper Blade;E;shadow;+15% damage at night
Bellsteel;E;light;Hits ring. Hushed enemies take 20% more
Storm in a Scabbard;M;lightning;Unique ability, Unsheathe: the longer it was put away, the bigger the bolt
Phoenix Feather Blade;M;fire;Unique ability, From Ashes: explode, then reappear at half health if you fall in the next 5 seconds
The Mirror's Edge;M;frost;Unique ability, Glass Twin: a frozen copy of you fights for 12 seconds
Nightfall, Eventually;M;shadow;Unique ability, Long Dark: night falls on the arena
Oriel's Promise;G;light;Unique abilities, Hold the Sky: a dome nothing can enter for 5 seconds. The Count Comes Right: revive the party once per fight""",
"Instrument": """Tin Whistle;C;Winds;
Washboard;C;Drums;
Back-Porch Banjo;C;Strings;
Goat Horn;C;Brass;
Cowbell;C;Bells;Boars love it
Fipple's Fiddle;U;Strings;+5% party move speed
Market Drum;U;Drums;Prices are 3% better while you play in town
Reed Pipes;U;Winds;Fish bite sooner near you
Dented Bugle;U;Brass;Wakes stunned friends
Goodnight Handbells;U;Bells;Sleeping enemies stay asleep
Swamp Banjo;R;Strings;Fast notes poison
Stormbirch Lute;R;Strings;Perfect notes arc lightning
Conch of the Hundred Isles;R;Brass;Blasts push water
Bone Flute;R;Winds;Undead slow down to listen
Hammerdeep Kettledrum;R;Drums;Shock waves break armor
Copper Trumpet;R;Brass;Third blast in a row is bigger
Honeyfield Kazoo;R;Winds;Calls three angry bees per perfect note
Glass Harp;E;Strings;Perfect notes give a small shield
Tide Drum;E;Drums;Every fourth beat pulls enemies in
Foghorn;E;Brass;Hits everything in front of you, however far
Moorland Pipes;E;Winds;Stirring: party damage +6%
Frostchime;E;Bells;Echoes freeze
Forgeheart Tuba;E;Brass;Fires molten notes
The Host's Violin;E;Strings;Enemies must dance: 10% slower
Clocktower Carillon;E;Bells;Perfect strikes cut party cooldowns by one second
Thunder Drum;E;Drums;Beats call lightning
Gravesong Organ;E;Bells;Slain enemies join the choir
Ten-Thousand String Koto;M;Strings;Unique ability, River: a stream of notes shaped like fish chases your aim
The Drowned Choirbook;M;Winds;Unique ability, Four Voices: four spirits play your last song with you
War Horn of Both Sides;M;Brass;Unique ability, Everyone Up: revive all downed friends at a quarter health
Heartbeat of the Worldserpent;M;Drums;Unique ability, Pulse: the whole floor beats. Enemies stumble on every beat
Latchford's First Bell;M;Bells;Unique ability, It Rings By Itself: echoes repeat every ability used near you
The Song Pym Forgot;G;Strings;Unique abilities, Remember: the party's last 5 seconds happen twice. Not Quiet Yet: every friend's mana and breath refill""",
}
# name | weight | rarity | three-piece bonus | five-piece bonus
SETS = """Traveler's|Light|C|+3% move speed|+5% stamina
Farmhand's|Medium|C|+5% herbs gathered|+5% health
Militia|Heavy|C|+3% defense|Blocking costs 10% less stamina
Shepherd's|Light|U|Animals notice you later|+10% damage to Hushed rams and beasts
Timberwake|Medium|U|+10% wood|Felled trees do 30% more damage
Reedwalker|Light|U|No slowdown in shallow water|Fish bite 15% sooner
Slateback|Heavy|U|+4% defense|Standing still adds 8% defense
Rook's Gang|Light|U|+10% coins from people|Dodging throws dirt that blinds
Barrowguard|Heavy|R|+8% damage to undead|Undead near you slow by 15%
Stormhide|Light|R|+10% lightning damage|Moving fast charges a spark for your next hit
Canyon Rider's|Medium|R|+10% mount speed|Jumping off a mount becomes a slam
Fenwitch|Light|R|+0.4 mana per second|Poisons you apply last 50% longer
Hammerdeep|Heavy|R|+15% ore|Parries break armor
Verdant|Medium|R|Heal slowly in sunlight|Attackers get snared once every 10 seconds
Cinderwalker|Medium|R|Half damage from burning ground|Fire you take charges your next ability
Islander's|Light|R|Swim 20% faster|A small wave follows your dodge
Whitewake|Heavy|R|Immune to slowing cold|Hits chill. Every eighth hit freezes
Emberhold Knight's|Heavy|E|+6% defense, +5% health|Blocking for an ally gives you their buff too
Beekeeper's|Medium|E|Bees never attack you|Getting hit releases three bees
Glassleaf|Light|E|+10% bow and spell damage at full health|First arrow after 3 seconds hidden is critical
Hedge Knight's|Heavy|E|Return 5% of damage|Parries grow thorns that hold the attacker
Sporeling|Light|E|Leave a decoy when you dodge|Spores confuse enemies who hit you
Ferryman's|Medium|E|No fall into deep water ever hurts|Pay 50 coins to cheat a killing blow, once per fight
Moorwolf|Medium|E|+10% damage at night|Kills give a howl: party speed +8%
Drowned Admiral's|Heavy|E|Boats you steer take 20% less damage|A ghost crew fires a cannon with your third heavy hit
Lantern Dancer's|Light|E|+15% dodge distance|Perfect dodges leave a burning lantern
Contractkeeper's|Medium|E|Shops 5% cheaper|Your first death in a fight is billed to your wallet instead
Potter's|Heavy|E|Broken shields reform faster|At half health a clay shell takes the next three hits
Orra's Apprentice|Heavy|E|Fire heals you a little|Your weapon heats up in long fights: up to 15% damage
Snowblind|Light|E|Invisible while still in snow or fog|Leaving hiding slows time briefly
Stonekin|Heavy|E|+8% defense, shorter dash|Immune to being thrown or grabbed
Clockwork|Medium|E|Cooldowns 6% shorter|Every twelfth second your next ability is free
Masked Guest's|Light|E|Enemies choose other targets first|Copy the last ability a boss used on you, weakly
Rat Prince's|Light|E|Pockets: one extra belt pouch|Steal a buff on each hit from behind
Ghostly|Light|M|Pass through small enemies|For 2 seconds after a dodge, nothing can hit you
Marrow|Heavy|M|Undead treat you as one of theirs|Fallen enemies' bones build a wall around you
Prismatic|Medium|M|Every element does 8% more|Each different element you land adds 5%, up to 30%
Featherfall|Light|M|Fall slowly|Landing from height heals friends nearby
Titanbound|Heavy|M|Grow a little with each hit taken|At full size your heavy attacks shake the arena
Wardenslayer's|Medium|M|+8% damage to Wardens|You remember one Warden's move and may use it each fight
Last Lamplighter's|Medium|G|You carry light no darkness can put out|When a friend falls, everyone else becomes far stronger until they are up"""
UNIQUE_ARMOR = """Padded Coat;Chestplate;C;Nothing special
Ironmoor Plate;Chestplate;R;+6% defense
Thornmail of the Hedge Knight;Chestplate;E;Returns 10% of damage, +8% defense. Armor power: returns 50% for 10 seconds
Diver's Harness;Chestplate;E;Double breath. Armor power: an air bubble the party can share
Stormcoat;Chestplate;E;Hits charge you up. Armor power: release it as a shock wave
Robe of Many Pockets;Chestplate;E;Potions 20% better. Armor power: throw every potion effect at once
Phoenix Cuirass;Chestplate;M;Below 10% health a ring of fire bursts out and you return to full
Glacier Heart;Chestplate;M;Attackers slowed. Armor power: become ice, no damage, no moving, 4 seconds
Mantle of the Moor;Chestplate;M;Faster at night. Armor power: become a wolf for 15 seconds
The Empty Suit;Chestplate;M;No powers. Highest defense of its level
Keeper's Vestment;Chestplate;G;A shield grows while you avoid damage. Armor power: share it with the party
Watchman's Helm;Helmet;R;Shows enemies about to attack from behind
Pot of Little Osk;Helmet;U;+5% defense and +100% bravery
Crown of Bad Ideas;Helmet;M;Abilities cost health instead of mana
Diving Bell;Helmet;E;Breathe underwater. Sounds are funny
Miner's Lamp Helm;Helmet;R;Ore glows through walls nearby
Moth King's Crown;Helmet;M;Light sources follow you and burn enemies
Gloves of the Quick Draw;Gloves;E;First hit after swapping weapons does 40% more
Mason's Grips;Gloves;R;Parries give back stamina
Pickpocket's Mitts;Gloves;R;Hits from behind can steal an item
Lamplighter's Gloves;Gloves;R;Touch enemies to set them alight
Hands of the Potter;Gloves;M;Hold block to rebuild broken cover
Heron Wraps;Gloves;E;Slap water to push off it like solid ground
Gloves of the Late Arrival;Gloves;R;+25% speed out of combat
Gloves of the Other Hand;Gloves;E;Push off empty air once before you land
Snow Mitts;Gloves;U;Ice and snow are never slippery
Hobnailed Drummers;Gloves;E;Dodging in rhythm costs no stamina
Gloves of Great Dignity;Gloves;E;Cannot be knocked over
Webbed Mitts;Gloves;U;Swim strokes push 20% further
Harlequin Cuffs;Gloves;R;+10% dodge distance, worse stealth
Palms of the Undefeated;Gloves;M;While at full health, your open-hand slaps stun"""
RINGS = """Copper Band;C;+3% health
Tin Loop;C;+3% stamina
Braided Grass Ring;C;+3% healing received
Runner's Loop;U;+6% stamina, dashing costs less
Angler's Knot;U;Fish bite sooner
Militia Signet;U;+3% defense
Woodcutter's Band;U;+8% wood
Brass Knuckle Ring;U;+4% light attack damage
Candle Ring;U;+0.2 mana per second
Pip's Friendship Ring;U;+4% XP while in a party
Ember Signet;R;ACTIVE. Shoots a jet of fire where you aim (cooldown 12)
Frostbite Ring;R;ACTIVE. Your next hit freezes (cooldown 18)
Magpie Ring;R;+15% coins. Small shiny things roll toward you
Hollow Ring;R;Standing still for 3 seconds makes you hard to notice
Gust Ring;R;ACTIVE. A push of wind, or a boost while jumping (cooldown 10)
Toadstone;R;Immune to weak poison
Lodestone Ring;R;Coins and drops come to you
Hearth Ring;R;Food buffs last 25% longer
Ring of Small Mercies;R;Healing a friend heals you for a quarter
Stoneskin Band;R;+6% defense while not moving
Leech Ring;E;Light hits stick a red leech on that exact spot. Each leech drains health straight into your bar for 5 seconds. Up to 3 at once
Bellwether Ring;E;A perfect dodge rings a stunning bell
Ring of the Second Step;E;ACTIVE. Return to where you were 4 seconds ago (cooldown 30)
Beekeeper's Band;E;ACTIVE. Release a swarm that follows your target (cooldown 25)
Widow's Promise;E;Share 15% of an ally's damage. You both deal 8% more
Gambler's Ring;E;ACTIVE. One of six effects, good or bad (cooldown 20)
Duelist's Band;E;Each parry makes your next ability 30% stronger
Spidersilk Loop;E;ACTIVE. Swing from ceilings and branches (cooldown 8)
Tidecaller's Coil;E;ACTIVE. A wave that carries you forward (cooldown 16)
Ring of Borrowed Time;E;ACTIVE. Delay all damage for 4 seconds, then take it (cooldown 45)
Hedgehog Ring;E;Being surrounded adds up to 15% damage
Cartographer's Ring;E;Nearby structures appear on your map
Nightlight;E;+10% damage at night
Oathring;E;When a friend goes down, gain 20% damage for 10 seconds
Echo Band;E;Every fifth ability repeats at 30% strength
Glasscutter;E;+12% critical damage
Ring of Unfair Trades;E;ACTIVE. Swap places with an enemy (cooldown 20)
Mossring;E;Heal 0.5% health per second in sunlight
Stormglass Ring;E;Lightning jumps one extra time
Cinder Loop;E;Killing a burning enemy makes it burst
Icewine Ring;E;+15% damage to frozen or slowed enemies
Pallbearer's Band;E;Carry a downed friend while running
Two-Faced Ring;E;+12% damage by day, +12% defense by night
Trophy Ring;E;+1% damage for every Warden you have beaten, up to 10%
Stormcaller's Seal;M;ACTIVE. Lightning hits your last five targets at once (cooldown 40)
Ring of Nobody;M;ACTIVE. Invisible for 8 seconds. Attacking ends it (cooldown 60)
The Ninth Ring;M;Every ninth hit lands nine times, softly
Dragonlord's Seal;M;ACTIVE. A small dragon breathes where you point (cooldown 45)
Ring of the Open Door;M;ACTIVE. Place two doors. Anyone can walk between them (cooldown 60)
Gravity's Exception;M;ACTIVE. Flip the ground you stand on for 5 seconds (cooldown 50)
Kingmaker;M;The party's weakest member deals 20% more
Heartstone Band;M;Healing above full becomes a shield
The Wrong Finger;M;Wear any third ring's effect at half strength
Hourglass Ring;M;Cooldowns run twice as fast below 30% health
Leviathan's Ring;M;ACTIVE. Water rises in a circle around you (cooldown 55)
Worldserpent Loop;M;Damage over time never runs out while you keep hitting
Ring of Every Color;M;Your attacks change element to whatever hurts most
Handful of Dawn;G;ACTIVE. A small sun follows you, burning foes and healing friends (cooldown 90)
Pym's Unsold Ring;G;Once a day, get back any one item you lost, sold or gave away
Ring of the Hundredth Keeper;G;ACTIVE. The next thing that would end the fight does not (once per fight)"""
NECKLACES = """String of Acorns;C;+3% health
Tin Whistle Cord;C;+3% stamina
River Pebble;C;+0.1 mana per second
Lambsbell;U;+4% defense
Boar Tusk Pendant;U;+5% heavy attack damage
Dried Honeywort;U;+0.3 mana per second
Latchkey;U;Simple locks open for you
Fisher's Medal;U;+8% fishing luck
Mosquito Charm;R;Critical hits give 4 mana
Compass Heart;R;Points at the nearest secret
Mourning Locket;R;+10% damage to undead
Wolf's Tooth;R;+6% critical chance at night
Songbird Pendant;R;Birds warn you of danger earlier
Coral Drop;R;+25% breath underwater
Saint's Knuckle;R;+8% healing given
Alchemist's Vial;R;Potions work 10% better
Frozen Teardrop;R;Taking a big hit chills everyone near
Brannoch's Eye;M;See enemies through walls while standing still
Velka's Tail-Bell;E;Dodges leave a spark that chains
Sexton's Stinger;E;Poisoned enemies take 10% more from you
Hydra's Second Head;E;Survive one lethal hit with 1 health per fight
Ore-Heart;E;Defense rises with the ore in your bag, up to 10%
Petal of Sanguira;E;Damage over time heals you for a tenth
Last Ember;E;Never cold, never in the dark. +10% fire damage
Fathom's Pearl;E;Swim like the Fishfolk
Huntsman's Whistle;E;Calls a pale hound that fights for 20 seconds
Crown Splinter;E;+8% damage while leading a party
Honeycomb Locket;E;Food also heals 10% at once
Glassleaf Pendant;E;Your first spell each fight is free
Puppet's String;E;Falling to zero health moves you to a friend, once per fight
Librarian's Spectacles;E;Shows every enemy's health and next move type
Miser's Locket;E;Up to 12% damage from the coins you carry
Banshee's Hush;E;Enemies that hear your abilities flinch
Conductor's Watch;E;Buffs you give last 20% longer
Reflection Shard;M;A copy of your last ability fires back at whoever hits you
Ossandra's Ninth Heart;M;One extra life per day
Aurora Scale;M;Resist whichever element hit you last
The Tally's Mark;M;Your lowest stat counts as your highest
Little Osk's Medal;M;+15% to everything when protecting someone weaker
First Keeper's Locket;G;Everyone in the party gains your best passive""" 
CLOAKS = """Patched Cloak;C;Nothing special. Warm
Sackcloth Cape;C;Nothing special. Itchy
Wool of the Last Lamb;U;+5% defense, and sheep trust you
Road Cloak;U;+4% move speed on roads
Cloak of Leaves;R;Hidden while still in plants
Bandit's Half-Cape;U;+5% dodge distance
Oilskin;U;Rain never slows you
Fisherman's Slicker;U;Fishing in the rain is luckier
Lamplighter's Mantle;R;A soft light around you
Slate Cape;R;+6% defense, falls hurt more
Barrow Shroud;R;Undead notice you later
Batwing Cloak;E;Glide a short way after a jump. Not flight
Canyon Poncho;R;Half damage from heat and sand
Moth Cloak;E;+15% stealth in the dark
Fur of the Huntsman;E;Cold cannot slow you. Beasts hesitate
Cape of Loud Colors;E;Enemies attack you first. +10% defense
Swamp-King's Cloak;E;Walk on mud and shallow water
Ember Cloak;E;Dodging leaves a line of fire
Snowdrift Cape;E;Dodging leaves a patch of ice
Cloak of Many Hands;E;Pick up items while fighting
Banner Cape;E;Party within 10 m deal 5% more
Webcloak;E;Climb walls for 3 seconds
Sailcloth;E;Boats you steer go 15% faster
Pall of Ossandra;E;Slain enemies leave a healing wisp
Clock-Tailed Coat;E;After a dodge, your next ability recharges 20% faster
Doorkeeper's Habit;E;Locked things open. Guards ignore you
Page-Cloak;E;Skill book cooldown 15% shorter
Starry Mantle;E;+12% spell damage under open sky
Raven Cloak;M;Dodging leaves crows that peck enemies
Shadow That Stayed;M;Your shadow blocks one hit every 20 seconds
Cloak of the Late Hour;M;At midnight all cooldowns reset
The Curtain;M;Dodge through walls thinner than you are
Herald's Cape;M;Your first ability in a fight hits everyone
Stormfront;M;Weather follows you, and picks your side
Pym's Spare Cloak;G;Nothing can find you unless you want it to""" 
CHARMS = """Lucky Acorn;C;+2% critical chance
Rabbit's Button;C;+2% move speed
Lump of Coal;C;+3% fire damage
Bent Nail;C;+3% building and repair speed
Clover in Glass;U;+3% better drops of crafting materials
Bottled Firefly;U;A little light
Whetstone;U;+4% weapon damage
Somebody's Prayer Book;U;+4% healing received
Spare Key;U;Opens one locked chest a day
Lead Sinker;U;Sink faster, walk on lake beds
Tobin's Failed Potion;R;Your potions sometimes do two things
Ulf's Whisper;R;Enemies hear you later
Wooden Sheep;R;Counts your kills. Every hundredth gives a coin shower
Dwarven Level;R;+8% stagger damage
Tin Soldier;R;A toy fights beside you. It tries its best
Spark Plug Beetle;R;+8% lightning damage
Pressed Flower;R;+0.4 mana per second in daylight
Bottled Breath;R;+20% breath
Cracked Hourglass;R;Cooldowns 4% shorter
Worry Stone;R;+6% defense below half health
Little Black Book;E;+10% damage to anything you have killed 100 of
Jar of Bees;E;Breaks when you are hit hard. Regrows
Wind-Up Mouse;E;Sets off traps before you do
Chef's Spoon;E;Food buffs are 15% stronger
Portable Hole;E;Hide in it for 3 seconds (cooldown 60)
Bramwick Family Crest;E;+1 potion effect slot
Second Stomach;E;Two meals at once, each at 70%
Loaded Die;E;Rolls for boss loot add 5
Pocket Forge;E;Repair and smith anywhere
Harpoon Tip;E;+15% damage on water
Music Box;E;Plays one Hushbreaker song weakly, forever
Map That Argues;E;+10% XP for finding places
Hushed Bell;E;Hushed enemies glow and take 10% more
Glove Puppet;E;Your summons are 20% stronger
Travel Shrine;E;Place one respawn point per floor
Pebble of the Rim;M;Once a fight, a wall rises where you point
Dream in a Jar;M;While downed, you fight on as a ghost
Lawyer's Seal;M;Curses on your gear are only half as bad
Egg of Something;M;Hatches after 100 fights. Nobody knows into what
Borrowed Warden Heart;M;+20% health, and Wardens hate you
Bottomless Purse;M;Carry twice as much of everything
Unwritten Page;M;Copies the last charm you wore
The Quiet, Bottled;M;Once a fight, silence every enemy for 4 seconds
Oriel's Spare Button;G;All cooldowns, costs and penalties 20% lower
A Name;G;Someone at the end of the climb will recognise it"""
# name; cooldown; effect
BOOKS = """The Long Second;120;For 6 seconds everything within 40 m slows to half speed, including other players. You move normally. Two readers can both walk free, until one runs out
Tomorrow's Newspaper;90;See every enemy attack one second early for 10 seconds
On Being Elsewhere;60;Teleport to any place you can see
A Beginner's Guide to Giants;150;Grow to three times your size for 12 seconds
A Beginner's Guide to Mice;45;Shrink for 15 seconds. Fit through tiny doors, hard to hit
How to Win Friends;120;One normal enemy fights for you until it dies
The Umbrella Principle;75;A dome stops everything thrown or shot for 6 seconds
Gravity, Revised;100;Everything near your target floats for 4 seconds, then drops
Footnotes;80;Your last three abilities all happen again, smaller
The Honest Mirror;110;A copy of you fights for 12 seconds with your weapon
Collected Storms;120;Bring rain, storm, fog or snow for one minute
Bookkeeping for Heroes;90;Swap your health and mana percentages
The Art of Not Being There;70;Cannot be touched for 3 seconds. Cannot touch either
Common Ground;100;The party shares one health bar for 10 seconds
Rivers and How to Move Them;90;A wall of water crosses the arena
The Locksmith's Dream;60;Open a door in any wall. It lasts 8 seconds
Marginalia;45;Draw a line on the ground. Enemies cannot cross it for 6 seconds
Seven Wrong Answers;80;Seven false copies of you run in different directions
Second Helpings;150;Reset the cooldowns on your weapon
The Gardener's Revenge;85;Roots hold every enemy in a wide circle
A Short History of Fire;95;Every flame on the field joins into one great serpent
Letters to the Dead;180;The last three enemies you beat return as allies for 20 seconds
The Weight of Words;70;The target cannot leave the ground, dodge or teleport for 8 seconds
Borrowed Wings;120;Glide and jump very high for 10 seconds. Not true flight
Yesterday, Annotated;140;Everyone in the party returns to the health they had 6 seconds ago
The Quiet Page;110;No enemy can use abilities near you for 5 seconds
Interest and Penalties;100;Damage you take in 6 seconds is paid back double
The Lamplighter's Manual;60;Reveal every hidden thing nearby for 20 seconds
Unfinished Symphony;90;Each hit your party lands adds a note. At the end they all play as damage
The Hundredth Chapter;300;Blank. It becomes any other skill book you have read, chosen when used"""
FOOD = """Heel of Bread;C;+3% health
Boiled Egg;C;+4% stamina
Roast Turnip;C;+3% health
Meadow Salad;C;+0.3 mana per second
Honeywort Tea;C;+0.5 mana per second
Campfire Trout;C;+5% health
Oat Porridge;C;+5% stamina
Boar Skewer;U;+5% damage
Nan's Boar Pie;U;+10% health
Bream Chowder;U;+10% stamina
Mushroom Toast;U;+5% defense
Blackberry Tart;U;+0.7 mana per second
Smoked Eel;U;+20% swim speed
Pepper Stew;U;Resist cold, +5% damage
Mint Cooler;U;Resist heat, +5% stamina
Lamplighter's Loaf;U;+5% XP
Fried Mudcrab;U;+6% defense
Goat Cheese Plate;U;+6% health and stamina
Sparkpelt Jerky;R;+8% move speed
Canyon Chili;R;+8% damage, slightly on fire
Fen Gumbo;R;Immune to poison
Dwarven Stone Soup;R;+10% defense
Jungle Fruit Bowl;R;Heal 0.5% health per second
Ash-Baked Potatoes;R;+12% fire resistance
Hundred Isles Platter;R;+15% damage on water
Whale-Milk Custard;R;+12% health
Dragon Pepper Wings;R;Light attacks burn
Honeyfield Cake;R;+1 mana per second
Glassleaf Tea;R;+8% spell damage
Snail Escargot;R;+12% defense, -5% speed
Truffle Omelette;R;+8% critical chance
Fermented Something;R;A random strong buff. Smells
Ferryman's Rations;R;Food buff survives death
Hunter's Banquet;E;+12% damage to beasts, for the party
Pearl Oysters;E;+12% healing given
Stormfish Sashimi;E;Attacks spark lightning
Kraken Rings;E;+10% damage and health
Lava Cake;E;+12% damage, burns those who grab you
Frost Sorbet;E;Attacks chill
Mammoth Roast;E;+18% health for the party
Baker's Dozen;E;Thirteen small buffs
Masquerade Canapes;E;Enemies notice you later
Ghost Pepper Curry;E;Pass through enemies when dodging
Funeral Cake;E;Friends revive with twice the health
Miner's Pasty;E;+25% ore
Angler's Supper;E;+25% fishing luck
Forester's Stack;E;+25% wood
Scholar's Biscuits;E;+10% XP
Wedding Feast;E;The whole party shares every food buff at half strength
Moonlit Dumplings;E;+15% damage at night
Sunrise Pancakes;E;+15% damage by day
Innkeeper's Secret Stew;E;Heals to full out of combat in 5 seconds
Leviathan Steak;M;+15% damage, health and defense
Phoenix Egg, Soft-Boiled;M;Return to life once within 30 minutes
Nine-Course Dinner;M;Nine buffs, one after another
Star Jelly;M;+2 mana per second
The Potter's Clay Chicken;M;+25% defense until first hit hard
Black Forest Everything;M;+20% damage, no healing
Feast of the Halfway House;M;Party: +15% health, +1 mana per second, +8% XP
Oriel's Birthday Cake;M;Every buff in your cookbook that you have cooked perfectly, weakly
Last Loaf;M;Cannot starve, tire or fear for one hour""" 
POTIONS = """Small Healing Draught;C;Heals 25% health
Small Mana Draught;C;Restores 30 mana
Stamina Tonic;C;Refills stamina
Healing Draught;U;Heals 40% health
Mana Draught;U;Restores 60 mana
Antidote;U;Cures poison
Burn Salve;U;Puts out fire, heals burns
Warming Drops;U;Resist frost for 10 minutes
Night Eyes;U;See in the dark
Swimmer's Lungs;U;Breathe underwater for 3 minutes
Featherweight;U;Fall slowly for 1 minute
Greater Healing Draught;R;Heals 60% health
Greater Mana Draught;R;Restores 100 mana
Ironhide Tonic;R;+12% defense for 2 minutes
Quickfoot;R;+15% speed for 2 minutes
Rage in a Bottle;R;+15% damage, -10% defense for 1 minute
Bottled Smoke;R;Throw: hides everyone inside
Firebomb;R;Throw: burning ground
Frostbomb;R;Throw: freezes small enemies
Acid Flask;R;Throw: melts armor
Glue;R;Throw: nothing moves quickly here
Truth Serum;R;NPCs say one thing they would rather not
Essence of Cat;R;Falls never hurt. Dogs dislike you
Beast Tongue;R;Talk to animals for 10 minutes
Unseen;E;Invisible for 10 seconds
Giant's Blood;E;Carry anything. +20% heavy damage for 1 minute
Liquid Luck;E;Better drops of materials and fish for 10 minutes
Twin Draught;E;Next potion works twice
Regrowth;E;Heal 2% per second for 20 seconds
Lightning in a Bottle;E;Throw: exactly what it says
Vial of Yesterday;E;Return to where you were 30 seconds ago
Curse-Dulling Tincture;E;Ignore your curses for 5 minutes
Skeleton Key Oil;E;Any lock opens
Weightless;E;Jump three times as high for 30 seconds
Essence of Elsewhere;E;Swap places with a friend
Bramwick's Best;E;+10% to everything for 5 minutes
Bramwick's Worst;E;+30% to everything, then an awful minute
Dragon Oil;M;Your weapon burns for 10 minutes
Liquid Courage;M;Cannot drop below 1 health for 4 seconds
Philosopher's Mistake;M;Turns any one common item into a rare one
Elixir of the Second Wind;M;Heals 100% health and mana
Drop of Silence;M;Banned on nine floors. Kills one normal enemy, quietly""" 
FISH = {
"Fresh water":"Minnow,Roach,Perch,Silver Bream,River Trout,Spotted Pike,Gudgeon,Barred Chub,Golden Tench,Queen Carp,Old Tuppenny",
"Lake and deep":"Mud Carp,Bellfish,Chapel Cod,Moonfish,Glass Eel,Lantern Catfish,Drowned Sturgeon,Mirror Whitefish,Mayor of the Lake",
"Storm":"Stormfin,Sparkling Dace,Thunder Loach,Static Ray,Volt Eel,Cloudsplitter Marlin",
"Swamp":"Mudskipper,Bog Gar,Leech-Lipped Sucker,Whisker Toadfish,Fen Lamprey,Rotmouth,Lying Lightfish,Three-Headed Bream",
"Cave":"Blind Cavefish,Slate Loach,Crystal Darter,Coal Newt,Glowgill,Stalactite Pike,Hammerhead Minnow,Deep Dwarf Carp",
"Jungle":"Leaf Fish,Razor Tetra,Vine Eel,Painted Discus,Pitcher Trout,Orchid Betta,Emerald Arapaima",
"Reef":"Clown Wrasse,Parrot Bass,Coral Grouper,Needlenose,Puffed Magistrate,Lion-Tail,Jewel Damsel,Reef Shark Pup",
"Open ocean":"Silver Mackerel,Bluefin Racer,Flying Herring,Sailfish,Moon Tuna,Swordbill,Giant Oarfish,Hundred-Year Halibut,Baby Leviathan",
"Ice":"Snow Smelt,Ice Char,Frostback Salmon,Pale Halibut,Aurora Trout,Narwhal Shrimp,Glacier Pike",
"Lava":"Cinder Goby,Magma Koi,Obsidian Bass,Ember Eel,Ashfin,Volcano Snapper",
"Night and dead waters":"Bonefish,Ghost Carp,Grave Perch,Weeping Flounder,Moth Ray,Skeleton Pike,The Mayor's Late Goldfish",
"Sky and strange":"Cloud Minnow,Kite Ray,Inkfish,Paper Koi,Clockwork Guppy,Backwards Trout,Prism Bass,Coin Bream,Yesterday's Catch,Star Sturgeon",
}
MATERIALS = {
"Ore":"Copper Ore,Tin Ore,Slate-Iron,Bellmetal,Storm Silver,Red Canyon Ore,Bog Iron,Dwarfsteel Ore,Emberite,Tidestone,Frost Cobalt,Glass Ore,Moonsilver,Gravestone Iron,Prismite,Skymetal,Titan Bone Ore,Rimstone,Quiet Lead,Dawn Gold",
"Gem":"Quartz,Garnet,Amber,River Opal,Sapphire,Emerald,Ruby,Black Pearl,Diamond,Aurora Gem,Soul Topaz,Tear of the Tally",
"Wood":"Oak Log,Birch Log,Ash Log,Willow Log,Kingsoak Log,Stormbirch Log,Bogwood,Ironbark,Bloodvine Wood,Cinderwood,Driftwood,Frostpine,Glassleaf Wood,Mushroom Timber,Ghostwood,Skyroot,Heartwood",
"Herb":"Lambsear,Honeywort,Bitterdock,Moonpetal,Stormthistle,Dustbloom,Fen Mint,Stonecress,Giant's Garlic,Throatvine,Ashflower,Sea Lettuce,Snowdrop Root,Bee Orchid,Glowcap,Gravelily,Dreamroot,Sunweed,Feathergrass,Last Clover",
"Monster part":"Boar Hide,Boar Tusk,Wolf Pelt,Cracked Bone,Grave Dust,Lurker Tongue,Slate Shell,Hushed Wool,Fox Tail,Scorpion Plate,Hydra Blood,Golem Core,Carnivore Petal,Cinder Heart,Leviathan Scale,Hound Fang,Dragon Scale,Giant Bee Wax,Spider Silk,Venom Sac,Treant Sap,Crab Shell,Kraken Ink,Djinn Smoke,Yeti Fur,Mammoth Ivory,Clockwork Gear,Vampire Ash,Banshee Veil,Angel Feather,Demon Horn,Titan Nail,Quiet Residue",
}
TOOLS = """Worn Pickaxe;C;Mining tool
Iron Pickaxe;U;+10% mining speed
Hammerdeep Pickaxe;R;+20% speed, shows seams
Emberite Pick;E;Melts through hard rock
Titan's Toothpick;M;Breaks a whole vein at once
Worn Hatchet;C;Woodcutting tool
Iron Hatchet;U;+10% cutting speed
Kingsoak Axe;R;+20% speed, choose where trees fall
Frostpine Axe;E;Frozen trees shatter into planks
Greta's Pride;M;Every fifth swing fells the tree
Willow Rod;C;Fishing rod. Bends well, weak
Reedmere Rod;U;Fishing rod. Better casts
Stormbirch Rod;R;Fishing rod. Feels nibbles sooner
Whalebone Rod;E;Fishing rod. Holds sea giants
Odalys's Own;M;Fishing rod. Fish tire twice as fast
Wooden Reel;C;Slow and steady
Brass Reel;U;Faster winding
Dwarven Reel;E;Never jams
Horsehair Line;C;Thin, easily broken
Silk Line;U;Hard for fish to see
Wire Line;R;Teeth cannot cut it
Spider Line;E;Strong and invisible
Bent-Pin Hook;C;Small fish only
Barbed Hook;U;Fish escape less
Gorge Hook;R;Big fish only
Golden Hook;E;Legendary fish notice it
Cork Float;C;Shows bites clearly
Glow Float;U;For night fishing
Lead Rig;R;Reaches the deep
Worm;C;Bait. Everything likes it a little
Cricket;C;Bait. River fish
Cheese Ball;U;Bait. Carp and cheeky people
Finnick's New Worm;R;Bait. Anything could happen
Chum Bucket;R;Bait. Big, angry things. Sometimes enemies
Spoon Lure;U;Flashes like a small fish
Feather Jig;U;Dances in the current
Singing Lure;E;Fish come to listen
Hand Net;C;Lands small fish
Gaff;U;Lands big fish
Lobster Pot;U;Leave it overnight
Cooking Pot;C;Cook anywhere
Traveling Kitchen;E;Cook for the whole party
Mortar and Pestle;C;Brew anywhere
Repair Mallet;C;Fix boats and barricades
Shipwright's Kit;R;Repair twice as fast
Lockpicks;U;Open locks, quietly
Rope and Hook;U;Climb where you should not
Spyglass;U;Look far. Marks things for the party
Lantern;C;Light
Bedroll;C;Sleep anywhere safe""" 
AMMO = """Wooden Arrow;C;
Iron Arrow;C;+10% damage
Barbed Arrow;U;Bleeds
Whistling Arrow;U;Distracts
Fire Arrow;R;Burns
Frost Arrow;R;Chills
Rope Arrow;R;Makes a climbing line
Glass Arrow;E;+40% damage, always breaks
Moonsilver Arrow;E;+25% damage to spirits and undead
Dragonbone Arrow;M;Pierces everything
Iron Bolt;C;
Heavy Bolt;U;+15% damage, slower
Explosive Bolt;R;Bursts
Netting Bolt;R;Tangles small enemies""" 
SCROLLS = """Scroll of Unbinding;E;Removes one curse from one item
Greater Scroll of Unbinding;M;Removes every curse from one item, and keeps its cursed strength
Scroll of Blessing;M;Adds one random blessing to any item
Scroll of Chosen Blessing;G;Adds the blessing you pick
Scroll of Transfer;M;Moves a blessing or curse from one item to another
Scroll of Whispering;R;Adds one random curse and its extra power
Scroll of Second Thoughts;E;Rerolls one trait
Scroll of Reading;U;Shows an item's hidden story
Scroll of the Way Home;C;Return to your last bell
Scroll of Summoning Friends;R;Brings the party to you
Scroll of Mapping;R;Reveals the area
Scroll of the Lost Event;E;Brings back one world event you missed
Tithe Token;R;Lets you choose which item a Tithe Stone starts from
Mirror of Changing;R;Change your appearance anywhere
Marriage of Metals;E;Copies one item's look onto another""" 
TRAVEL = """Brown Pony;C;Mount. Friendly
Meadow Ram;U;Mount. Jumps high
Stormbirch Fox;R;Mount. Very fast, bites
Canyon Lizard;R;Mount. Climbs steep walls
Dwarven Goat;R;Mount. Unbothered by mountains
Marsh Strider;E;Mount. Walks on water
Moor Wolf;E;Mount. Faster at night
Giant Bumblebee;E;Mount. Hops very far. Not flight
Frost Mammoth;E;Mount. Carries four
Burning Stag;M;Mount. Leaves a trail of fire
Raft;C;Boat. Floats, mostly
Rowboat;U;Boat. Two seats
Fishing Skiff;U;Boat. Four seats and rod holders
Sloop;R;Boat. Fast, one harpoon
Cutter;E;Boat. Two cannons
The Second Mistake;M;Boat. A small warship with a bad reputation""" 
CURIOS = """Bent Spoon;C;Worth very little
Chipped Teacup;C;Somebody loved this
Unsigned Letter;U;Someone in a town is waiting for it
Glass Marble;C;A child will trade for it
Left Boot;C;Nobody knows what it is for. Fished up more often than is reasonable
Message in a Bottle;U;A clue, or a complaint
Old Coin of a Lost World;U;Collectors pay well
Brass Spyglass Lens;U;Part of something
Painted Miniature;R;Shows a place that no longer exists
Broken Music Box;R;Can be repaired
Star Chart;R;The stars are wrong
Keeper's Thimble;E;One of a hundred
Tooth of Unknown Origin;U;Do not ask the dentist
Sealed Jar;R;Something taps from inside
Dog-Eared Map;U;Leads to a buried chest
Royal Crown, Slightly Bitten;E;Sells for a fortune
Cursed Doll;R;Moves when you look away. Decoration
Tiny Door;R;Decoration. Occasionally somebody knocks
Snow Globe of Shepherd's Rest;E;Decoration. The tiny lights are on
Portrait of Halloran Pym;M;Decoration. The face is never the same""" 
