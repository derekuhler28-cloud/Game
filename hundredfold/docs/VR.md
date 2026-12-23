# HUNDREDFOLD: VR Rules

The game is **VR only, first person, moved with your arms**. This file wins over any other file that disagrees with it. Numbers marked † are guesses until tested in a headset.

## 1. Your body
- Head, chest and two big hands. **Nobody in the tower has legs**, players or townsfolk. Your body tapers off under the chest and hovers. Animals and monsters keep theirs.
- *Story reason:* the tower keeps from everyone "the part that walks away". See `LORE.md`.
- So there is no leg armor and there are no boots. See `ITEMS.md`.
- Our characters are not gorillas. No names, looks or maps from Gorilla Tag, Animal Company or Hero X Hero.

## 2. Moving
Your hands are your feet, like Gorilla Tag.
- **Push off** the ground, walls and trees to walk, run and jump. Harder push, faster movement.
- **Climb** by pressing both hands on something and pulling up, or squeeze **grip** on ledges, vines, ropes and bars to hold on.
- **If it looks climbable, it is.** Ice and wet stone are slippery and look it.
- **Your hands still work while holding things.** When the fist touches a surface, the weapon tips back out of the way and stops doing damage.
- Moving by hand is **free**. Stamina is for dashing, blocking, charged hits, swimming and flying.
- **Dash** (X) goes the way your off hand points, about 4 m †.
- **Turning:** turn your body, or flick the right stick. Snap turn by default, smooth optional.
- **Swimming:** pull yourself through the water with real strokes.
- **Flying** (awakened Angelfolk and Demonfolk): flap to rise, spread your arms to glide.
- **Arm savers:** zip lines, mounts from floor 5, minecarts, boats, and bells for fast travel.
- "Speed" bonuses on items make each push stronger.

**Starting point for code:** Another Axiom's `GorillaLocomotion` (MIT license, by the makers of Gorilla Tag). It allows commercial use as long as their license text stays with it. It is from 2021, so expect to update it. It has no networking, holding, climbing grip or swimming; we add those.

## 3. The Tallywatch (the menu)
**Everything goes through this. It is built first.** Lore: the Tally counts everyone in the tower, and this is how it counts you.

- Worn on the **off-hand wrist** (left, or right for left-handed players).
- **Closed face:** health ring, mana ring, time of day, a **green rim in safe towns and red outside**, a dot for each party member, and a light when something is new. Glance at it like a real watch.
- **Open it:** tap the face with a finger of the other hand. A panel about 40 cm wide † unfolds above the wrist.
- **Use it:** poke buttons with your finger. Each poke clicks, and buzzes the controller.
- **Pin it:** grab the top bar and let go to leave the panel floating. Tap the watch again to close it.
- **The world does not pause.** The panel closes when you take a hit, and a setting turns that off.
- It never opens by accident: the finger must come from the front, and not while that hand is holding a weapon or pushing off.

| Page | What is on it |
| --- | --- |
| **Party** | Find a public lobby or make a private one, make a party, join with a 4-letter code, see members' health, change each person's voice volume, mute, invite, leave. The host can also remove someone and set the difficulty |
| **Bag** | Everything you carry. **Push an item into the watch to store it, grab it off the panel to pull it out** |
| **Gear** | Helmet, chestplate, gloves, 2 rings, necklace, cloak, charm, skill book |
| **Skills** | Points, class tree, trades, race awakenings |
| **Map** | Floor map, bells, your party, markers |
| **Quests** | Current quest, contracts, leads on the Warden |
| **Index** | Enemies, fish, people and items found |
| **Settings** | Comfort, turning, hand, height, sound, voice, captions |

**Rules for building it:** every page is a separate piece that plugs into one shared frame, so new pages never change old ones. Pages for systems that do not exist yet say "Not built yet" instead of being hidden. Text is readable at arm's length: no letter under 1 cm high †. Buttons are at least 3 cm wide with gaps between.

## 4. Controls (Quest Touch controllers)
Swapped automatically for left-handed players. "Weapon hand" is right by default.

| Weapon hand | Does |
| --- | --- |
| **Swing** | Light attack |
| **Hold trigger, then swing** | Heavy attack. The weapon glows when it is ready. With a crossbow, trigger fires |
| **Grip** | Hold things and climb |
| **A / B** | Ability 1 / ability 2 |
| **Stick up / down / click** | Ability 3 / 4 / 5 |
| **Stick left / right** | Turn |

| Off hand | Does |
| --- | --- |
| **Grip** | Hold a shield, a second weapon or a ledge |
| **X** | Dash |
| **Y** | Skill book |
| **Stick up** | Race ability. **Hold** for your awakened form or wings |
| **Stick down** | Class signature |
| **Stick click** | Chestplate power, if it has one |
| **Stick left / right** | Ring 1 / ring 2, if they have a power |
| **Tap the watch** | The Tallywatch menu |

**On your body, reach and grab:** weapon over each shoulder, one on each hip, four belt pouches for food and potions. A dropped weapon flies back to its holster after 3 seconds.

**Talking, picking up, using:** just touch it or grab it. The Lot Stone, shops and doors are real things you handle.

Everything can be rebound. A **seated mode** adds height and longer reach.

## 5. Fighting with your hands
- **A hit needs a real swing:** the weapon must travel about 40 cm † at speed. Wrist wiggles do nothing.
- **Each weapon has its own rhythm**, the attacks-per-second number in `items.csv`. Swinging faster than that gives weak hits, so flailing never wins.
- **Three good swings in rhythm** make the third a strong finisher, usually for 150%.
- Weapons pass through enemies with a buzz, a sound and a tiny drag. Never stop the player's real hand.
- **Block:** hold the weapon or shield in the way. No button.
- **Parry:** knock the attack aside just before it lands. Needs a small, quick movement *toward* the blow. **White glint** can be parried. **Red glint** cannot: get out of the way.
- **Perfect dodge:** dash or physically duck at the last moment.
- **Bows** are drawn with the other hand. **Staffs** aim where they point. **Two-handed weapons** need both hands for full damage.
- **Instruments are really played:** strum, blow, drum, ring.
- Enemies come from the front half where possible, and anything behind you makes a sound first.
- Arms get tired. Fights have built-in rests, and nothing asks for more than about 20 seconds † of non-stop swinging.

## 6. Comfort (nobody gets sick)
1. **At least 72 frames per second, always.** This beats every visual idea.
2. **The game never turns or tilts your head.** Spin, flip and tumble abilities move the weapon or a ghost image, not your view.
3. Abilities that move you go in a **straight line, under half a second**, with the edges of view darkening. Teleports fade.
4. Camera shake is banned. Use sound, rumble and dust.
5. If your head goes into a wall, the view fades to black.
6. Transformations change your hands and what friends see, not your eye height by much.
7. Bosses taller than 4 m are seen from at least 6 m before they come close.
8. Bells are never more than about 5 minutes apart, and quitting anywhere is safe, so short sessions work.
9. A reminder to take a break appears every 30 minutes and can be turned off.

## 7. Voice and safety
Games like this attract young players, so this is built in from the start.
- Friends and codes first. Public lobbies open only when servers, mute, block and report all work.
- Party voice starts when you join a party. Voice from strangers is off until you turn it on. More in `MULTIPLAYER.md` section 7.
- A **personal bubble** stops others putting hands in your face.
- No paid random boxes.
- Meta says apps on its headsets **may not be used by children under 10**, and every app must declare its age group. If it allows ages 10 to 12, extra rules apply. Decide this before release.
