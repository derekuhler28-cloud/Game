# HUNDREDFOLD: Lobbies, Parties, Loot and PvP

This file wins over any other file that disagrees with it. Numbers marked † are guesses until tested.

## 1. Lobbies
- **One lobby is one floor, with up to 16 players.** Climbing the Stair moves your party to a lobby on the next floor.
- **Public:** the watch finds one with room. **Private:** made with a code, for friends only. Playing alone in a private lobby is fully supported.
- Your party always stays together. If a lobby has no room for all of you, you are sent to another.
- **You own your progress:** level, gear, trades, quests, opened floors and choices follow you to any lobby. The lobby only owns the weather, the time, the trees and who is in it.
- Story people react to *your* story. See the story check in `LORE.md`.
- Trees and ore grow back after about 10 minutes, so a busy lobby is never stripped bare.
- Public lobbies are always **Normal**. Private lobbies choose Easy, Normal or Hard.
- A lobby is about 4 full parties. If a floor feels empty, monsters fill it. If it feels crowded, more lobbies open.

## 2. Parties
- **1 to 4 players.** Made and joined on the watch, or by **bumping fists** with someone and both choosing yes.
- Party members see each other's names, health and beams of light through walls. They **cannot hurt each other**.
- XP is shared as in `MASTER_PROMPT.md` section 3.

## 3. Boss loot: your party only
- **Each party that fights a boss gets its own drops.** Nobody outside the party can see them, touch them or know what they were. A solo player counts as a party of one.
- To earn drops, a party must do at least **10%** † of the boss's health in damage, or have spent most of the fight healing or tanking it. Tagging it once gives nothing.
- **Inside the party there is still one copy of each item**, so four friends can still argue about the ring. Coins and XP go to everyone.
- Boss health grows with the number of players who are really fighting it.
- After it falls, a boss is back in about 10 minutes † for the next party. Its loot chance for you is full once per in-game day.
- Normal monsters work the same way: drops only show for the party that did the work.

### The beam
Every item a boss drops sends up **a beam of light in its rarity color**, visible across the arena to your party only.

| Rarity | Beam |
| --- | --- |
| Common | Short, pale gray glow, knee high |
| Uncommon | Green, as tall as a person |
| Rare | Blue, tree height, soft hum |
| Epic | Purple, slowly turning, tall |
| Mythic | Red, up into the clouds, a deep note and a shake in your hands |
| Golden | Gold, all the way to the top of the sky, turns everything nearby to sunrise, and every bell on the floor rings once |

Others in the lobby hear the bells for a golden, but never learn who got what.

### Who gets it
Touch a beam and it asks each party member **Want** or **Pass** on their watch. One wants it: theirs. Two or more: **talk it out, roll, or duel**. No agreement in two minutes means it rolls. The beam goes out when somebody owns it.

## 4. Your items are yours
- **To store:** grab something and push it into your watch. It shrinks, spins in with a click, and is in your **Bag**.
- **To take out:** open the Bag page, grab the item and pull. It grows to full size in your hand.
- **Nobody can steal.** Every item has an owner. You can put your sword on the ground, walk off and come back.
- If someone else grabs it, their hand passes through it, buzzes, and red words appear: **"Error: this is another player's item."**
- Items left lying around return to your Bag after 5 minutes †, or at once if you leave the lobby. Nothing is ever lost by dropping it.
- **To give or trade on purpose:** use *Trade* on the watch. Both see what is offered and both confirm, twice for epic and better. Holding an item out and picking *Give* works for small things like food.
- Fired arrows, thrown weapons and placed traps always come back to you or count as used.

## 5. Safe towns, dangerous everywhere else
**Safe zones:** every town, the Waking Stone where you arrive, each Stair, and a small ring around every bell. Inside, players cannot be hurt and weapons do nothing to people. The edge is a ring of lanterns, and your watch turns **green** inside and **red** outside.

**Everywhere else is kill or be killed.** Any player who is not in your party can fight you, and you can fight them. You never have to.

### Keeping it fair
| Rule | Why |
| --- | --- |
| Stepping out of a safe zone gives a 5 second † warning on your watch | Nobody is surprised |
| Entering a town while fighting does not protect you until 8 seconds † after the last hit between you | No hit and hide |
| You come back in a town, and are untouchable until you leave it | No spawn killing |
| Killing someone 10 or more levels below you gives nothing, and your damage to them is cut by half | No bullying new players |
| Killing the same person again within 15 minutes † gives nothing | No farming one person |
| Player against player damage is 50% † of normal, stuns are half as long, and healing is reduced | Fights last long enough to be fun |
| Abilities that hold a player still last 1 second at most | Losing control feels awful in VR |
| Leaving the game in the middle of a fight leaves your body there for 15 seconds † | No quitting to escape |

### What dying to a player costs
You drop **10% of the coins you are carrying**, and the winner gets them. **You never lose gear, items, levels or XP.** Coins in the bank are safe. The one exception stays: an item with the Curse of Vanishing is gone, and it never goes to the killer.

### Marks
- Killing players who did not fight back gives you a **Red Mark** for 30 minutes †. Others see it on your watch, town guards refuse to trade, and beating a marked player pays a bounty.
- Fighting back in self-defence never marks you.
- The first time you leave Latchford, Aldous explains all of this in under 20 seconds.

### Warden fights
The Warden's arena is **not** a safe zone, so another party can turn up. Two things stop it being ruined: every party that helps gets its own loot, so joining in is worth more than attacking, and players who arrive while the Warden is fighting must push through a closing gate that gives 30 seconds † of notice. *Test this carefully. If it spoils boss fights, make arenas party-only.*

## 6. How it runs
- **While testing with friends:** one player's headset or PC hosts, joined by code. Free.
- **For public 16-player lobbies:** a **dedicated server** has to run the game, because a player who hosts could cheat, and 16 players is too much for one headset to host and draw. **Servers cost money every month once the public plays.** The price depends on player numbers and is not worked out yet.
- The server decides all damage, drops, coins and ownership. Characters are saved online, not on the headset, so items cannot be copied.
- Code is written for a separate server from the first networked step, even while a friend is hosting, because changing later means rewriting it.
- Only the closest players are drawn in full detail (4 † on Quest 2, 6 † on Quest 3). The rest use simpler bodies.

## 7. Strangers
Public lobbies mean meeting strangers, so:
- **Party voice** is on once you join a party. **Nearby voice** from strangers is **off until you turn it on**, and is never available to accounts marked as children.
- Mute, block and report sit one tap away on the watch. Blocked players are not put in your lobby.
- Names are filtered, and there is no typed chat.
