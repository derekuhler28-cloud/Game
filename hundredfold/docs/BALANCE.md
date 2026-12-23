# HUNDREDFOLD: Balance

**The rule: everything is built around the player's health.** Health is decided first. Enemy damage is then set as a *share of that health*, so a boar on floor 1 and a dragon on floor 90 are both fair. We never raise player health to survive a number we made too big.

All values are for Normal difficulty and are starting points to be tuned by playing.

## 1. Health

**Health = 100, plus 2 per level after the first, plus 4 for each of the first 50 Vigor points and 2 for each one after.**

| Level | No Vigor | A quarter of points in Vigor | Half in Vigor | All in Vigor |
| --- | --- | --- | --- | --- |
| 1 | 100 | 100 | 100 | 104 |
| 10 | 118 | 126 | 138 | 158 |
| 25 | 148 | 172 | 196 | 248 |
| 50 | 198 | 246 | 298 | 398 |
| 75 | 248 | 324 | 396 | 498 |
| 100 | 298 | 398 | 498 | 598 |

- A level 100 character has about **300 health with no points in it, 400 for most players, 500 for a tough one and 600 at the very most.** Numbers stay small enough to read at a glance.
- The first 50 points are worth twice as much, so putting everything in health is allowed but not the best choice.
- Gear, food, songs and blessings can add up to 35% more in total.
- **Healing is a percent of your maximum**, so potions never become useless.
- Out of combat you recover 2% per second.

## 2. Damage enemies do

"Expected health" is the *quarter of points* column above. Before armor:

| Attack | Share of expected health | At level 1 | At level 50 | At level 100 |
| --- | --- | --- | --- | --- |
| Small hit | 8% | 8 | 20 | 32 |
| Normal hit | 13% | 13 | 32 | 52 |
| Heavy hit | 24% | 24 | 59 | 96 |
| Elite heavy hit | 32% | 32 | 79 | 127 |
| Warden normal hit | 18% | 18 | 44 | 72 |
| Warden big hit | 40% | 40 | 98 | 159 |
| The one attack you must dodge | 60% | 60 | 148 | 239 |

- From full health, **no single attack kills a player of the right level** on Normal, even with no Vigor and no armor.
- The biggest hits always have the longest warning.
- An enemy above your level does 4% more per level, and one below does 4% less.

## 3. Damage you do
- **Item power** = (10 + 4 × level) × rarity. One light sword hit does that much.
- Might, Finesse and Mind add 0.6% damage per point to their weapons.
- **Enemy health** is set by how many sword hits it should take, using an uncommon weapon of the same level:

| Enemy | Hits | Health at level 1 | At level 50 | At level 100 |
| --- | --- | --- | --- | --- |
| Small (rat, spider) | 3 | 48 | 724 | 1,414 |
| Normal (boar, skeleton) | 6 | 97 | 1,449 | 2,829 |
| Tough (crawler, knight) | 9 | 145 | 2,173 | 4,243 |
| Elite | 45 | 724 | 10,867 | 21,217 |

Wardens are tuned by time instead: 4 to 7 minutes for the party size, with rests built in, because real arms get tired.

"One hit" means a full swing in the weapon's own rhythm. Swings faster than that do less, so arm speed never breaks these numbers. See `VR.md` section 5.

## 4. XP

- **A normal enemy of level L gives 10 + 2L XP.** Elites give 4 times, dungeon bosses 30 times, Wardens 60 times.
- Each level needs more kills' worth of XP than the last.

| Level you are leaving | Normal kills' worth of XP |
| --- | --- |
| 1 | 23 |
| 5 | 68 |
| 10 | 108 |
| 25 | 198 |
| 50 | 315 |
| 75 | 413 |
| 99 | 497 |

### Quests are the best XP, because they are hard
Most quests can be **repeated**. Story quests happen once.

| Quest type | Worth, in normal kills | Rough time | What makes it difficult |
| --- | --- | --- | --- |
| Errand | 10 | 5 min | Nothing. A gentle one |
| **Hard** | 40 | 8 min | Real fight or real puzzle. Expect to use everything you have |
| **Brutal** | 80 | 12 min | Special rules. Most players fail the first time |
| **Nightmare** | 150 | 20 min | Built for a prepared party. Gives a chance at a skill book |

- Repeats give 75%. There is no daily limit.
- Failing gives a little XP for how far you got.
- Difficulty comes from **conditions**: no healing, darkness, a time limit, protecting someone, two bosses at once, one life. Never just more health.

### Night hunting
Skeletons, zombies and other night creatures come out in numbers and give **50% more XP**. It is a proper way to level, and riskier the longer you stay. After midnight stronger ones start to appear.

Expected XP per hour, compared with ordinary daytime fighting:

| Activity | XP per hour |
| --- | --- |
| Fighting by day | 100% |
| Repeating Hard quests | 125% |
| Night hunting | 150% |
| Repeating Brutal quests | 167% |
| Repeating Nightmare quests, if you win | 188% |

Enemies 10 or more levels below you give no XP.
