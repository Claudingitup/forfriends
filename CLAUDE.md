# For friends: rules for this repo

This repo is a live page of Deadlock mods: https://claudingitup.github.io/forfriends/
Several friends add mods here, each with their own Claude. The owner of the page chose this look
and wants every new mod to match it. Read this file before you change anything.

## The look (do not change it unless the page's owner asks)

- One grid, **four cards in a row** (two on a phone). Each mod is exactly one card. The last row is
  filled by the "Hero theme songs" card by itself.
- **Every card is alive.** It has its own animated name, its own border and colours, and a moving
  header picture. A plain card with a still image and normal text does not belong here.
- **The style comes from the character.** Study the character or the source first, then pick colours,
  lettering and one idea for the animation (Kunigami burns, Rin's water fights his Destroyer side,
  Joker is cut paper, Rien has a red web). Don't reuse another mod's effect with new colours.
- **Clean, not flashy.** One good idea per name, slow pulses, smooth loops with no visible jump. No
  strobing, no piles of effects.
- **The cards fit together.** Each card's colour glows onto its neighbours. That comes from
  `embedColor`, so choose the mod's real main colour.
- On the card: header, name, hero, one download button. Everything else (text, all versions,
  one-click install, credits) is in the full card that opens on a click. `tools/grid.css` and
  `tools/grid.js` do this for every mod.

## Add a mod

Never edit anything in `docs/` by hand. It is generated from `tools/`, and the next build would
remove your change.

1. **Zip**: one zip per version, holding exactly one `<name>_dir.vpk`. The zip and the VPK must each
   be under 100 MB (GitHub's limit).
2. **Header**: a looping, silent mp4 (about 1200x676, under 3 MB) and a poster jpg of its first good
   frame, both in `tools/media/`.
3. **Text**: `tools/descriptions/<mod id>.md`. Short: who it is and which hero it changes.
4. **Style**: `tools/styles/<style>.css`, with every rule under `.card.special-<style>` or
   `.st-<style>`. Start from this:

   ```css
   .card.special-mymod { border: 2px solid #35c9ff; box-shadow: 0 0 0 4px #04121a, 0 0 28px rgba(53, 201, 255, .35); }
   .card.special-mymod .btn.primary { background: #35c9ff; border-color: #c9f3ff; color: #04121a; }
   .st-mymod .st-word { color: #c9f3ff; animation: mymodpulse 3.2s ease-in-out infinite; }
   @keyframes mymodpulse { 0%, 100% { text-shadow: 0 0 6px #35c9ff88; } 50% { text-shadow: 0 0 22px #35c9ff; } }
   @media (prefers-reduced-motion: reduce) { .st-mymod .st-word { animation: none; } }
   ```

   Size everything in the name in `em`, because the name is small on the grid and big in the full
   card. If the name needs its own markup (layers, SVG), put it in `tools/styles/<style>.html` with
   `{NAME}` where the name goes. The name's font has A to Z and 0 to 9.
5. **Config**: add the mod at the end of `"mods"` in `tools/mods_config.json`. Copy the `joker` entry
   and change all of it. What the look needs:

   ```json
   "embedColor": "#35c9ff",
   "special": { "headerVideo": "mymod.mp4", "headerPoster": "mymod_poster.jpg",
                "title": { "style": "mymod", "text": "MY MOD" } },
   "tile": { "focus": "50% 40%", "nameSize": "18cqw", "nameMax": "88px" }
   ```

   `focus` is the part of the header that stays visible in the square picture (the face).
   `nameSize` is the size of the name as a share of the card's width: about 27cqw for 3 letters,
   17cqw for 8, 14cqw for 11. Set `"cleared": true` only when the mod may go public.
6. **Build**: `python3 tools/rebuild.py <mod id>=/folder/with/the/zips`
   It stops and says what is missing when a card would not match the page.
7. **Discord picture**: `node tools/make_embeds.js docs/index.html <mod id>` (needs Playwright), then
   `python3 tools/rebuild.py` again.
8. **Look at it** before you push: `docs/index.html` at 1440 px, 720 px and 390 px wide. The name must
   fit its card, the face must be visible, nothing may scroll sideways, and the full card must open
   and close.

## Update a mod

Change `version`, `id`, `contentRevision`, `filesDir` and `changelog` in its `release`, then run step 6.
Mod Manager offers the update only when `contentRevision` changes. Never change a mod's `id`, its
`artifactId` or the `sourceId`: installed copies would lose their updates.

## The thread between two cards

Rien's red thread runs out of his picture and into Valencia's (`"threads"` in `tools/mods_config.json`,
drawn by `tools/thread.js`). It follows the thread inside both header videos, so after a change to one of
those headers, or to its tile `focus`, run `python3 tools/track_thread.py` (needs ffmpeg and numpy) and
then `python3 tools/rebuild.py`. Until then the build leaves the thread out and says so. Keep the two cards
next to each other, and add new mods after them.

## Geek of the week

The card at the very bottom, `"geek"` in `tools/mods_config.json`. The page's owner picks who it is;
don't change it on your own. It shows a display name, a wide picture (`art`, about 1152x416) and a
round `avatar`. Never add a username, handle, tag or profile link, and check that none is visible in
the pictures. The nerd glasses are placed for the current picture: set `"glasses": false` or move
`.geek-spec` in `tools/grid.css` when the picture changes. To take the card down, remove `"geek"`.

## Before you push

- Only publish a build that was tried in the game, and only content you are allowed to share. A mod
  must stand alone: no files from other people's mods inside it without their okay.
- `git fetch` and merge `main` first, because others push here too. After a merge, run
  `python3 tools/rebuild.py` instead of fixing conflicts in `docs/` by hand.
- `git status` may show only your own mod, `docs/index.html`, `docs/catalog.json`, `docs/links.json`
  and the files you changed in `tools/`. Leave other people's mods, versions and styles alone.
- No private information: no real names, PC paths or emails in files, texts or commits.
- The page updates about two minutes after a push to `main`. Open it and check your download.
