# START HERE: handoff from the planning chat

You are the Claude running on the owner's Windows PC. Another Claude, in a cloud chat, planned this game with the owner. That chat cannot reach the PC, so **you do the building**. This file is what that chat knew. Written 23 December 2026.

## The owner
- Not a coder. Often talks by voice, so expect misheard words ("phishing" means fishing).
- Wants you to do as much as possible yourself. Give **one simple step at a time**, in plain words, no jargon.
- Likes high quality and will say so bluntly when something looks bad. Show things early.
- Has a Quest 2 or Quest 3 and is not sure which. Tests every build.
- Does all buying personally. Ask before installing anything.

## The game in short
**Hundredfold** (working title): a VR action RPG for **Quest 2, 3 and 3S**, made in Unity. You move with your arms like Gorilla Tag. A tower of 100 worlds, each with a hidden boss. Lobbies of 16, parties of 4, safe towns, PvP everywhere else, and a watch on your wrist that is the menu for everything.

It is original. Copy no names, looks, maps or music from any other game or show. It has nothing to do with Pocket Pirate, which shares the GitHub repository. Leave those files alone.

## Get the full plan
If you only have this one file, download the rest:
- Repository: `https://github.com/derekuhler28-cloud/Game`
- Branch: `claude/adoring-ramanujan-0zljxg`
- Copy what is inside the `hundredfold` folder into the Unity project folder, next to `Assets`. Ignore everything else there.

Clone it somewhere outside the Unity project, then copy. That repository is **public**: never push the Unity project, paid assets or raw Mixamo files to it.

Then read, in this order: `CLAUDE.md`, `docs/VR.md`, `docs/MULTIPLAYER.md`, `docs/TECH_PLAN.md`. Open `docs/watch_mockup.html` to see the watch menu. Read the other docs when you need them.

## Where things stand
- **Done:** the whole plan, 1,038 items as data, the story, the floor 1 design and map, and the clickable watch sketch.
- **Not done:** everything in Unity. There is no game code yet. Nothing has been tried in a headset.
- **Last known on the PC:** Unity was open on the screen where you pick a template. The owner was told to pick the **VR** template (not Universal 3D, which the plan's section 8 says) and name the project `Hundredfold`. Check whether that happened.

## Do this now
1. Look at what exists: is there a `Hundredfold` project, which Unity version, is it open? The plan wants Unity 6.7 LTS with Android Build Support. If theirs is different, say so and ask before changing it.
2. Get the full plan (above).
3. Check for Git, Python 3.10 or newer, and `uv`. Ask before installing what is missing.
4. Add the free Unity add-on. Either add it to `Packages/manifest.json` or use Package Manager > + > Add package from git URL:
   `https://github.com/CoplayDev/unity-mcp.git?path=/MCPForUnity#main`
5. In Unity: Window > MCP for Unity > Configure All Detected Clients. The owner may need to start a new Claude session afterwards. If so, tell them to say: *"Read START_HERE.md and carry on."*
6. **Prove the connection** by naming the objects in the open scene. Do not claim it works until you have.
7. Do **step 0** in `docs/TECH_PLAN.md` section 6: the owner sees their own hands in the headset. Headset setup is in section 8, parts B and C. Developer mode needs an account holder aged 18 or older, so a parent may have to do that part.
8. Stop and let the owner try it.
9. Then **step 1: a plain flat floor and the watch menu.** The owner said this menu is the most important part of the game and must be built first so everything else can connect to it.

If computer use is available and the owner has allowed it, you may use it for the setup clicks. Once the add-on works, use that instead.

## Decisions the owner made
- Watch on the wrist. Tap it to open the menu: party, bag, gear, skills, map, quests, index, settings.
- Push an item into the watch to store it. Pull it out to use it.
- Nobody can steal items, even off the ground. They see **"Error: this is another player's item."**
- Boss drops are seen only by the party that earned them. Each has a beam of light in its rarity color.
- Up to 16 players in a lobby, one floor per lobby. Towns are safe, outside is kill or be killed.
- No leggings. (Boots were dropped too, because nobody has legs.)
- Quest 2 and newer only.
- Hitting things never gives mana, except rare leech items. Parrying matters. Three difficulties. The bard class is called Hushbreaker.
- One floor at a time. Floor 1 first, then the owner judges it.

## Chosen by Claude, not yet confirmed by the owner
Raise these when they come up, and change them freely:
- Dying to another player costs 10% of carried coins and never gear.
- Floors are 1.5 km across instead of the original 6 km, to save people's arms.
- The chunky, colorful painted look, instead of the realistic and anime looks the owner asked for before the game became VR.
- Warden arenas are not safe zones.

## Known problems and limits
- The first script-made people and animals looked bad and the owner rejected them. Prove one hand, one head and one skeleton before modelling more.
- Quest 1 cannot run this. New Quest 2 games must be submitted to Meta by December 2027.
- Public 16-player lobbies need a paid monthly server. The cost has not been worked out. Testing with friends should be free.
- Not checked: that every VR package works with Unity 6.7.
- You cannot feel VR. Never say something is comfortable or fun. Ask the owner.
