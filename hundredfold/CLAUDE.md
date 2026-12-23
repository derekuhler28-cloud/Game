# HUNDREDFOLD (working title)

3D open-world co-op action RPG in Unity, 1 to 4 players. A tower of 100 worlds, each with a hidden boss (Warden). Built one floor at a time. **This project is unrelated to Pocket Pirate, the browser game that shares the repository.**

## Read when needed
- `docs/MASTER_PROMPT.md`: the full brief. Read the matching section before building any system.
- `docs/LORE.md`: story, factions, recurring characters. Read before writing any dialogue or quest.
- `docs/FLOORS.md`: all 100 floors, one line each.
- `docs/FLOOR_01.md`: complete spec for floor 1, the current target.
- `docs/ABILITIES.md`: controls, every weapon ability, rings, armor, awakenings, flying. Read before any combat or item work.
- `docs/TECH_PLAN.md`: tools, architecture, budgets, build order, Unity setup.

## Status
Design written, waiting for the owner's review. No Unity project yet. Next: step 0 in `TECH_PLAN.md`. **Update this section whenever a step is finished.**

## Facts to never get wrong
- 4 players max, host decides, multiplayer working from step 2 onward.
- Floors are 6 km across. Base run is 5 m/s, so 20 minutes. The Rim is the only wall.
- Rarity: Common gray, Uncommon green, Rare blue, Epic purple, Mythic red, Golden gold.
- Gear cannot be leveled. Only golden scales with the player. Over-level gear works at reduced power.
- Bosses drop 1 to 3 items, **one copy each**. Coins and XP go to everyone. Solo players earn the most XP each.
- Level cap 100, 100 skill points. Humans get 105.
- Seven trades, each to level 100, each with its own tree. Fishing is deep on purpose.
- Tithe Stone every 5th floor: five items in, one random item out.
- Only **awakened** Angelfolk and Demonfolk fly: low, short, drains stamina. Three awakenings per race, on different floors.
- Gear decides abilities: weapons have 0 to 5 on Z X C V B. Left click light, right click heavy, F block, R race, G class, Q and T rings, H chestplate.
- Mana regenerates passively. **Hitting never gives mana**, except through rare leech items. Parry: tap F just before a hit.
- Three difficulties: Easy, Normal, Hard. Host picks. Same item odds on all. Hard means smarter enemies, not just more health.
- Pym the Merchant (black cloak) is on every floor.
- Unity 6.7 LTS, URP, Netcode for GameObjects 3.3, Blender 5.3 models.

## How to work here
- One build step at a time. Stop for the owner to play and judge.
- The owner is not expected to read code. Explain in plain words what to try and what to look for.
- Numbers go in data files, never in code.
- Test with at least two players before calling anything done.
- Log every outside asset and its license. Never commit raw Mixamo files to a public repository.
- No names, music, characters or designs from Sword Art Online or any other work.
- If the design changes, update the docs in the same commit.
