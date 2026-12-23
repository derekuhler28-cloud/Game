# HUNDREDFOLD: Technical Plan

Versions checked 23 December 2026.

## 1. Tools

| Need | Choice | Why |
| --- | --- | --- |
| Engine | **Unity 6.7 LTS** (6000.7.1f1) | Current recommended long-term version, supported for about two years |
| Graphics | Universal Render Pipeline (URP) | Fast, and used by most Quest games |
| Multiplayer | Netcode for GameObjects 3.3, with Unity Relay and Lobby | Official. Join by code while testing. Can also run on a dedicated server, needed for public 16-player lobbies |
| World loading | Addressables | Loads the world in pieces |
| VR | **OpenXR**, Unity OpenXR: Meta, XR Interaction Toolkit | Works on Quest now and on PC headsets later |
| Moving by hand | Another Axiom's GorillaLocomotion (MIT) as a starting point | Free, even in a game that is sold. Keep their license text |
| Voice | Unity Vivox | Party and nearby voice, with mute. Check price before release |
| Input, pathing | Input System, AI Navigation | Standard Unity packages |
| Models | **Blender 5.3**, driven by Python scripts | Tested: runs in the cloud session and exports FBX |
| Versions of files | Git with LFS, in its own **private** repository | Game files are large |

**Target headsets: Meta Quest 2, 3 and 3S** (Quest Pro should work too). The owner wants as many headsets as possible.
- **Everything is built to run on Quest 2 first.** Quest 3 and 3S get sharper pictures, more detailed far-off scenery and more full-detail players. The game itself is identical, and they all play together.
- **Quest 1 is not possible.** Meta says builds using its Platform SDK v51 or newer will not launch on it, and we need current tools for party and safety features. It also draws only about half of what a Quest 2 can.
- **Deadline:** Meta stops taking *new* Quest 2 games after **December 2027**. To be on Quest 2 in the store, a first version must be submitted before then.
- The owner's own model is still unknown. If it is a Quest 1, they need a newer headset to test.

## 2. How a floor stays fast in a headset

Meta's own guide numbers for busy multiplayer games, per frame:

| | Quest 2 | Quest 3 / 3S | Our limit |
| --- | --- | --- | --- |
| Separate things drawn (draw calls) | 80 to 200 | 200 to 300 | **150 on Quest 2**, 250 on Quest 3 |
| Triangles | 750,000 to 1 million | 1.3 to 1.8 million | **750,000 on Quest 2**, 1.3 million on Quest 3 |
| Frames per second | 72 | 72 | **72, never less** |

- The floor is a grid of **128 m tiles**, 12 by 12. Only nearby tiles are fully detailed. Far ones become simple shapes, and the Rim is a painted backdrop.
- Ground comes from a **seed plus hand-placed areas**. Every player builds the same ground, so it is never sent over the network.
- Lighting is mostly painted in, with one sun and simple round shadows under characters. No screen-wide effects.
- Enemies only think within about 60 m of a player. At most 8 can be near one player at once, on every headset, so fights are the same for everyone.
- Budgets: 5,000 triangles for a player, 3,000 for an enemy, 15,000 for a Warden, one material each. Trees and rocks are drawn in bulk.
- The nearest 4 players are full detail on Quest 2 and 6 on Quest 3. The rest are simple.
- Item beams are one cheap see-through shape each.
- Dungeons load separately, underneath the world.
- **Speed is measured in the headset at every step**, not guessed on the PC.

## 3. Multiplayer rules for code

- The **server decides** everything that matters: damage, loot, XP, coins, who owns an item. A headset asks, then shows.
- While testing, one player's device plays the part of the server. The code never assumes that, so moving to a real server later is a setting, not a rewrite.
- Your own hands and movement respond instantly. Head and both hands are sent about 20 times a second and smoothed for others.
- **Swings and parries are judged on the player's own headset**, then sanity-checked by the server: right distance, possible speed, right rhythm.
- **Every item has a unique id and an owner id.** The server refuses any grab, use or store by someone else and sends back "Error: this is another player's item."
- **Drops are only sent to the party that earned them.** Other headsets never receive the data, so no cheat can reveal it.
- Safe zones and PvP rules are checked by the server.
- Characters are saved online with version numbers and backups.

## 4. Everything is data

Items, enemies, skills, races, classes, NPCs, quests, events and floors are data files. Adding a sword or an event never needs new code. Balance formulas live in one place and have automatic tests.

**Abilities are built from parts.** Each is a data file made of blocks: how it is used (tap, hold, place), its shape (slash, bolt, beam, circle, dash), what it does, and how it looks and sounds. About 25 blocks cover the whole list in `ABILITIES.md`, so new abilities are mostly mixing blocks. Your own headset shows the ability at once and the server confirms the damage.

**Flying is a movement mode** built into the player controller from the start, even though nobody unlocks it until floor 10. Every floor is tested with a flier so nobody can escape the map.

**Items come from `data/items.csv`**, built by `data/build_items.py`. Unity imports it directly, so changing a number there changes the game.

**Slowing time per character:** *The Long Second* cannot use Unity's global time setting, because some players stay fast. Every enemy and projectile gets its own speed value, set by the server. It affects everything within 40 m. **Slowed players keep normal view and hands** (slowing someone's real hands causes sickness); their pushes, abilities and damage are weakened instead. This is built in from the combat step, since adding it later would mean rewriting combat.

**The watch is a frame with pages.** Each page is its own prefab that registers itself, reads game data, and never talks to another page. That is what lets it connect to everything.

**One body:** you see your own hands, sleeves and chest. Others see your head, chest and hands, with arms worked out in between.

**Difficulty is one data file** of multipliers and switches that the server sends to everyone. Enemy moves carry a tag for the lowest difficulty that uses them.

## 5. Models and animation

**Made by us in Blender:** the player body (head, chest, hands) with sliders, all races, weapons, armor, enemies, Wardens, buildings, key props. Townsfolk share one upper-body skeleton.

**Free sources:**

| Source | Use | License |
| --- | --- | --- |
| Quaternius Universal Animation Library 1 and 2 | Townsfolk and enemy moves (upper body where there are no legs) | CC0: free for anything |
| KayKit, Kenney | Placeholder props while building | CC0 (check each pack) |
| Mixamo | Gaps in enemy moves | Free in games, but **raw files may not be shared**, so never in a public repository |
| Poly Haven, ambientCG | Ground and stone textures | CC0 (check each) |

Every download goes in `ASSETS_LICENSES.md` with link and license. Animations we cannot find, we make in Blender. Expect monsters with unusual bodies, like boars and hydras, to need that.

**Honest limit:** the first script-built people and animals were rejected as too low quality. This chunky, legless style is much closer to what scripts can do, but it still has to be proven: one hand, one head and one skeleton get judged before anything else is modelled. If they are not good enough, we use bought or free packs.

## 6. Build order

Each step ends with something to try in the headset. We do not start the next until the current one feels right.

| Step | You will be able to |
| --- | --- |
| **0. Setup** | Open the project and see your own hands in the headset |
| **1. The floor and the watch** | Stand on a plain flat floor, look at your wrist, tap the **Tallywatch** and use the menu. Every page opens. Settings work. You can push an item into the Bag and pull it out |
| **2. Hands as feet** | Run, jump, climb and swing around a small playground on that floor |
| **3. Together** | Use the watch to make a party, share a code and join friends. Leave an item on the floor and see that nobody can steal it. Tested up to 16, with stand-in players |
| **4. Feel** | Fight a skeleton and a boar with sword, shield, bow and magic sword. **Parry.** First real abilities |
| **5. A character** | Make a character: races, customization, levels, skill points, gear with powers |
| **6. Loot** | Beat a small boss, see the colored beams, choose who gets what. A second party sees only its own |
| **7. Safe and unsafe** | A small safe zone with a dangerous field around it. PvP rules |
| **8. The land** | Cross the full floor by hand, with day, night, trees, lake and swimming |
| **9. Latchford** | Visit the first town with talking people, shops and Pym |
| **10. Trades** | Chop, mine, fish properly, cook and brew |
| **11. Down below** | Play all five dungeons |
| **12. Brannoch** | Find and beat the first Warden |
| **13. Alive** | Everything else on floor 1: all towns, quests, events, music, polish |
| **Judge it** | You decide whether floors 2 to 10 go ahead |

Not on floor 1: boats at sea, mounts, Tithe Stones, race Awakenings. They arrive on the floors that need them. Public lobbies with strangers open only after dedicated servers and the safety tools are ready.

## 7. Biggest risks

| Risk | What we do |
| --- | --- |
| **Size.** 100 floors at about 1.8 square km each is about 180 square km. Much smaller than the PC plan, still far more than a small team builds by hand | Floors are mostly made by rules, with hand-made highlights. Floor 1 builds the tools that make later floors much faster |
| Motion sickness | Comfort rules, and testers who are new to VR at every step |
| **Claude cannot feel VR.** It can test logic and look at pictures, not judge comfort or feel | The owner tries every build in the headset and says what is wrong in plain words |
| 16 players in a headset | Simple far bodies, tested with stand-ins from step 3 |
| **Server bills** for public lobbies | Free friend hosting until the game is worth it. Work out the price before opening to the public |
| Players ruining it for others | Safe towns, no stealing, marks, mute, block, report |
| Big but empty | Density rule, tested by crossing with a stopwatch |
| Multiplayer bugs | Multiplayer from step 3, tested at every step |
| Lag | Speed measured at every step, not fixed at the end |
| 1,000 samey events | Written per floor, in batches, never auto-filled |
| Balance across 100 levels | One set of formulas with tests |

## 8. Setting up

Unity runs on your PC, so building happens in **Claude Code on that PC**, opened in the game's folder. **You do not need to plug in the headset until Unity is ready (part C).**

### A. On the PC
1. Install **Unity Hub**, then Unity **6.7 LTS**. While installing, tick **Android Build Support** with its two extras (SDK and JDK). Quest runs on Android.
2. Create a new project named `Hundredfold` with the **Universal 3D** template.
3. Copy this `hundredfold` folder's contents into the project folder, so `CLAUDE.md` sits beside `Assets`.
4. Install Python 3.10 or newer and `uv`.
5. In Unity: **Window > Package Manager > + > Add package from git URL** and paste
   `https://github.com/CoplayDev/unity-mcp.git?path=/MCPForUnity#main`
6. In Unity: **Window > MCP for Unity > Configure All Detected Clients**.
7. Open Claude Code in the project folder and say: *"Read CLAUDE.md and start step 0."* Claude adds the VR packages.

This add-on is free, open source and not made by Unity.

### B. Developer mode (once)
Meta's rules: the account must belong to someone **18 or older**. If you are younger, a parent or guardian does this part with their own account.
1. Make a free developer organization at `developers.meta.com/vr/manage/organizations/create`.
2. Verify the account there, with a phone number or a payment card.
3. In the **Meta Horizon** phone app: headset icon > your headset > **Headset Settings** > **Developer Mode** > on.
4. On Windows, install Meta's **Oculus ADB Drivers**.

### C. Plug it in
1. Use a **USB-C cable that carries data**. Some cables only charge.
2. Put the headset on and choose **Always allow from this computer** when it asks about USB debugging.
3. In Unity, **Build And Run** puts the game on the headset. After that it runs without the cable.

An older **Rift** or **Rift S** is different: it only works plugged into a gaming PC and cannot run Quest builds by itself. The **first Quest** cannot run this game; see section 1.

**Checked:** Meta's setup pages, 23 December 2026. **Not yet checked:** that every VR package works on Unity 6.7 exactly. If one does not, use the newest Unity 6 version it supports.
