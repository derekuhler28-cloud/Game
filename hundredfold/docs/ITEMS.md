# HUNDREDFOLD: Items

Every item is listed in `ITEM_LIST.md`, with full numbers in `data/items.csv`.

## 1. What you can wear

| Armor (3) | Accessories (5) | Other |
| --- | --- | --- |
| Helmet | Ring 1 | Weapons on shoulders and hips, and a shield |
| Chestplate | Ring 2 | Skill book |
| Gloves | Necklace | Four belt pouches |
| | Cloak | |
| | Charm | |

**No leggings and no boots**, because nobody in the tower has legs (see `VR.md`). The three armor pieces share the protection five used to give: chestplate 50%, helmet 30%, gloves 20%. Gloves matter more in this game than in most, since your hands do everything, so many gloves change how you move.

**[Reading]** Five accessory slots in total, two of them rings and one a necklace. The last two are a cloak and a charm (a small lucky object on your belt, seen on the model).

**Armor weights:** Light (fast, quiet, good for magic), Medium, Heavy (toughest, shorter dash). A full set at your own level blocks:

| | Common | Rare | Epic | Mythic | Golden |
| --- | --- | --- | --- | --- | --- |
| Light | 10% | 13% | 15% | 18% | 20% |
| Medium | 15% | 20% | 22% | 26% | 29% |
| Heavy | 22% | 27% | 31% | 36% | 39% |

The formula: blocked share = armor ÷ (armor + 10 × (10 + 4 × enemy level)). Total damage reduction from everything stops at 60%.

**How it looks:** every armor set gets its own Blender model in the chunky painted style of `ART_SHORTLIST.md`. You see your own gloves, sleeves and chest. Friends see all of it.

## 2. How stats scale
- An item has a **first floor** where it can start dropping, and it can drop on any later floor at a higher level. A Miller's Regret found on floor 40 is a floor 40 weapon.
- Strength depends on the level it dropped at and its rarity. It never changes after that, except golden items, which follow your level.
- Slow weapons hit harder and fast weapons hit less, so damage over time is close to even. Weapons with no abilities hit 25% harder.

## 3. Random traits
Each drop rolls its own traits, so two of the same item can be very different. Common 0, uncommon 1, rare 2, epic 3, mythic 3, golden 4. Higher rarity rolls better numbers.

| Trait | Range | Trait | Range |
| --- | --- | --- | --- |
| Sharp: damage | 2 to 8% | Hearty: maximum health | 2 to 6% |
| Keen: critical chance | 2 to 6% | Sturdy: defense | 2 to 6% |
| Brutal: critical damage | 5 to 20% | Tireless: stamina | 3 to 10% |
| Quick: attack speed | 2 to 7% | Fleet: move speed | 1 to 4% |
| Flowing: mana per second | 0.2 to 1.5 | Deep: maximum mana | 5 to 25 |
| Ready: shorter cooldowns | 2 to 7% | Kind: healing given | 3 to 12% |
| Burning, Shocking, Freezing, Gusting, Shining, Shading: adds an element | 3 to 10% | Warded: one element resisted | 4 to 15% |
| Slayer's: one enemy family | 5 to 15% | Heavy-handed: stagger | 4 to 14% |
| Steady: parry window | 0.01 to 0.03 s | Slippery: dash distance | 4 to 12% |
| Prospector's, Forester's, Angler's, Cook's: trade bonus | 4 to 15% | Greedy: coins | 4 to 15% |
| Studious: XP | 1 to 4% | Lucky: material drops | 3 to 10% |
| Vampire's: health per kill | 0.5 to 2% | Echoing: ability repeats weakly | 2 to 6% chance |

## 4. Curses
About **1 in 25** gear drops of uncommon or better is cursed. **A cursed item is 25% stronger than normal**, so it is tempting. The curse is always shown in red before you pick it up, never hidden. An item can have up to two.

| Curse of... | What it does |
| --- | --- |
| **Vanishing** | If you die, this item is gone forever, no matter how good it is |
| **Binding** | You cannot take it off until the curse is removed |
| **Hunger** | Food lasts half as long |
| **Glass** | You take 12% more damage |
| **Lead** | Your dash is shorter and costs more |
| **Whispers** | The item talks. It gives away your position when sneaking |
| **Rust** | Weakens slowly each hour, and refreshes if washed in rain |
| **Debt** | 20% of coins you earn disappear |
| **Echoes** | Every enemy you kill has a small chance to rise again |
| **Magnetism** | Arrows and spells bend toward you |
| **The Moth** | Enemies see you from further away at night |
| **Butterfingers** | A heavy hit can knock the weapon from your hands |
| **Envy** | Weaker for each friend with better gear |
| **Loneliness** | 15% weaker near friends, and 10% stronger alone |
| **Thirst** | Mana refills 30% slower |
| **Thin Blood** | Healing works 25% less |
| **The Clown** | Your hands squeak on everything you touch |
| **Mirrors** | 5% of the damage you deal comes back |
| **The Hunted** | Once a day, something comes looking for you |
| **Silence** | You make no sound at all, and the Hushed always notice |

**Removing them:** a **Scroll of Unbinding** (epic) removes one curse, and the item loses its extra 25%. The **Greater Scroll** (mythic) removes every curse and *keeps* the strength. Scrolls come from quests, deep dungeons and sometimes Pym.

## 5. Blessings
Much rarer: about **1 in 400** gear drops. They can also be added to **any** gear with a **Scroll of Blessing**. One per item.

| Blessing of... | What it does |
| --- | --- |
| **Return** | If you drop, sell or lose it, it comes back at dawn |
| **The Hearth** | Heals 1% health per second out of combat |
| **Second Chances** | Once a day, a killing blow leaves you on 1 health |
| **Morning** | Damage +10% for ten minutes after sunrise |
| **The Shepherd** | Friends near you take 4% less damage |
| **Open Hands** | Coins and XP +5% for the whole party |
| **Clear Water** | You cannot be poisoned |
| **Warm Wool** | Cold and frost never slow you |
| **The Steady Bell** | Stuns last half as long |
| **Kindling** | The first ability in each fight is free |
| **Green Thumbs** | Gathering sometimes gives double |
| **The Open Road** | +6% speed outside towns |
| **Deep Breath** | Mana or Breath refills 15% faster |
| **Good Company** | Reviving takes half as long |
| **The Last Lamp** | You glow stronger as health drops: up to 12% damage |
| **Honest Weight** | Works at full power even above your level |
| **Sharpened Luck** | Critical hits have a 10% chance to hit twice |
| **Unbroken** | Your parry can never fail completely: a miss blocks half |
| **The Songbird** | Birds warn you of every ambush |
| **Someone's Love** | +3% to everything. The item has a name stitched into it |

An item can have a curse **and** a blessing.

## 6. Skill books
**Thirty exist, and all are very rare.** Equip one in its own slot and press **Y**. No class or level needed.

- **Where:** secret rooms, Nightmare contracts, a few special events and Wardens. Expect to find your first around floor 5 and a handful in a whole playthrough.
- Reading one adds it to your collection. You can change which one is equipped at any bell.
- Only one copy drops, so parties will argue.
- *The Long Second*: for 6 seconds, everything within 40 m runs at half speed, **including your friends**, while you move normally. If another player uses theirs too, you both move freely. When yours runs out you slow down like everyone else, until theirs ends.

The full list is in `ITEM_LIST.md` under Skill book.
