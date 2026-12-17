# Lenore's Glow-Up: 30-day series plan

**Premise:** Lenore is a goth girl who completely let herself go: unwashed hair, raccoon eyeliner, yellow teeth, flies, a stinky hoodie. Her boyfriend Damien dumped her by text. Viewers vote in the comments every day on what she fixes next. Over 30 days she glows up into the best version of herself (still goth, just clean, confident and thriving). On Day 30 Damien comes crawling back and she leaves him on read.

## Format (every episode)
1. "DAY X / 30" hook + a recap of last time (0–3 s)
2. She does the thing viewers voted for, with a before → after moment
3. One small story beat (a Damien sighting, a new friend, a setback)
4. A stats card showing her meters going up
5. A poll card with 4 options for tomorrow → "comment A/B/C/D"

## How her look improves (each one is a setting in `lenore.js`)
| Trait | Setting | Fixed by |
| --- | --- | --- |
| Smell / stink lines, flies | `stink`, `flies` | shower, clean room |
| Yellow teeth + gap | `teeth` | brush teeth, dentist |
| Greasy hair, dandruff | `grease`, `dandruff` | wash hair, haircut |
| Raccoon eyeliner smear | `smear` | wash face, learn makeup |
| Pimples, dirt | `pimples`, `dirt` | skincare |
| Eye bags | `bags` | sleep schedule |
| Stained hoodie | `stains` | laundry, new fit |

## Rough arc (gets adjusted by votes)
- **Days 1–7, "basic human maintenance":** shower, teeth, hair, room, laundry, sleep, drink water
- **Days 8–14, "rebuild":** skincare, first walk outside, haircut, gym day, learns to cook. **Twist:** she sees Damien with his new girl
- **Days 15–21, "goth but make it iconic":** real eyeliner, new fit, nails, piercing, meets a goth friend group
- **Days 22–29, "main character":** confidence, job or hobby (starts a band?), a setback day (relapse into bed), she bounces back
- **Day 30, "finale":** full transformation reveal. Damien texts "u look different 👀" and she leaves him on read

## Making a new day
1. Copy `day01/` to `dayNN/`, update the timeline/captions in `index.html`, and change the `drawLenore({...})` settings.
2. `node render.js dayNN dayNN/video_silent.mp4`, then mix in the audio (see the day folder).
