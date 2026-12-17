# Make my 10 "In My Town" videos

Make 10 finished story videos for my new Instagram and YouTube Shorts account. The account is "in this town, this happens" stories: each video is about a town with one weird rule, told by a kid who lives there. All 10 scripts are below. Start now and make all 10. Don't stop to ask me about small choices, just pick something good.

## Rules I care about most

1. **3D, made with code.** Real 3D scenes with depth, light and shadows. No flat 2D animation, no stock footage, no slideshow of pictures.
2. **Square people.** Every person is made of blocks: square head, square body, square arms and legs, square eyes. No round or circular people. Use my own original look, not characters copied from a game.
3. **Nothing phases through anything.** No part of any character may go through another part of themselves, another character, a prop, the floor or a wall. This covers arms, legs, hair, hats, held items, animals and wings, in every frame.
4. **First person.** The main character tells their own story: "In my town...", "I", "my".
5. **The voice matches the main character.** A boy character gets a boy's voice, a girl character gets a girl's voice. I don't care which voices you pick, as long as they sound natural and are free to use.
6. **The main character is always special in some way.** It drives the story. Make it visible on screen too.
7. **Every video is longer than 1 minute.** Aim for 65 to 85 seconds. Never under 61.
8. **Save everything.** This is really important. See "Remember everything" at the bottom.

## Video format

- Vertical 1080x1920, 30 fps, MP4 (H.264 video, AAC audio)
- The story starts on the first word. No intro, no logo, no title card.
- A new shot every 3 to 6 seconds, matched to what is being said. Show the thing the line is about, at the moment it's said.
- Big bold captions, 2 to 4 words at a time, timed to the voice, with the current word highlighted. Keep them out of the bottom 20% and the right edge, where the app buttons sit.
- Background music that fits the mood, quiet enough that every word is clear
- Sound effects on the big moments (egg cracking, thunder, thuds, door knocks)
- Bright, colorful, toy-like look with soft shadows. Each town gets its own color palette so the videos don't look the same.

## How to build it

These are suggestions. If you know a better way on this computer, use it.

- Build **one reusable engine** first (blocky people, animals, houses, props, camera, captions, sound), then make each video a small script file that uses it. I want to make more of these later.
- Three.js drawn frame by frame in headless Chrome, then joined with ffmpeg, works well. Use the graphics card if there is one, because drawing on the processor alone is slow.
- Voice: Kokoro (`kokoro-onnx`) is free and runs on the computer. Its model files are on its GitHub releases page. It has no kid voices, so pitch a suitable voice up a little until it sounds like a kid and still sounds natural. Give each character their own voice.
- Make the voice first, then time the shots and captions to it.
- People need expressions: blinking, eyebrows, and mouths that move when they talk on screen. They need to walk, wave, point, sit, jump, hold things and look around.

### How to stop the phasing

- Make joints so the blocks slide along each other instead of overlapping. For example, lower a leg slightly as it swings so its top corner never enters the body.
- Arms swing beside the body with a small gap. Limit head turning when arms are raised.
- **Write an automatic collision check.** It tests every body part against the character's other parts, other characters, held items, props, the floor and walls, through the whole video. Parts may touch but not overlap. Fix every hit before the final render.

## Order to work in

1. Build the engine and the collision check.
2. Show me a few still frames so I can see the style. Don't wait for me, keep going.
3. Finish video 1 completely, watch it back, and fix what looks bad.
4. Make the other 9.
5. Check every video: over 61 seconds, zero collisions, captions match the words, voice clear over the music, no empty or broken frames. Look at real frames from every video, don't just trust the code.
6. Put the finished videos in a folder called `finished`, named `01 The Egg.mp4` and so on. Add a `captions.md` with a title, a short caption and 3 to 5 hashtags for each one.

---

# The 10 scripts

Read the narration word for word. The visual notes are a guide, so add your own ideas.

## 1. The Egg

**Main character:** Milo, a boy turning 18. Messy brown hair, green hoodie. Older teen boy voice.
**What makes him special:** he can hear what's inside every egg.
**Mood:** warm and funny, then epic.

> In my town, every baby gets an egg. The nurse hands it to you before your mom even holds you. You keep it warm for eighteen years. And on your eighteenth birthday, it hatches.
>
> Most people get a Common. My dad got a chicken. Some get a Rare. My sister got a fox made of ice. One in a thousand gets an Epic. And a Legendary? Nobody's seen one in a hundred years.
>
> But I'm a little different. I can hear the eggs. Since I was five, I could put my ear on any egg and know exactly what was inside. Wolf. Frog. Really angry goose. Every egg in town talks to me. Except mine. Mine has never made a sound.
>
> So on my birthday, the whole town showed up. Midnight hit. And nothing happened. People started going home. My best friend said, sorry, Milo, it's a dud.
>
> So I put my ear on it one last time. And for the first time ever, it whispered. It said, are they gone yet?
>
> Then the ground shook. The shell cracked. And a wing came out that was bigger than my house. It was a Legendary dragon. And it turns out, he wasn't asleep for eighteen years. He was just really, really shy.
>
> Now he sleeps on our roof. We no longer have a roof.

**Visuals:** hospital with rows of eggs; Milo growing up next to his egg; rarity reveals with colored light (grey, blue, purple, gold); glowing sound waves when he listens; birthday party at night; the crowd leaving; the giant wing; the dragon hiding his face; the last shot is a crushed roof with the dragon snoring on it.

## 2. The Gold Shadow

**Main character:** Nova, a girl, 12. Black braids, yellow raincoat. Girl's voice.
**What makes her special:** she has the only gold shadow in town.
**Mood:** spooky, then magical.

> In my town, nobody has a shadow after dark. Because at sunset, the shadows get up and leave. They peel off the sidewalk, stretch, and walk into the woods. By sunrise, they're back under your feet. And there's one rule. Never follow your shadow.
>
> But mine is weird. Everyone else's shadow is black. Mine is gold. It's been gold since the day I was born, and nobody knows why.
>
> One morning, I woke up and it wasn't there. No shadow. Just me and the floor. So that night, I broke the rule. I followed the others into the woods.
>
> And I found a whole town. Shadow houses. Shadow school. Shadow dogs, walking shadow people. And right in the middle, on a big stone chair, was my shadow. Wearing a crown.
>
> All the shadows bowed. Then they turned around, looked at me, and bowed again. My shadow leaned down and whispered, took you long enough.
>
> Turns out, every hundred years, one kid is born with a gold shadow. And that kid is in charge of the dark.
>
> So now I've got school all day, and a kingdom all night. And if your shadow ever moves a second too late? Don't worry about it. It's probably just waving at me.

**Visuals:** orange sunset street; flat shadows standing up into solid black square people; Nova's glowing gold one; dark blue woods with glowing windows; the stone throne; Nova in a crown; the last shot is a shadow waving at the camera.

## 3. The Number

**Main character:** Leo, a boy, 11. Red curly hair, blue overalls. Younger boy's voice.
**What makes him special:** he is the only zero in the history of the town.
**Mood:** funny and bouncy.

> In my town, everyone has a number floating over their head. You're born with zero, and it goes up your whole life. Nobody knows what it counts.
>
> The mayor says it's how important you are. His is nine thousand and two. My teacher is at four hundred. The guy who sells used cars is at a million.
>
> And me? I'm eleven years old, and I'm still at zero. I'm the only zero in the history of my town. Kids called me Nothing. The mayor wouldn't even shake my hand.
>
> Then one day, the mayor gave a big speech. He said, I have never stolen a single dollar from this town. And his number went up. Nine thousand and three. He said, that's just a coincidence. Nine thousand and four.
>
> The whole crowd went quiet. And I finally got it. The numbers don't count how important you are. They count your lies.
>
> So everybody slowly turned around and looked at me. The only zero in town. They made me a judge that same afternoon. I sit on three phone books so I can see.
>
> And last week, my grandma asked if I liked the sweater she made me. It was itchy. It was orange. It had a horse on it. I said, I love it, Grandma.
>
> So now I'm at one. Worth it.

**Visuals:** glowing 3D numbers over every head, matching the script exactly; the mayor on a stage sweating as his number ticks up; the whole crowd turning to look at Leo; Leo in a judge's robe; the last shot is the zero flipping to one while he smiles in the horse sweater.

## 4. The Anchor

**Main character:** Ruby, a girl, 10. Orange ponytail, red boots. Girl's voice, energetic.
**What makes her special:** gravity never turns off for her.
**Mood:** fast and fun, with a tense middle.

> In my town, gravity turns off every day at three o'clock. Only for one minute. A bell rings, and everybody grabs onto something. Cars float. Cows float. My neighbor Carl forgot once, and now he lives in a tree.
>
> But gravity has never turned off for me. I don't know why. Everyone else goes up, and I just stand there, holding all the backpacks. They call me Anchor. I used to hate it.
>
> Then one Tuesday, the bell broke. Three o'clock came, and nobody was holding on. My whole school went up. The teachers went up. The lunch lady went up, with the lunch. And in sixty seconds, they were all coming back down. Hard.
>
> So I ran. I grabbed the rope from the flagpole, tied it around my waist, and threw the other end as high as I could. One kid grabbed it. Then he grabbed a kid. Then she grabbed a teacher. Soon I had two hundred people on one rope, like the world's biggest balloon.
>
> I pulled them down, one by one. Three. Two. One. Thump. Everybody landed on their feet. Well, except the soup.
>
> Now there's a statue of me in front of the school. It's bolted down. I don't need to be.

**Visuals:** floating cars and cows; Carl in his tree; Ruby buried in backpacks; a schoolyard full of floating kids; the long chain of people on the rope; soup splatting down; the last shot is everything floating except Ruby and her statue.

## 5. The Storm Kid

**Main character:** Theo, a boy, 12. Black hair standing straight up, purple jacket. Boy's voice.
**What makes him special:** he has the only thunderstorm in town.
**Mood:** funny, then heroic.

> In my town, everyone has their own weather. It floats right above your head, and it follows you everywhere. My mom is sunny with a light breeze. My best friend Sam is always snowing. He goes through a lot of hats.
>
> And me? I've got the only thunderstorm in town. I've been hit by lightning four hundred times. This month. I don't get invited to pool parties. I'm not allowed near the toaster. At school, I have my own desk. Outside.
>
> Then last summer, the power went out. The whole town went dark. No lights, no fridges, no phones. All the sunny people just stood there, waiting for somebody to fix it.
>
> And I looked up at my cloud. I said, okay, buddy. This is what we've been practicing for.
>
> I climbed up the hill to the power station, pointed at the giant lightning rod, and thought about every single pool party I ever missed.
>
> Boom. Every light in town came on at once. Even the ones that weren't plugged in.
>
> Now I power the whole town, five minutes a day, right before breakfast. The pool parties are at my house. I still watch from the porch.
>
> And my cloud? Turns out it was never angry. It just had a lot of energy.

**Visuals:** a small 3D cloud, sun or snow over every head; Theo's dark cloud with a grumpy square face; his desk outside the classroom window; the blackout; one huge lightning bolt and the lights sweeping across town; the last shot is the cloud finally smiling.

## 6. The Red Door

**Main character:** Ivy, a girl, 13. Short dark bob, star pajamas. Girl's voice, calm and curious.
**What makes her special:** she was born with a glowing key mark on her hand.
**Mood:** creepy, then funny, with a creepy last line.

> In my town, every house has one door you're not allowed to open. Ours is red, and it's in the basement. Nobody knows what's behind them, because none of the doors have a keyhole.
>
> But I was born with a little mark on my hand, shaped like a key. And when I walk past the red door, it glows.
>
> My parents said, never touch that door. And every night, something behind it knocks. Three times. Very politely.
>
> Last Friday, I knocked back. It went quiet. Then a voice said, oh, finally.
>
> So I put my hand on the door, and it opened. And on the other side was my basement. Same stairs. Same boxes. Same broken bike. And standing there was me. Same hair, same pajamas, same glowing hand.
>
> She looked at me and said, in my town, every house has one door you're not allowed to open.
>
> We both screamed. Then we both laughed. Then we both asked the same question at the exact same time. Are you good at math?
>
> She is. I'm not. But I'm amazing at history, and she's terrible. So now, every night at eight, we slide our homework under the door. We both have straight A's.
>
> But last night, every other door in town started knocking, too. And I've got the only key.

**Visuals:** dark basement with one red door; the glowing key mark; the door shaking with each knock; the mirrored basement; two matching Ivys moving in sync; papers sliding under the door; the last shot is a whole street of houses with red light pulsing inside.

## 7. Toast

**Main character:** Finn, a boy, 13. Blond bowl cut, striped shirt. Boy's voice, dry and funny.
**What makes him special:** his "useless" power is secretly the strongest one there is.
**Mood:** comedy, then heroic.

> In my town, you get your superpower from a vending machine. You turn thirteen, you put in one coin, and out comes a can. Whatever it says on the can, that's your power. Forever.
>
> My sister got flying. My best friend got super strength. The kid next door can talk to whales. We don't live near the ocean.
>
> So I put in my coin. The machine shook. It sparked. It made a sound it had never made before. And out came a can that just said, Toast.
>
> My power is toast. I touch bread, and it becomes toast. That's it. That's the whole thing. Everyone laughed for about a year.
>
> Then came the Big Freeze. Ice covered the whole town in one night. The flyers froze. The strong kids froze. Whale kid, also frozen. And I was just standing there in the snow, completely fine. Because my hands were warm. They're always warm.
>
> So I put one hand on my sister, and the ice just melted. Then my best friend. Then the next house, and the next street. It took me all night. By sunrise, I'd thawed out the entire town.
>
> Then I made everybody breakfast.
>
> And that's when I finally read the back of the can. In really tiny letters, it said, Toast. Power level, the sun.

**Visuals:** a huge glowing vending machine in the town square; quick shots of each power; the can with TOAST on it; people frozen in blocks of ice; Finn's hands glowing orange; ice melting street by street; the last shot is a close-up of the can as his hands light up like a sunrise.

## 8. The Frozen Hour

**Main character:** Zoe, a girl, 12. Purple hair, denim jacket. Girl's voice, playful.
**What makes her special:** she keeps moving when time stops.
**Mood:** dreamy and fun, with a twist.

> In my town, time stops every night at midnight. For one whole hour, everybody freezes. Birds stop in the air. Rain just hangs there. You can poke it.
>
> But I don't freeze. I'm the only one who keeps moving. I found out when I was six, and for years it was the best secret in the world.
>
> I read every comic in the store. I petted the police dog. I drew a mustache on the mayor, every single night, for a month. He blamed the raccoons.
>
> But I thought I was the only person awake in the whole world. And honestly? It got kind of lonely.
>
> Then last night, I came home, brushed my teeth, and looked in the mirror. And I had a mustache. A big curly one. In purple marker. I don't own a purple marker.
>
> So I ran outside. The whole street was frozen. And way down at the end, under the streetlight, somebody waved.
>
> It was the new kid in my class. He was holding a purple marker. He said, I thought I was the only one. And I said, me too.
>
> So now, every night at midnight, we have the whole town to ourselves. Tonight, we're doing the mayor's eyebrows.
>
> There's just one problem. This morning, we both woke up with a mustache.

**Visuals:** everything in cool blue when time stops, with Zoe in full color; raindrop cubes hanging in the air; the frozen mayor with a mustache; the mirror reveal; the boy waving under the streetlight; the last shot is both kids turning to camera with mustaches while a third shadow slips past behind them.

## 9. The Turtle Town

**Main character:** Kai, a boy, 12. Dark hair, green explorer vest and backpack. Boy's voice, warm.
**What makes him special:** he is the only one who can talk to the giant turtle.
**Mood:** big adventure, sweet ending.

> In my town, you never know what you'll see out the window. Monday, it's mountains. Tuesday, it's the ocean. Because my town is built on the back of a giant turtle. Her name is Gladys. She's a thousand years old, and she never stops walking.
>
> And I'm the only person who can talk to her. When I was a baby, I put my ear on the ground and laughed. Mom thought I was being weird. Really, Gladys had told me a joke. It was about a snail. It was pretty good.
>
> Then one morning, the town stopped moving. Gladys had never stopped. Not once in a thousand years. People panicked. The mayor yelled at the ground. The ground did not care.
>
> So I packed two sandwiches and walked for three days, all the way to her head. I sat down right between her eyes and said, Gladys, what's wrong? And she said, look.
>
> So I looked up. And on the horizon, there was another turtle. With another town on his back. And sitting right between his eyes was a girl, eating a sandwich, waving at me.
>
> Gladys had been looking for him for a thousand years. She was just too nervous to say hi. So I said it for her.
>
> Now our towns walk side by side. We built a bridge. And next spring, there's going to be a very, very small town.

**Visuals:** a window view that keeps changing; a big pull-back that reveals the turtle; Kai tiny between her huge square eyes; the second turtle at sunset; the bridge with people crossing; the last shot is a baby turtle with one tiny house on its back.

## 10. The Lost Things

**Main character:** June, a girl, 11. Curly brown hair, yellow hard hat. Girl's voice, kind.
**What makes her special:** when she touches a lost thing, she can see who lost it.
**Mood:** funny, then heartwarming, with a joke at the end.

> In my town, it rains socks. Every lost thing in the whole world falls out of the sky here, every Tuesday at noon. Socks. Keys. Homework. So many umbrellas. Everybody wears a helmet on Tuesdays.
>
> Most people just sweep it into a pile. But I've got a gift. When I touch a lost thing, I can see who lost it. This key? A man named Greg. He's been locked out since March. This sock? Also Greg. Greg needs help.
>
> So I send it all back, one box at a time. I've returned nine thousand things, and I've never been wrong once.
>
> Then last Tuesday, something big came down. It landed on the pile, and it sat up. It was a kid. A little boy in dinosaur pajamas. He looked at me and said, I'm lost.
>
> Everybody backed away. Nobody had ever seen a lost person before. But I just held out my hand, and he took it. And I saw it all. The yellow house. The porch light left on. His mom, standing at the window.
>
> I walked him all the way home. And when she opened the door, she cried, and then she hugged me, too. That's the most important thing I've ever returned.
>
> The next Tuesday, his dad fell out of the sky. He said he wasn't lost. He just didn't want to ask for directions.

**Visuals:** socks, keys and umbrellas raining on a town in helmets; golden flashes showing who owns each item; poor Greg locked outside; the soft landing on the sock pile; the walk home at dusk; the porch light; the last shot is the dad landing on the pile, holding a map upside down.

---

# Remember everything

This is really important, because I want to be able to redo or add videos in a different chat.

- Save this whole prompt in the project as `IN-MY-TOWN.md`, with all 10 scripts.
- Add a `CLAUDE.md` with my rules from the top, how the engine works, how to make a new video, how to redo one, and which voice each character uses.
- If you change a script while working, update the saved copy so it always matches the finished video.
- Keep the code, voice files and settings for every video, so you can fix one scene without starting over.
- When I give you a new plot later, write it the same way: first person, a special main character, a matching voice, a twist or a joke at the end, and over a minute long.

When you're done, tell me where the videos are and how long each one is.
