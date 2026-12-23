# HUNDREDFOLD: Master Prompt

*Working title. This is the full brief for the game. Build from this file.*

Companions: `LORE.md` (story), `FLOORS.md` (all 100 floors), `FLOOR_01.md` (first floor in full), `ABILITIES.md` (controls, camera, weapon abilities, awakenings), `ITEMS.md` and `ITEM_LIST.md` (all items), `BALANCE.md` (health, damage, XP), `WORLD.md` (structures, encounters, Index, fishing waters), `TECH_PLAN.md` (how it gets built).

**[Added]** marks an idea that was not in the original request. **[Reading]** marks a place where the request could be taken two ways, and says which was picked.

---

## 1. The game in one paragraph

A 3D open-world co-op action RPG for 1 to 4 players. A tower holds one hundred worlds, each about 6 km across and ringed by a wall that fades into the sky. Make a character, pick a race and a class, and climb: explore towns and wilds, clear dungeons, learn trades, hunt down each floor's hidden boss, and take the stairs. Beat floor 100 and you finish the game, then an endless mode opens. The feeling to aim for is *living inside a climb*: gearing up in town, setting out with friends, and arguing over who gets the ring.

### Pillars (use these to settle any argument)
1. **The climb matters.** Every floor feels like a new place, and reaching the next one is an event.
2. **Fights are readable and fair.** If you got hit, you know why.
3. **Trades are real play.** A master fisherman or chef matters to a party as much as a knight.
4. **Loot is rare and causes arguments.** Fewer, better drops.
5. **It runs well.** Smooth and solid beats big and broken.

### The quality bar
*Echoes of Aincrad* is the comparison. Players praised its looks, its weapon feel, and how special attacks look special. In Steam feedback they complained about the following, so these are our rules:

| Complaint there | Rule here |
| --- | --- |
| Single-player | 1 to 4 player co-op from the first build |
| Not really open world, invisible walls | One open area per floor. The Rim is the only wall. If it looks climbable, it is |
| Collision does not match what you see | Collision is checked on every asset before it ships |
| Most town NPCs cannot be talked to, empty world | Every named NPC talks, and has a routine and a want |
| Picking up loot item by item | One button takes everything |
| Weak mouse and keyboard controls, few rebinds | Built for mouse and keyboard and gamepad equally, everything rebindable, camera distance slider |
| Attacks hard to read | Every enemy attack has a clear wind-up and sound |

---

## 2. World rules

- **100 floors**, then the endless Unwritten.
- **Size:** 20 minutes to run straight across. Base run speed is **5 m/s**, so each floor is **6 km across** (about 28 square km). Sprinting is 7.5 m/s and uses stamina.
- **The Rim:** a stone ring wall that rises and fades into the sky. Visible from everywhere, so you always know where you are.
- **Going up:** find and beat the floor's Warden. The Stair opens for everyone in the session.
- **Finding the Warden:** the location is hidden. Each floor has **three separate leads** (a person, a place, a thing). Any one is enough, and explorers can stumble on it with none.
- **Towns:** 0 to 4 per floor. Some floors are barren on purpose, and that must feel tense rather than empty.
- **Density rule:** walking any direction, something worth stopping for shows up every 60 to 90 seconds.
- **Bells:** each town has a bell. Touch it to respawn there and fast-travel between bells. The first crossing of a floor is always on foot.
- **Day and night:** a full day lasts 60 real minutes. Night changes enemies, fish and some NPCs. Weather affects fishing, fire and lightning.
- **Mounts [Added]:** unlocked on floor 5, so the first four floors are felt at walking pace.
- **Trees can be chopped** and leave a stump. They regrow after 3 in-game days.
- **Swimming** uses stamina. **Boats** can be steered, damaged, repaired and sunk.
- **Flying** belongs only to awakened Angelfolk and Demonfolk. It is low, short, and drains stamina. See `ABILITIES.md`.

---

## 3. Multiplayer

- Up to **4 players**. One hosts and friends join with a code. Fully playable solo.
- **Your character is yours.** Level, gear and trades travel with you to any session.
- **The world belongs to the host:** opened floors, chopped trees, quest state.
- A guest can visit floors they have not unlocked. Their own unlocks count only if they were there for the Warden kill.
- **XP share:** party members on the same floor share XP no matter who leads. Solo gives the most.

| Party size | Each player gets | Whole party total |
| --- | --- | --- |
| 1 | 100% | 100% |
| 2 | 70% | 140% |
| 3 | 57% | 171% |
| 4 | 50% | 200% |

- **Enemy health** goes up 60% per extra player on Wardens and dungeon bosses, 35% on normal enemies.
- **No friendly fire** except in agreed duels.
- **Downed state [Added]:** at 0 HP you are down for 30 seconds and a friend can revive you.
- **Dying** sends you to your last bell. You drop 10% of carried coins at the spot and can go back for them. You keep your levels and gear, **except items with the Curse of Vanishing**, which are gone for good.

### Difficulty
Three settings: **Easy, Normal, Hard**. The host picks when making a world, and it applies to everyone in the session. It can be changed at any town bell, but not during a boss fight.

| | Easy | Normal | Hard |
| --- | --- | --- | --- |
| Enemy damage | 60% | 100% | 140% |
| Enemy health | 80% | 100% | 120% |
| Parry window (sword) | 0.28 s | 0.20 s | 0.16 s |
| Enemies attacking you at once | 2 | 3 | 4 |
| Enemy behavior | Slower, longer wind-ups | Standard | Smarter: they flank, dodge and chain attacks |
| Wardens | Fewer attacks | Full fight | One extra move each |
| Time to revive a friend | 45 s | 30 s | 20 s |
| Coins dropped when you die | None | 10% | 20% |
| XP and coins earned | 100% | 100% | 120% |

- **Hard is harder because enemies fight better**, not because they have endless health.
- **Item odds are the same on every difficulty**, including golden. Every floor, story and ending is available on all three.
- Other weapons' parry windows scale by the same amount.
- Beating a Warden on Hard adds a mark to your character's record and a trophy for your room. Looks only.
- Party size scaling is applied on top.

---

## 4. Loot

### Rarities

| Rarity | Color | Power multiplier | Bonus traits |
| --- | --- | --- | --- |
| Common | Gray | 1.00 | 0 |
| Uncommon | Green | 1.15 | 1 |
| Rare | Blue | 1.35 | 2 |
| Epic | Purple | 1.60 | 3 |
| Mythic | Red | 2.00 | 3 and a unique effect |
| **Golden** | Gold | 2.30 | 4 and a unique effect. **Levels with you** |

### Rules
- **Gear cannot be leveled up.** Its item level is fixed forever. Golden gear always matches your level.
- **Item power** = (10 + 4 × level) × rarity multiplier.
- **Gear above your level works, but weaker.** It counts as *your level + 35% of the gap*, up to 10 levels of bonus. A level 10 player with a level 30 sword uses it as level 17. It reaches full power as you grow into it.
- **Variants:** each weapon type has several styles (a falchion, an estoc and a broadsword are all swords with different swings), and traits and abilities roll randomly.

### Where it comes from
- **Normal enemies:** gear 2% of the time, elites 10%. Crafting materials are much more common, so gathering stays worthwhile.
- **Dungeon bosses:** 1 or 2 items. **Wardens:** 1 to 3 items.
- **Golden:** 1 in 1,000 per boss item, 1 in 100,000 from normal enemies, about 1 in 500 from a Tithe Stone given five mythics. Most players will finish the game with none or one.
- **Warden Echoes [Added]:** a beaten Warden can be fought again once per in-game day for another chance at its loot.

### One item, one owner
**[Reading]** Everyone sees the same drop, and only one copy exists.
- Coins and XP go to everyone in full view of the fight.
- Items appear on **the Lot Stone**, a stone that rises where the boss fell. All players can inspect them.
- Each player marks *Want* or *Pass*. If one person wants it, it is theirs.
- If two or more want it, those players choose: **talk it out** (one backs down), **roll**, or **duel** (60 seconds, non-lethal, winner takes it). If they do not all agree within two minutes, it rolls.
- After that it is a normal tradeable item.

### Tithe Stones (every 5th floor)
Five slots. Put in any five items, get back **one item of any type in the game**.
1. The stone secretly picks one of your five. Its rarity is the starting point.
2. It rolls: **15%** one rarity lower, **65%** the same, **19%** one higher, **1%** two higher. Common cannot go lower.
3. Golden is special. From mythic, any upgrade result gives golden only 1% of the time and mythic otherwise. A golden pick returns golden half the time and mythic otherwise. **Five goldens always returns a golden.**
4. The result's level is the average of the five, never above your own level.

So mixing one mythic with four grays is a real gamble with a 1 in 5 chance.

---

## 5. Characters

### Customization
Body type and height, face shape, eyes, brows, nose, mouth, ears, hair and facial hair, skin or fur or scale color and pattern, horns, tails, fins and wings by race, scars, face paint, voice, starting outfit colors. Appearance can be changed later at a mirror in any inn. Armor shows on the character, with an optional appearance slot **[Added]**.

### Level and points
- Level cap **100**. One **skill point per level**, counting level 1, for **100**.
- **Humans start with 5 extra and end with 105.**
- A point goes into **a stat** or **a node in your class tree**.
- Stats: **Might** (melee), **Finesse** (bows, daggers, crit), **Mind** (magic, mana), **Vigor** (health), **Grit** (defense, stamina).
- Leveling is quick early and slower later. Expected level when finishing a floor is 100 × (floor ÷ 100)^0.6:

| Floor | 1 | 5 | 10 | 25 | 50 | 75 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Level | 6 | 17 | 25 | 44 | 66 | 84 | 100 |

### Races

| Race | Perks | Cost | Racial ability (tap R) |
| --- | --- | --- | --- |
| **Human** | +5 skill points | None | *Second Wind*: recover some health and stamina |
| **Sparkpelt** (mink folk) | +12% run speed, +20% lightning damage | -8% health | *Static Rush*: a dash that shocks whatever it passes |
| **Dwarf** | +25% mining speed and yield, +10% defense | -6% run speed | *Stonestance*: cannot be knocked back for a few seconds |
| **Elf** | +10% bow damage, +15% mana, +4% speed | -8% defense | *Clear Sight*: marks weak points |
| **Fishfolk** (shark, ray or eel) | Swim 60% faster, long breath, +20% fishing luck, +8% melee | -10% fire resistance | *Blood in the Water*: stronger against wounded foes |
| **Demonfolk** | +15% fire damage, heal a little on kills | -10% healing received | *Bargain*: spend health for a burst of damage |
| **Angelfolk** | +20% healing given, half fall damage | -8% melee damage | *Benediction*: short shield for nearby allies. **Wings do not work until awakened** |
| **Mossborn** (from floor 6) | Heals in sunlight, +25% woodcutting | Weak to fire | *Rootgrip*: snares enemies |
| **Gravenfolk** (from floor 44) | +15% defense, immune to poison | -10% speed, sinks in water | *Keystone*: becomes a statue and soaks damage |

**Three Awakenings per race**, each won in a trial, with different races going to different floors (first ones from floor 8 to 16). Each changes how you look and what holding **R** does. Awakened Angelfolk and Demonfolk can fly for a short time. Full table in `ABILITIES.md`, section 7.

### Classes
You pick one at the start. Anyone can use any weapon and learn any trade; a class gives bonuses, a signature ability and its own skill tree. **Trade classes fight too**, so nobody is dead weight.

| Class | Good at | Signature |
| --- | --- | --- |
| **Knight** | All melee weapons, shields | *Hold the Line*: taunt and block for allies |
| **Assassin** | Daggers, sickles, scythes | *Vanish*: next hit from behind is devastating |
| **Ranger** | Bows, longbows, crossbows | *Pinning Shot*: roots a target |
| **Mage** | Staves and the six elements | *Overchannel*: hold a spell to make it bigger |
| **Spellblade** | Magic swords | *Imbue*: channel an element through the blade |
| **Mender** [Added] | Healing and protection | *Bellsong*: a healing circle |
| **Chef** | Cooking, the best food buffs | *Hot Plate*: throw a dish that buffs allies or burns foes |
| **Fisherman** | Fishing, water fighting | *Hook and Haul*: reel enemies in, or yourself out |
| **Miner** | Ore, gems, breaking armor | *Blasting Charge*: a timed bomb, also opens secret walls |
| **Woodcutter** | Lumber, axes | *Timber!*: fell a tree onto enemies |
| **Shipwright** | Boats, repairs, building | *Barricade*: build cover, repair twice as fast |
| **Hushbreaker** (the bard) | Instruments, party songs | *Break the Silence*: stun the Hushed, boost all songs |
| **Alchemist** | Potions, poisons | *Volatile Mix*: combine two flasks into a new effect |

---

## 6. Combat

- Real-time, optional lock-on. **Third person and first person**, switched with Y or the mouse wheel, like Skyrim. Light attacks (left click) are a three-hit combo with a heavier third. Heavy attacks (right click) are slow and big. Block on F.
- **Your gear decides your abilities.** Weapons carry 0 to 5 on Z, X, C, V and B. Rings, chestplates, race and class add more. The full list, controls and rules are in **`ABILITIES.md`**. Health, damage and XP numbers are in **`BALANCE.md`**. Items, curses, blessings and skill books are in **`ITEMS.md`**.
- **Stamina** for dodging, blocking and sprinting. **Mana** for abilities. It regenerates passively, improved by stats, gear, food and skills. Only rare leech items give mana on hit.
- **Perfect dodge** slows the enemy briefly. **Parry** (tap F just before a hit) takes no damage and opens the enemy to a double-damage counter. White glint can be parried, red glint must be dodged.
- **Stagger bar** on elites and bosses. Fill it for an opening.
- **Weak points**, best reached with bows.
- **Combination strikes [Added]:** when one player staggers a target, a *different* player gets a short prompt for a big follow-up. It makes parties play as parties.
- **Time to kill:** an equal-level normal enemy takes 5 to 8 hits, an elite 25 to 40 seconds, a Warden 5 to 9 minutes.

| Weapon | Feel |
| --- | --- |
| Sword | Balanced, best for learning |
| Greatsword | Slow, huge arcs, charge attacks |
| Rapier | Fast thrusts, rewards precision |
| Spear | Long reach, poke from behind a shield |
| Daggers | Very fast, strong from behind |
| Sickles / scythe | Bleeds / wide sweeps that pull enemies in |
| Axe / hammer | Breaks armor and shields |
| Shield | Pairs with any one-handed weapon |
| Bow | Draw longer to hit harder, usable while moving |
| Longbow | Must stand still, longest range |
| Crossbow | Loaded shot, instant, slow reload |
| Staff | Full spellcasting |
| Instrument | Rhythm and party support, five families from banjo to bells |
| Magic sword | Melee that carries spells through the blade |

**Animation:** the body leads the weapon, blows land with a tiny pause and a sound, the bowstring is really drawn and the arrow really nocked. Mounts, swimming and rowing get proper animations.

---

## 7. Trades

Seven trades, each **level 1 to 100**. Each has its **own skill tree** and earns **1 trade point every 2 levels (50 total)** for a tree with about 80 points in it, so two master fishermen can be built differently. Trade points are separate from combat points.

| Trade | How it plays | Example tree branches |
| --- | --- | --- |
| **Mining** | Strike glowing seams in rhythm. Good timing gives more ore | Prospector, Gemcutter, Demolition |
| **Woodcutting** | Pick your cut side; the tree falls that way, and can fall on things | Forester, Carpenter, Giant-feller |
| **Fishing** | See below | Angler, Netter, Deepwater |
| **Cooking** | Short active steps: chop, heat, season, serve | Hearth, Spice, Feast |
| **Alchemy** | Mix by property and discover recipes | Healer, Poisoner, Transmuter |
| **Smithing** | Craft fixed-level gear from ore; never upgrades existing gear | Weapons, Armor, Tools |
| **Sailing and shipbuilding** | Build, steer, patch and arm boats | Hull, Sail, Harpoon |

**Food matters.** One meal and one drink at a time, lasting 30 minutes. Good food gives a real edge on a Warden, which makes a party chef worth having. Food never becomes required.

### Fishing, in depth
1. **Gear in parts:** rod, reel, line, hook, float or sinker, bait or lure. Each has trade-offs. Heavy line holds big fish but scares shy ones.
2. **Reading the water:** depth, current, clarity, cover, temperature, time of day, weather and moon all decide what is there. Ripples, bubbles and jumping bait fish are real clues.
3. **The cast:** power and direction. Splashing scares fish.
4. **The tease:** move the lure in patterns. Each species follows a different one.
5. **The bite:** fish nibble, test and fake. Strike too early and you lose it.
6. **The fight:** manage line tension while the fish runs, dives, jumps or heads for weeds. Each species has a personality.
7. **The landing:** net it, gaff it, or ask a friend to help. Big fish are two-person fights.
8. **After:** measure, record in the fish book, then cook, sell, mount or use as bait. Every fish has size records.
9. **Legendary fish:** one per floor with water, with a riddle for how to catch it.
10. **Fishing finds more than fish:** bottles, keys, treasure, and things that did not want to be caught. **Enemies can come up on your line.**
11. **Places matter:** every water type has its own fish. Open ocean fish need a boat. See `WORLD.md`.

---

## 8. People and trade

- Every named NPC has a look, a job, a daily routine, a small want, and at least 12 lines that react to time, weather, your race and what you have done.
- **Buying, selling and bartering.** Prices shift with what the town lacks. Bring iron to a town whose mine collapsed and it pays double.
- **Pym the Merchant** is on every floor with different stock. **A Bramwick** runs most alchemy shops. Everyone else belongs to their floor.
- Different floors favour different races, so towns feel like different countries.
- **Reputation [Added]:** each town remembers you. Friends get discounts, secrets and a free bed.

---

## 9. Dungeons, enemies and events

- **3 to 6 dungeons per floor.** Built from hand-made rooms joined in a new order per world. Mix of fight rooms, trap rooms, loot rooms, secret rooms, puzzle rooms and a boss room. Some have no traps at all, and players will not know which.
- **Structures, timed encounters and the Index** are described in **`WORLD.md`**.
- **Enemies** come in families (beasts, undead, constructs, plants, sea, spirits, folk) with new looks and new moves by floor. Boars, skeletons, zombies and necromancers start on floor 1.
- **Wardens:** all 100 have different ideas behind the fight, not just different looks. See `FLOORS.md`.
- **Random events: 10 per floor, 1,000 in total.** Written in batches of ten floors so each fits its place. Mix per floor: about 3 fights, 3 meetings, 2 discoveries, 1 weather or world change, 1 very strange thing. At least one per floor should be worth telling a friend about.
- **Sea events** on water floors: kraken attacks that break the boat while you repair it, ghost ships, whirlpools, whale roads.

---

## 10. After floor 100

**The Unwritten:** endless floors mixing pieces of biomes, enemies and Wardens, harder each time, with leaderboards by depth. Finds rebuild the empty floor 100 into the players' own town. Details come later.

---

## 11. Look and sound

- **Stylized and clean.** Simple, readable bodies with real detail where the eye goes: faces, hands, weapons, armor trim. This is how "simple characters" and "detailed models" are both met.
- Strong silhouettes: tell any race or enemy apart in shadow.
- Each floor has a **three-color palette**, one landmark visible from far away, and its own music.
- Birdsong stops when danger is near.

---

## 12. Rules for whoever builds this

1. Build one floor at a time, playable at the end of every step. Do floor 1, stop, get it judged, then continue in batches (2 to 10, 11 to 20, and so on).
2. All numbers live in data files, never buried in code.
3. Test in multiplayer every time, not at the end.
4. Never ship below 60 frames per second on the target PC to fit in something pretty.
5. No names, characters, music or designs from other games or shows.
6. Every outside asset is logged with its source and license.
7. When something is broken or unfinished, say so plainly.
