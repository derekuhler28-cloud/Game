# HUNDREDFOLD: Controls, Abilities and Awakenings

**What you hold and wear decides what you can do.** Swap your weapon and Z, X and C become different moves.

Ideas here are original or loosely inspired by old mythology (spears that never miss, cloaks that hide you), which anyone may use. No names or moves come from other games or shows.

## 1. Controls

Everything can be rebound. Gamepad gets its own layout.

| Key | Does |
| --- | --- |
| **Left click** | Light attack. Three-hit combo: quick, quick, then a **heavier third hit** |
| **Right click** | Heavy attack. Slow and big: boom, then boom. Hold to charge. With a bow, aims |
| **Q** | Dash |
| **T** | Skill book |
| **Z  X  C  V  B** | Weapon abilities 1 to 5, depending on what you hold |
| **F** | Hold to block. **Tap just before a hit to parry** |
| **R** | Race ability. **Hold R** for your awakened form or wings, once earned |
| **G** | Class signature |
| **Left Alt / Caps Lock** | Ring 1 / Ring 2, if the ring has an active power |
| **H** | Armor ability, if your chestplate has one |
| **1 to 6** | Hotbar: weapons, food, potions, tools |
| **Shift** | Hold to sprint |
| **Left Ctrl** | Crouch and sneak, or go down when flying or swimming |
| **Y** | Switch between third person and first person |
| **Mouse wheel** | Zoom. All the way in becomes first person |
| **Middle click** | Lock on to a target |
| **Space** | Jump, or go up when flying or swimming |
| **E** | Talk, pick up, use |
| **Tab / M / J** | Inventory / map / the Index |

**Combos:** light, light, heavy launches a small enemy. Dash then light is a lunge. Abilities can interrupt the end of any attack, so moves flow together. "Dodge" and "dash" mean the same move everywhere in these files.

### Camera: third person and first person
Works like Skyrim's: play in either view, swap at any moment, even mid-fight.
- **Third person:** over the shoulder, adjustable distance and side.
- **First person:** you see your own arms, weapon, sleeves and gloves. Every weapon has proper first-person animations for swinging, drawing, blocking and casting.
- **Both are fair.** Damage, reach and timing are identical. In first person a soft marker at the screen edge warns of attacks from behind, since you cannot see them.
- Spins, flips and transformations keep a steady camera in first person so nobody gets motion sick. A setting can switch those moves to third person for a moment.
- Field of view, head bob and camera shake can be changed or turned off.

## 2. How abilities work

### Three ways to use one
- **Tap:** happens at once.
- **Hold:** press to charge, aim with the mouse, let go to fire. Longer hold, stronger result.
- **Place:** hold to show a target circle on the ground, let go to drop it there.

### Rules
- Abilities cost **mana** and have a **cooldown**, shown on screen beside the key.
- **Mana refills by itself over time.** Hitting things does not give mana, unless you wear a rare leech item. See "Mana" below.
- Damage is a percent of weapon power. One light hit is 100%.
- Your party's abilities never hurt you, and their effects fade when they would block your view.
- Swapping weapons does not reset cooldowns.
- A **shield's** ability goes on **B**. If the weapon already uses B, the weapon wins.

### How many abilities a weapon has

| Rarity | Usual number |
| --- | --- |
| Common | 0 or 1 |
| Uncommon | 1 |
| Rare | 1 or 2 |
| Epic | 2 or 3 |
| Mythic | 3 or 4, one of them unique |
| Golden | 5, two of them unique |

- **Silent weapons:** any rarity can roll with **no abilities**. They hit **25% harder**. Simply strong, and all your mana is free for rings and armor.
- Ordinary weapons draw abilities from the lists below. Named weapons have fixed sets.
- The same sword can drop with different abilities, so two copies are worth comparing.

### Mana
Everyone starts with **100 mana** and regenerates **2 per second** in a fight, three times that out of combat. An average ability costs about 25, so regeneration is worth building for.

| Passive source | Adds |
| --- | --- |
| **Mind** stat | Bigger pool and faster regeneration |
| Gear traits (rings, robes, amulets, staves) | +0.2 to +1.5 per second each |
| Mage, Spellblade and Mender skill trees | Up to +1.5 per second |
| Elf | +15% regeneration on top of their larger pool |
| Food and tea | +0.5 to +2 per second for 30 minutes. A good reason to bring a chef |
| Potions | A burst at once, or steady for a minute |
| Mender's *Bellsong* circle | +1 per second for allies standing in it |

Regeneration in a fight stops at **8 per second** from all sources.

**Leech items** are the only way to get mana by hitting. They are rare on purpose:

| Item | Rarity | Effect |
| --- | --- | --- |
| Thirsting Blade (sword) | Mythic | Hits give 3 mana, but you regenerate half as fast |
| Mosquito Charm (necklace) | Rare | Critical hits give 4 mana |

Mana leeching stops at 6 per second, so fast weapons cannot make it endless.

**The Leech Ring drains health instead.** Each light hit sticks a wriggling red leech on the exact spot you struck. It pulses, and a thin red thread runs from it to your health bar. Each leech gives **0.4% of your maximum health per second for 5 seconds**, with up to 3 on at once. All health drain together stops at 3% of your maximum per second.

### Parrying
Tap **F** just before a hit lands. Get it right and you take **no damage**, the attacker reels, and you have about a second and a half for a counter that hits for **double**.

- **Timing:** a 0.2 second window on Normal (0.28 on Easy, 0.16 on Hard). If you are early but still holding F, it becomes a normal block, so trying is never a disaster. Mashing F shrinks the window.
- **Reading it:** a **white glint** on the enemy's weapon means it can be parried. A **red glint** means it cannot: dodge.
- **The feel:** a hard ring of metal, a spark, and a very short freeze.
- **Arrows and spells** can be parried too. Arrows drop. A shield sends them back.
- **Bosses** do not reel from one parry. Each one fills a large part of the stagger bar, and three or four good ones open them up.
- **Friends:** a parry starts a combination strike, so a teammate can follow up.

| Weapon | Its parry |
| --- | --- |
| Shield | Widest window, 0.27 seconds |
| Sword, magic sword | Standard |
| Rapier, daggers | Tighter window, 0.15 seconds, but the counter hits for triple |
| Greatsword, axe, hammer | Knocks smaller enemies flat |
| Spear, staff, scythe | Pushes the attacker away |
| Bow, longbow, crossbow | A shove. No counter, but room to breathe |

Items can build on it: *Duelist's Band* (epic ring) makes each parry strengthen your next ability by 30%, and *Mason's Grips* give back stamina.

### Elements

| Element | Effect it leaves |
| --- | --- |
| Fire | Burns over time |
| Lightning | Jumps to a nearby enemy |
| Frost | Slows, then freezes |
| Wind | Pushes, pulls and lifts |
| Light | Marks the target. Allies who hit it heal a little |
| Shadow | Weakens the target's damage |

**Mixing [Added]:** some elements react, even between players. Frost then a heavy hit *shatters*. Fire plus wind makes a *firestorm*. Lightning on wet targets hits everyone in the water.

## 3. Weapon abilities

Damage is percent of weapon power, at full charge. CD is cooldown in seconds.

<!-- ABILITIES:START -->
### Sword
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Air Slash | Tap | A blade of light flies forward and cuts through everything in line | 180 | 15 | 6 |
| Crossing Cut | Tap | Dash through the enemy, then an X opens on them a moment later | 220 | 20 | 9 |
| Riposte | Tap | Brief stance. If hit, take nothing and strike back | 300 | 15 | 12 |
| Rising Moon | Tap | Leaping upward slash that lifts small enemies | 170 | 15 | 8 |
| Blade Ward | Tap | Three spinning swords circle you and hit whatever comes close | 240 | 25 | 16 |
| Seven Petals | Tap | Seven fast cuts, the last one wide | 350 | 35 | 18 |
| Horizon | Hold | One perfect, level cut across everything in front | 420 | 40 | 24 |
| Thrown Oath | Hold | Throw the sword. Press again to teleport to it | 200 | 20 | 14 |

### Greatsword
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Earthsplitter | Tap | Slam the ground and send a shockwave rolling forward | 280 | 25 | 11 |
| Whirl | Hold | Spin for as long as your stamina lasts | 400 | 30 | 18 |
| Falling Tower | Place | Leap and crash down on the circle | 340 | 30 | 16 |
| Unstoppable | Tap | Shoulder charge that cannot be interrupted | 200 | 15 | 12 |
| Fault Line | Tap | Crack the ground. It erupts again after two seconds | 360 | 35 | 20 |
| Headsman | Hold | Slow overhead blow, double on enemies under 25% health | 450 | 40 | 26 |
| Flat of the Blade | Tap | Swat arrows and small enemies back where they came from | 160 | 10 | 8 |
| Giant's Reach | Tap | The blade doubles in length for eight seconds | 0 | 40 | 40 |

### Rapier
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Needle | Tap | Long lunge that ignores half of armor | 190 | 15 | 6 |
| Hundred Stings | Hold | A blur of thrusts while held | 380 | 30 | 17 |
| Pinpoint | Tap | Creates a weak point on the target for six seconds | 60 | 15 | 14 |
| Silver Feint | Tap | Step aside and leave an image that enemies attack | 120 | 20 | 12 |
| Last Word | Tap | Stronger for each hit landed without being hit | 420 | 30 | 22 |
| Comet Thrust | Hold | Fly forward as a streak of light, straight through | 330 | 30 | 18 |

### Spear
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Never-Miss | Hold | Thrown spear that bends toward its target, then returns | 240 | 20 | 10 |
| Skewer | Tap | Rush and carry a small enemy into a wall | 230 | 20 | 11 |
| Vault | Tap | Pole-vault over an enemy and strike from above | 200 | 15 | 9 |
| Fence of Spears | Place | Ghostly spears rise in a line and stop anything charging | 210 | 25 | 18 |
| Thornburst | Hold | The tip lodges, then bursts into barbs | 370 | 35 | 21 |
| Wheel Guard | Hold | Spin the spear to block everything from the front | 140 | 20 | 15 |
| Skyfall Lance | Place | A giant spear of light drops from above | 440 | 45 | 28 |

### Daggers
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Shadowstep | Tap | Appear behind the target | 100 | 15 | 8 |
| Fan of Knives | Tap | Throw a spread of blades | 180 | 15 | 7 |
| Open Vein | Tap | Deep cut that bleeds, stacking three times | 230 | 15 | 10 |
| Smoke | Tap | Vanish in a cloud. Enemies lose you | 0 | 25 | 22 |
| Pinball | Tap | Bounce between up to five enemies | 350 | 35 | 18 |
| Twin Fang | Tap | Two stabs. Triple damage from behind | 200 | 20 | 10 |
| Loan Shark | Tap | Steal a buff from the target and wear it | 90 | 20 | 20 |

### Sickles and scythe
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Reap | Tap | Wide sweep that heals you for each enemy hit | 200 | 20 | 10 |
| Chain Hook | Hold | Throw a sickle on a chain and drag the target in | 120 | 15 | 9 |
| Harvest Moon | Hold | A glowing circle cut that grows as you charge | 390 | 35 | 21 |
| Boomerang Moon | Tap | The scythe flies out and back, hitting twice | 260 | 25 | 13 |
| Crop Circle | Place | A ring that slows and bleeds anyone inside | 270 | 30 | 19 |
| Soul Tax | Tap | Mark an enemy. When it dies you get mana back | 110 | 10 | 14 |
| Final Row | Tap | Three marching sweeps, each wider | 360 | 30 | 18 |

### Axe and hammer
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Sunder | Tap | Breaks armor for ten seconds | 200 | 20 | 12 |
| Homeward Axe | Hold | Throw the axe. It cuts again on its way back | 260 | 20 | 12 |
| Anvil Drop | Place | A ghostly anvil falls and stuns | 300 | 30 | 18 |
| Thunderclap | Tap | Strike the ground and knock everyone near you down | 220 | 25 | 14 |
| Lumber | Tap | Chop low, then high. Huge against plants and wood | 270 | 20 | 12 |
| Aftershock | Hold | Each half second of charge adds another ring | 430 | 40 | 25 |
| War Drum | Tap | Beat your weapon. The party attacks faster for eight seconds | 0 | 35 | 35 |

### Shield
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Shield Toss | Tap | Bounces between three enemies and returns | 190 | 15 | 9 |
| Rampart | Hold | A wall of light in front of you that allies can shoot through | 0 | 30 | 24 |
| Bash | Tap | Short stun | 130 | 10 | 8 |
| Debt Repaid | Tap | Release all damage blocked in the last ten seconds | 380 | 25 | 22 |
| Guardian Leap | Tap | Jump to an ally and take the next hit for them | 0 | 20 | 16 |
| Mirror Face | Tap | Send the next spell back at its caster | 250 | 25 | 20 |

### Bow
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Three of a Kind | Tap | Fires three arrows at once. **Uses three arrows** | 240 | 15 | 8 |
| Supercharged Arrow | Hold | Draw deep. The arrow glows and pierces everything | 380 | 30 | 17 |
| Homing Flight | Tap | Five arrows curve toward different targets. Uses five | 300 | 30 | 16 |
| Arrow Rain | Place | A volley falls on the circle. Uses ten | 360 | 35 | 21 |
| Ricochet | Tap | One arrow jumps between four enemies | 230 | 20 | 11 |
| Grapple Arrow | Tap | Pulls you to where it lands | 0 | 15 | 12 |
| Tumble Shot | Tap | Roll and fire. The next draw is instant | 150 | 10 | 7 |
| Splitting Arrow | Hold | Bursts into a cone of splinters halfway | 280 | 25 | 14 |
| Whistler | Tap | A screaming arrow that draws enemies to where it lands | 60 | 15 | 18 |

### Longbow
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Mile Shot | Hold | Longer distance means more damage | 440 | 35 | 24 |
| Pin to Earth | Tap | Nails the target's shadow to the ground | 170 | 20 | 14 |
| Falling Star | Place | Shoot straight up. It comes down much bigger | 410 | 40 | 25 |
| Steady Breath | Tap | Time slows slightly for you while you aim | 0 | 25 | 25 |
| Twice-Told Arrow | Tap | A ghost repeats your last shot | 250 | 20 | 13 |

### Crossbow
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Rapid Crank | Hold | Empties a magazine of bolts. Uses eight | 360 | 30 | 18 |
| Blast Bolt | Tap | Sticks, ticks, explodes | 270 | 25 | 13 |
| Snare Bolt | Place | A trap that holds whoever steps in it | 110 | 15 | 14 |
| Kickback | Tap | Point-blank shot that throws you backward to safety | 190 | 15 | 9 |
| Turret | Place | Plant the crossbow. It fires on its own for ten seconds | 380 | 40 | 30 |
| Tether Bolt | Tap | Ties two enemies together. Damage to one hurts both | 120 | 25 | 20 |

### Staff
| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Fireball | Hold | Bigger the longer you hold | 230 | 18 | 6 |
| Meteor | Place | A burning rock falls on the circle and leaves flames | 480 | 55 | 30 |
| Wall of Flame | Place | A line of fire that burns whoever crosses | 290 | 30 | 18 |
| Spark Chain | Tap | Lightning jumps between five enemies | 240 | 22 | 9 |
| Storm Pillar | Place | A cloud strikes the same spot six times | 390 | 40 | 22 |
| Ball Lightning | Tap | A slow orb zaps everything it passes | 310 | 30 | 16 |
| Ice Lance | Hold | Pierces, and hits harder on slowed enemies | 240 | 20 | 8 |
| Glacier | Place | Raises ice you can climb or hide behind | 160 | 30 | 20 |
| Deep Winter | Tap | Freezes everything near you | 280 | 45 | 28 |
| Gale | Tap | A gust that shoves enemies and speeds allies | 120 | 18 | 10 |
| Cyclone | Place | Drags enemies into its middle | 300 | 38 | 22 |
| Featherstep | Tap | The party runs faster and falls slowly for ten seconds | 0 | 25 | 30 |
| Sunbeam | Hold | A steady beam while you hold it | 400 | 40 | 20 |
| Mending Light | Place | A circle that heals allies | 0 | 35 | 18 |
| Dawnbreak | Tap | A flash that blinds and marks | 180 | 25 | 16 |
| Grasping Dark | Place | Hands hold enemies still | 170 | 25 | 17 |
| Hollow Orb | Tap | Weakens whoever it hits and swallows enemy shots | 260 | 28 | 15 |
| Borrowed Dead | Tap | The last enemy killed fights for you for fifteen seconds | 300 | 50 | 35 |

### Magic sword
Each has one element built in.

| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Storm Lance | Hold | Charge lightning in the blade, aim, let go: a bolt, or a **full beam** when fully charged | 400 | 35 | 17 |
| Flashstep | Tap | Become lightning and cut everything between here and there | 230 | 20 | 10 |
| Ember Edge | Tap | The sword burns for ten seconds and slashes throw fire | 280 | 30 | 20 |
| Phoenix Arc | Tap | A swooping bird of flame | 290 | 28 | 14 |
| Rimecut | Tap | A slash that leaves a line of ice spikes | 240 | 22 | 11 |
| Winter's Edge | Hold | Freeze the target. The next heavy shatters it | 350 | 35 | 20 |
| Galeblade | Tap | Three air slashes that curve inward | 260 | 22 | 11 |
| Eye of the Wind | Tap | Pull enemies in, then cut in a circle | 320 | 32 | 17 |
| Daybrand | Tap | A light strike that heals the party for part of the damage | 210 | 28 | 15 |
| Verdict | Place | A sword of light falls and leaves a safe circle | 390 | 42 | 25 |
| Nightcut | Tap | A slash through the shadow that ignores blocking | 250 | 22 | 11 |
| Second Shadow | Tap | Your shadow copies your attacks for eight seconds | 320 | 40 | 28 |
### Instrument
These cost **Breath**, the Hushbreaker's own resource, shown here in the Mana column.

| Ability | Use | What happens | Dmg | Mana | CD |
| --- | --- | --- | --- | --- | --- |
| Quickpick | Tap | Six seconds of notes at double speed | 320 | 25 | 15 |
| Snapped String | Tap | One string whips out and wraps a target | 190 | 15 | 9 |
| Runaway Reel | Hold | Notes bounce between enemies while held | 340 | 32 | 18 |
| Pied Step | Hold | Small enemies follow you while you play | 0 | 25 | 24 |
| Long Breath | Hold | A ribbon of sound you steer with the mouse | 310 | 28 | 15 |
| Whirlwind Trill | Place | Notes spin on the circle and lift enemies | 260 | 25 | 14 |
| Big Blast | Hold | One enormous note that flattens everything ahead | 420 | 40 | 23 |
| Boom Boom Boom | Tap | Three sound shells, each bigger than the last | 330 | 30 | 16 |
| Call to Arms | Tap | The party's next heavy hit does 40% more | 0 | 30 | 28 |
| Ground Roll | Hold | Rolling beats shake the floor around you | 370 | 35 | 20 |
| Skin Drum | Tap | A ring of force throws enemies back | 180 | 15 | 10 |
| Marching Orders | Tap | Party speed up, enemy speed down | 0 | 28 | 26 |
| Toll | Tap | One strike that echoes four times | 390 | 36 | 21 |
| Bell Jar | Place | A glass dome traps small enemies in ringing sound | 220 | 30 | 20 |
| Resonance | Tap | Everything your echoes touched rings again | 350 | 34 | 22 |
| Sour Note | Tap | Interrupts an enemy ability | 120 | 12 | 12 |
| Encore | Tap | Repeats your last song at full strength, free | 0 | 40 | 40 |
| Hush Now | Place | Silence falls on the circle. No enemy abilities inside | 0 | 35 | 32 |
<!-- ABILITIES:END -->

## 3b. The Hushbreaker

*The music class.* The enemy of this world is silence, so a loud enough song is a weapon. It is a support fighter that rewards rhythm. (The inspiration is the Bard from Terraria's Thorium mod. The class, songs, ring and rules here are our own.)

**Breath.** Instruments use Breath instead of mana: 100 at the start, refills by itself at 5 per second. Anyone can pick up an instrument, but Hushbreakers have double Breath and far stronger songs.

**The Sound Ring.** While an instrument is out, a thin circle sits around your crosshair. Its outer edge shows your Breath. A marker moves around it, and gold sections show when to play. Hit gold and the note is **perfect**: 50% more damage and your **Streak** grows. Miss and you still play, just weaker. It is never a wall, always a bonus.

Each family plays differently:

| Family | Instruments | What it feels like | The ring |
| --- | --- | --- | --- |
| **Strings** | Banjo, lute, fiddle, harp | **Very fast, low damage.** A spray of notes | Many small gold ticks. Click along with them |
| **Brass** | Trumpet, horn, tuba | **Boom. Boom. Boom.** Slow heavy sound shells | One gold band. Hold to fill, let go inside it |
| **Winds** | Flute, pipes, whistle | A stream you steer | A gold arc drifts. Keep the marker inside it |
| **Drums** | Drum, kettledrum, washboard | Shock waves around you | The ring closes in. Hit as it touches the edge, left for low, right for high |
| **Bells** | Handbells, carillon, gong | One huge hit, long echoes | One small gold point. Wait for it |

**Streak and songs.** Playing also helps everyone within 20 m. The first perfect notes start your current **song**, and Streak raises it to level 2 and 3:

| Song | Level 1 | Level 2 | Level 3 |
| --- | --- | --- | --- |
| **Marching Song** | +4% damage | +7% | +10% |
| **Hearth Song** | Heal 0.3% health per second | 0.5% | 0.8% |
| **Road Song** | +5% speed | +8% | +12% |
| **Stone Song** | +4% defense | +7% | +10% |
| **Bright Song** | +0.4 mana per second | +0.8 | +1.2 |

Two songs can be active at once. The class signature on **G** is ***Break the Silence***: a chord that stuns the Hushed, ends enemy buffs and lifts both songs to level 3 for 10 seconds.

**Solo it still works:** songs help you too, and full-Streak damage equals the other classes. A setting replaces the ring's timing with sound or controller rumble, or makes every note count as good for players who cannot use rhythm timing.

## 4. Named weapons (examples)

Every named weapon gets its own look, story and set. These show the range.

| Weapon | Type | Rarity | Abilities |
| --- | --- | --- | --- |
| **Plain Tom** | Sword | Common | None. Silent, reliable, slightly rusty |
| **Miller's Regret** | Greatsword | Rare | **Z** Earthsplitter |
| **The Quiet Mountain** | Hammer | Mythic | **None at all.** The hardest-hitting weapon of its level |
| **Bandit's Apology** | Daggers | Uncommon | **Z** Open Vein |
| **Three Sisters** | Bow | Rare | **Z** Three of a Kind, **X** Tumble Shot |
| **Voltgrass** | Magic sword, lightning | Epic | **Z** Storm Lance, **X** Flashstep |
| **Kilnheart** | Staff, fire | Epic | **Z** Fireball, **X** Meteor, **C** Wall of Flame |
| **Whalebone Oath** | Spear | Epic | **Z** Never-Miss, **X** Thornburst |
| **Mooncalf** | Scythe | Mythic | **Z** Reap, **X** Boomerang Moon, **C** Harvest Moon, **V** *Low Tide*: enemies you have hit are all pulled to you |
| **Azhrakar's Last Tooth** | Greatsword | Mythic | **Z** Earthsplitter in fire, **X** Falling Tower, **C** *Crownfire*: breathe a cone of dragon flame |
| **The Hundredth Nail** | Hammer | Golden | **Z** Sunder, **X** Anvil Drop, **C** Aftershock, **V** *Hammer Down*: nail a boss in place for three seconds, **B** *Unfinished Work*: every ability you used in the last minute goes off again |
| **Oriel's Promise** | Magic sword, light | Golden | **Z** Air Slash, **X** Daybrand, **C** Verdict, **V** *Hold the Sky*: a dome nothing can enter for five seconds, **B** *The Count Comes Right*: revive the whole party, once per fight |

## 5. Rings

Two at once. Some are quiet stat rings, some have a power on **Left Alt** (ring 1) or **Caps Lock** (ring 2). These are favorites; all 60 are in `ITEM_LIST.md`.

| Ring | Rarity | Kind | What it does |
| --- | --- | --- | --- |
| Copper Band | Common | Passive | +3% health |
| Runner's Loop | Uncommon | Passive | +6% stamina, sprinting costs less |
| Angler's Knot | Uncommon | Passive | Fish bite sooner |
| Ember Signet | Rare | **Active** | Shoots a jet of fire where you aim (CD 12) |
| Frostbite Ring | Rare | **Active** | The next hit freezes (CD 18) |
| Magpie Ring | Rare | Passive | +15% coins. Small shiny things roll toward you |
| Hollow Ring | Rare | Passive | Standing still for three seconds makes you hard to notice |
| Bellwether Ring | Epic | Passive | A perfect dodge rings a stunning bell |
| Ring of the Second Step | Epic | **Active** | Return to where you were four seconds ago (CD 30) |
| Beekeeper's Band | Epic | **Active** | Release a swarm that follows your target (CD 25) |
| Widow's Promise | Epic | Passive | Share 15% of an ally's damage. You both deal 8% more |
| Gambler's Ring | Epic | **Active** | One of six effects, good or bad (CD 20) |
| Stormcaller's Seal | Mythic | **Active** | Lightning hits your last five targets at once (CD 40) |
| Ring of Nobody | Mythic | **Active** | Invisible for eight seconds. Attacking ends it (CD 60) |
| The Ninth Ring | Mythic | Passive | Every ninth hit lands nine times, softly |
| Handful of Dawn | Golden | **Active** | A small sun follows you, burning foes and healing friends (CD 90) |

## 6. Armor

Five pieces: helmet, chestplate, gloves, legs, boots. Accessories are separate, see `ITEMS.md`. **Only chestplates can have an H ability**, so there is never too much to press. Epic and better pieces can have passives.

### Chestplates
| Chestplate | Rarity | Always on | Press H |
| --- | --- | --- | --- |
| Padded Coat | Common | Nothing special | None |
| Ironmoor Plate | Rare | +6% defense | None |
| **Thornmail of the Hedge Knight** | Epic | Returns 10% of damage taken, +8% defense | **Returns 50% for 10 seconds** (CD 75) |
| Diver's Harness | Epic | Breathe underwater twice as long | An air bubble the party can share (CD 60) |
| Stormcoat | Epic | Being hit charges you up | Release it all as a shock wave (CD 45) |
| Robe of Many Pockets | Epic | Potions work 20% better | Throw every potion effect at once (CD 90) |
| **Phoenix Cuirass** | Mythic | **Below 10% health: a ring of fire bursts out and you return to full health** (CD 10 min) | None |
| Glacier Heart | Mythic | Attackers are slowed | Become ice for four seconds: no damage, no moving (CD 90) |
| Mantle of the Moor | Mythic | Faster at night | Turn into a wolf for fifteen seconds (CD 120) |
| The Empty Suit | Mythic | None. Highest defense of its level | None |
| Keeper's Vestment | Golden | A shield grows while you avoid damage | Give the whole party your shield (CD 90) |

### Other pieces
| Piece | Rarity | Effect |
| --- | --- | --- |
| Watchman's Helm | Rare | Shows enemies about to attack from behind |
| Crown of Bad Ideas | Mythic | Abilities cost health instead of mana |
| Gloves of the Quick Draw | Epic | First hit after swapping weapons does 40% more |
| Mason's Grips | Rare | Parries give back stamina |
| Heron Boots | Epic | Walk on water while moving |
| Boots of the Late Arrival | Rare | +25% speed out of combat |
| Trousers of Great Dignity | Epic | Cannot be knocked over |
| Cloak of Leaves | Rare | Hidden while crouching in plants |
| Raven Cloak | Mythic | Dodging leaves crows that peck enemies |
| Brannoch's Eye (necklace) | Mythic | See enemies through walls while standing still |

**Set bonuses [Added]:** some armor belongs to a set. Three pieces give a small bonus, all five give a large one. There are 41 sets.

### Fairness limits
- All "survive death" effects share **one 10-minute cooldown**, and each works once per boss fight.
- Returned damage from all sources stops at **75%**, and a single return cannot take more than 1% of a Warden's health.
- Cooldown reduction stops at 40%.
- Freezes and stuns get shorter each time on bosses.

## 7. Race awakenings

Each race has **three awakenings**. Each is earned in a **trial on a particular floor**, and different races go to different floors. Friends can come along and help, but only the owner of the trial can finish it.

- **From the start:** tap **R** for your small racial move.
- **Awakening I:** hold **R** to enter your **awakened form**. Your look changes.
- **Awakening II:** the form gets stronger, and you choose **one of two** permanent perks.
- **Awakening III:** the final form, with one ultimate move.

Most forms last 20 seconds with a 90-second cooldown. **Angelfolk and Demonfolk wings work differently, see below.**

<!-- AWAKENINGS:START -->
| Race | Tap R at the start | I: floor | I: awakened form | II: floor | II: stronger | III: floor | III: final form and ultimate |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Angelfolk** | *Benediction*, small party shield | 10 | **Wings.** Fly and rain light from above | 40 | Longer, higher. Healing feathers fall under you | 81 | *Seraph*: six wings. Call down a pillar of dawn |
| **Demonfolk** | *Bargain*, health for damage | 11 | **Wings.** Fly and throw hellfire | 31 | Dive-bomb. Kills refill stamina | 83 | *Archfiend*: horned giant form. The ground opens |
| **Sparkpelt** | *Static Rush*, shocking dash | 16 | *Stormcoat*: every hit chains lightning | 34 | Run up walls and across water | 87 | *Living Bolt*: become lightning and strike everywhere |
| **Dwarf** | *Stonestance*, cannot be moved | 14 | *Ironblood*: metal skin, blows shake the ground | 35 | Pull ore from the earth as armor | 80 | *Mountain King*: huge, with a hammer of living rock |
| **Elf** | *Clear Sight*, shows weak points | 12 | *Starsight*: arrows and spells curve to weak points | 42 | A second spirit archer beside you | 76 | *Eldest*: time slows for all but your party |
| **Fishfolk** | *Blood in the Water* | 8 | *Tidecaller*: swim through a wave you carry with you | 30 | Shark, ray or eel beast shape | 73 | *Leviathan*: flood the arena and rule it |
| **Human** | *Second Wind*, recover | 15 | *Resolve*: stronger the lower your health | 33 | Keep one extra weapon ability on **R** | 78 | *Uncounted*: use any party member's awakened form |
| **Mossborn** | *Rootgrip*, snare | 13 | *Bloom*: healing flowers where you walk | 36 | Grow a treant companion | 75 | *Oldgrowth*: become a great tree. Allies near you cannot die |
| **Gravenfolk** | *Keystone*, become a statue | 45 | *Living Marble*: flying stone shards guard you | 62 | Wake statues to fight for you | 85 | *Colossus*: grow to the size of a Warden |
<!-- AWAKENINGS:END -->

### The trials (first awakening)

| Race | Floor | Trial |
| --- | --- | --- |
| Fishfolk | 8, The Hundred Isles | Swim down past where the light ends, and choose to come back |
| Angelfolk | 10, Castle Emberhold | Climb the tallest burning tower with your wings bound. Then jump |
| Demonfolk | 11, Honeyfield | A voice offers you three easy deals. The trial is in the wording |
| Elf | 12, Elderglass | Shoot one arrow blindfolded, after listening for a whole night |
| Mossborn | 13, The Tangle | Plant yourself and survive the moving maze until dawn |
| Dwarf | 14, Toadstool Hollow | Hold up a collapsing cave until everyone else is out |
| Human | 15, Riverbraid | Fight the Ferryman's champion with no armor and no abilities |
| Sparkpelt | 16, Wolfmoor | Outrun the wolves across the whole moor in one night |
| Gravenfolk | 45, Hearthhold | Stand unmoving in the cold until your heart starts to beat |

Second and third trials are designed with their floors.

### Flying

Only **awakened Angelfolk and Demonfolk** can fly. Hold **R** to open or fold your wings.

| | Awakening I | Awakening II | Awakening III |
| --- | --- | --- | --- |
| Highest above the ground | 12 m | 16 m | 20 m |
| Stamina lasts about | 12 s | 18 s | 25 s |

- **Flying drains stamina the whole time.** At zero you glide down and cannot fly again for 15 seconds.
- **Attacking from the air costs mana.** Left click throws bolts of light or hellfire, right click is a dive attack. Bolts do 70% of normal damage, because you are safer up there.
- A heavy hit knocks you out of the sky.
- **Every Warden from floor 10 up has an answer to fliers:** a leap, a throw, a roar, a grab. Flying is a strong moment, never a way to skip the fight.
- You cannot fly over the Rim, and dungeon ceilings are low.
- Other races' awakened forms are tuned to be just as strong in a boss fight.
