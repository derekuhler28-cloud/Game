# HUNDREDFOLD: Technical Plan

Versions checked 23 December 2026.

## 1. Tools

| Need | Choice | Why |
| --- | --- | --- |
| Engine | **Unity 6.7 LTS** (6000.7.1f1) | Current recommended long-term version, supported for about two years |
| Graphics | Universal Render Pipeline (URP) | Fast, suits a stylized look |
| Multiplayer | Netcode for GameObjects 3.3, with Unity Relay and Lobby | Official, made for small co-op, join by code |
| World loading | Addressables | Loads the world in pieces |
| Input, camera, pathing | Input System, Cinemachine, AI Navigation | Standard Unity packages |
| Models | **Blender 5.3**, driven by Python scripts | Tested: runs in the cloud session and exports FBX |
| Versions of files | Git with LFS, in its own **private** repository | Game files are large |

**Target PC (assumption, please confirm):** GTX 1660 or similar, 16 GB RAM, 1080p at 60 fps.

## 2. How a 6 km floor stays fast

- The floor is a grid of **512 m tiles**, 12 by 12. Only tiles near a player load. Far ones become simple shapes.
- World centre is at 0,0, so nothing is more than 3 km out. That avoids the shaking you get far from the centre in large Unity worlds.
- Ground comes from a **seed plus hand-placed areas**: rules make the hills and forests, and people-made parts (towns, dungeons, boss) are placed on top. Every player builds the same ground from the same seed, so it is never sent over the network.
- Enemies only exist within about 150 m of a player. Beyond that they are just data.
- Trees are drawn in bulk by the graphics card. A tree turns into a real object only when someone hits it. Chopped trees are saved as a short list of ids.
- Dungeons load separately, underneath the world.
- Budgets: 15,000 triangles for a hero, 8,000 for an enemy, 40,000 for a Warden, each with cheaper far versions. At most 40 active enemies.

## 3. Multiplayer rules for code

- The **host decides** everything that matters: damage, loot, XP, inventory changes. Other players' games ask, then show.
- Your own movement responds instantly.
- Items are created, moved and destroyed only by the host, each with a unique id, so duplicates cannot happen.
- Characters save on each player's PC, worlds on the host's. Friendly co-op does not need heavy anti-cheat.
- Saves have a version number and keep three backups.

## 4. Everything is data

Items, enemies, skills, races, classes, NPCs, quests, events and floors are data files. Adding a sword or an event never needs new code. Balance formulas live in one place and have automatic tests.

**Abilities are built from parts.** Each is a data file made of blocks: how it is used (tap, hold, place), its shape (slash, bolt, beam, circle, dash), what it does, and how it looks and sounds. About 25 blocks cover the whole list in `ABILITIES.md`, so new abilities are mostly mixing blocks. Your own screen shows the ability at once and the host confirms the damage.

**Parries are judged on the defender's own screen**, then sent to the host. Otherwise internet delay would make good parries fail.

**Flying is a movement mode** built into the player controller from the start, even though nobody unlocks it until floor 10. Every floor is tested with a flier so nobody can escape the map.

**Items come from `data/items.csv`**, built by `data/build_items.py`. Unity imports it directly, so changing a number there changes the game.

**Slowing time per character:** *The Long Second* cannot use Unity's global time setting, because some players stay fast. Every character, enemy and projectile gets its own speed value, set by the host. This is built in at step 1, since adding it later would mean rewriting combat.

**Two views:** the body is one model that others see. In first person you see a separate pair of arms wearing the same gear, playing matching animations. Hits are worked out from the character, not the camera, so both views are equal. This adds animation work: every weapon needs both sets.

**Difficulty is one data file** of multipliers and switches that the host sends to everyone. Enemy moves carry a tag for the lowest difficulty that uses them.

## 5. Models and animation

**Made by us in Blender:** the player body with sliders, all races, weapons, armor, enemies, Wardens, buildings, key props. One shared humanoid skeleton, so every humanoid animation works on every race.

**Free sources:**

| Source | Use | License |
| --- | --- | --- |
| Quaternius Universal Animation Library 1 and 2 | Running, swimming, sword combos, farming, zombies, more | CC0: free for anything |
| KayKit, Kenney | Placeholder props while building | CC0 (check each pack) |
| Mixamo | Gaps such as greatsword and longbow moves | Free in games, but **raw files may not be shared**, so never in a public repository |
| Poly Haven, ambientCG | Ground and stone textures | CC0 (check each) |

Every download goes in `ASSETS_LICENSES.md` with link and license. Animations we cannot find, we make in Blender. Expect monsters with unusual bodies, like boars and hydras, to need that.

**Honest limit:** script-built models start stylized and simple. Faces and big bosses will take several rounds with your feedback.

## 6. Build order

Each step ends with something to play. We do not start the next until the current one feels right.

| Step | You will be able to |
| --- | --- |
| **0. Setup** | Open the project, with Unity connected to Claude |
| **1. Feel** | Run, dodge, **parry** and fight a boar and a skeleton with sword, bow and magic sword in a small test field, with real abilities on Z, X and C, in third and first person |
| **2. Together** | Do the same with friends using a join code |
| **3. A character** | Make a character: 7 races, first look at customization, levels, skill points, inventory, rings and armor with powers |
| **4. Loot** | Fight a small boss, see drops on the Lot Stone, argue, trade |
| **5. The land** | Run across the full 6 km floor with day, night, trees, lake and swimming |
| **6. Latchford** | Visit the first town with talking NPCs, shops and Pym |
| **7. Trades** | Chop, mine, fish properly, cook and brew |
| **8. Down below** | Play all five dungeons |
| **9. Brannoch** | Find and beat the first Warden |
| **10. Alive** | Everything else on floor 1: all towns, quests, events, music, polish |
| **Judge it** | You decide whether floors 2 to 10 go ahead |

Not on floor 1: boats at sea, mounts, Tithe Stones, race Awakenings. They arrive on the floors that need them.

## 7. Biggest risks

| Risk | What we do |
| --- | --- |
| **Size.** 100 floors at 28 square km is about 2,800 square km, far beyond what big studios build by hand | Floors are mostly made by rules, with hand-made highlights. Floor 1 builds the tools that make later floors much faster |
| Big but empty | Density rule, tested by running across with a stopwatch |
| Multiplayer bugs | Multiplayer from step 2, tested at every step |
| Lag | Speed measured at every step, not fixed at the end |
| 1,000 samey events | Written per floor, in batches, never auto-filled |
| Balance across 100 levels | One set of formulas with tests |

## 8. Connecting Unity

Unity runs on your PC, so building happens in **Claude Code on that PC**, opened in the game's folder.

1. Install **Unity Hub**, then Unity **6.7 LTS**.
2. Create a new project named `Hundredfold` with the **Universal 3D** template.
3. Copy this `hundredfold` folder's contents into the project folder, so `CLAUDE.md` sits beside `Assets`.
4. Install Python 3.10 or newer and `uv`.
5. In Unity: **Window > Package Manager > + > Add package from git URL** and paste
   `https://github.com/CoplayDev/unity-mcp.git?path=/MCPForUnity#main`
6. In Unity: **Window > MCP for Unity > Configure All Detected Clients**.
7. Open Claude Code in the project folder and say: *"Read CLAUDE.md and start step 0."*

This add-on is free, open source and not made by Unity. Unity has its own version, which needs a trial or subscription to its AI beta.
