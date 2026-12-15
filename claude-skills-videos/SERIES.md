# Daily series playbook: "Claude Skills tips", 3 a day

A scheduled cloud session runs this once a day. The owner has authorized it to create **and publish**
3 videos per day without asking first. All work happens on branch `claude/inspiring-goodall-tend91`.

## Files
- `scripts.json`: the dialogue for every tip that has been written (id, title, prop, lines).
- `backlog.json`: checked facts for future tips, with a question idea and a prop idea for each.
- `posted.json`: the record of what was posted, one entry per tip: `{id, posted_at, platforms, post_ids}`.
- `CAPTIONS.md`: the post caption and hashtags for each tip. Add a row for every new tip.
- `out/claude-skill-tip-NN.mp4`: the finished videos.

## Each run
1. `git fetch origin claude/inspiring-goodall-tend91 && git checkout claude/inspiring-goodall-tend91`, run `(cd /home/user && bash Game/claude-skills-videos/setup.sh)` if /opt/piper is missing,
   then `cd claude-skills-videos && npm install`. Piper should already be in `/opt/piper` from the
   environment's setup script. If it isn't, run the setup script's commands.
2. **Pick today's 3 tips:** the 3 lowest backlog ids that don't have an `out/claude-skill-tip-NN.mp4` yet.
   **The owner now posts manually:** don't auto-post. After pushing, send the 3 new mp4s to the owner
   (SendUserFile) with the caption and hashtags for each, ready to copy. Skip steps 5–6 below unless the owner turns
   auto-posting back on.
3. **Make any that don't have an mp4 yet:**
   - Take the fact from `backlog.json` (same id) and add an entry to `scripts.json`. Use this format:
     the person asks "Hey Claude, why can't you…?" or similar (one line), then the bot answers warmly
     in 2 lines. Keep each line 15 words or fewer, with no jargon read aloud. Use `caption` when the
     on-screen text should differ from what's spoken (paths, symbols).
   - **Accuracy rule:** only say what the backlog fact says. If the backlog is empty, research new facts
     only from official Anthropic docs or anthropic.com. Use a fact only if you could confirm it there,
     note the source URL in backlog.json, and otherwise skip it. Never invent features, menu paths
     or numbers.
   - Props: reuse one of the existing props (folder, cards, tag, gears, files, pencil, devices,
     terminal, blocks, shield), or **code a new one** in `scene.js` from the `prop_idea`, using only
     three.js primitives, like the existing props. No image or model files.
   - `./run-batch.sh <ids>` builds the audio, renders and normalizes the loudness.
   - **Check before posting:** `node render.mjs <id> --stills 2,6,10` and look at the frames. Nothing
     should overlap the title, props shouldn't be clipped, and captions should be readable. Then run
     `python3 ../video-analyzer/analyze.py out/claude-skill-tip-NN.mp4 --no-transcript`, or with the
     transcript if faster-whisper is installed, and confirm the length is 10–25s and the loudness is
     -16 to -13 LUFS. Fix and re-render anything wrong. **Never post a video that failed these checks.**
   - Add the caption and hashtags to `CAPTIONS.md`.
4. **Commit and push** the new mp4s and sources before posting.
5. **Posting details (Taisly):** Taisly can't read local files. Push first, then use the public URL
   `https://raw.githubusercontent.com/derekuhler28-cloud/Game/claude/inspiring-goodall-tend91/claude-skills-videos/out/claude-skill-tip-NN.mp4`
   (check it returns HTTP 200). Get platform IDs from `taisly_platforms_list` and post to the connected
   **TikTok account only** (Instagram is paused by the owner; don't post there even if it's connected). Settings: TikTok `{status: PUBLIC_TO_EVERYONE, is_aigc: true}`,
   `previewTime: 5500`. Run `taisly_posts_validate` before `taisly_posts_create` (confirmed: true, `scheduled` = ISO time).
   Afterwards, check `taisly_posts_status`. Only log `SUCCESS`, or `PENDING` for scheduled posts, in posted.json. If
   Taisly reports a plan/post limit, stop posting and say so in the summary.
6. **Post:** if a posting tool is available (Taisly or Posty plugin, or another connected
   TikTok/Instagram publisher), schedule the 3 videos on **TikTok only** for
   **12:15, 17:15 and 20:15 America/New_York** today (tomorrow if those times have passed), in id order,
   with the caption from `CAPTIONS.md`. Record each one in `posted.json`, then commit and push.
   If no posting tool is available, don't mark anything as posted. Finish with a short note
   saying the videos are ready in `out/`, so the owner gets notified.
7. End with a one-paragraph summary: what was made, what was posted and when, and any problems.

## Don'ts
- Don't post the same tip twice (check `posted.json`).
- Don't change already-posted videos.
- Don't use real people's names, other brands' logos, or the Anthropic logo in the visuals.

## Posting rule (from the owner)
The owner posts every video by hand. No auto-posting, no Taisly, no scheduled tasks. Finished videos and captions are sent to the owner only.
