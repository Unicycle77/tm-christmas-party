# Screens

**Ported from tm-party-games (2026-12-20).** Every screen that `docs/guest-shots/shoot.mjs` draws was re-shot on 2026-12-20 from the ABCD party, now a Christmas party ("Christmas party · ABCD", Photos: the most festive thing, live task 5 "Wrap a present one-handed"), with the eight tasks that didn't come across taken out. The rest (rows without a shot in `shoot.mjs`) were taken in tm-party-games and still show its Halloween party, and sometimes its old tasks: re-shoot each from the Christmas party when its screen next changes, and add it to `shoot.mjs` then. The dates in the rows are when each was first taken.

Reference screenshots of the app, taken on 2026-10-02. They show the UI at that date and go stale as it changes. The host remote's pages were redrawn on 2026-10-18 (see "The host remote, less crowded" in [redesign-decisions](../redesign-decisions.md)); the ones dated then are current, and an older host screenshot may still show the previous layout around a part that hasn't changed (the points rows, for instance).

Style sheet (taken on 2026-10-17, from `src/styles.css` and the real `Toggle`, `TaskCard`, `PinField`, `SongStrip`, `GotIt` and `Mosaic` components; re-render it with [docs/style-sheet](../style-sheet/README.md)):

| File | What it shows |
|---|---|
| `style-sheet.jpg` | Every piece of [the style guide](../style-guide.md) on one page: the six materials, the colour tokens, type, buttons, toggles and inputs, the host header's icon states, row states, cards, aged paper, framed media, QR codes, help and the icons |

Guest phone (`/play`, 390px wide), redrawn on 2026-10-18 in the host remote's layout (rendered from the real components over an in-memory party with `docs/guest-shots`: `npx vite --config docs/guest-shots/vite.config.ts`, then `node docs/guest-shots/shoot.mjs`). These replace the older `checkin-phone-*`, `player-*`, `secret-tasks-player-*`, `prize-player-*` and `before-after-player-*` screenshots below wherever they show the same screen:

| File | What it shows |
|---|---|
| `guest-checkin-list.jpg` | Tap your name: "HELLO my name is" tags scattered on the curtain, everyone but Sam faded with "✓ here", status line "Find your name tag and tap it" |
| `guest-checkin-confirm.jpg` | "You're Sam?" on the card: the host's headshot in a gold frame, the Headshot task's words under it, gold "That's me", "Checking in · step 1 of 3" (2026-10-24: the rules step counts) |
| `guest-checkin-headshot.jpg` | No headshot on file: "To do now · Add your headshot", the same frame, the Headshot task's words, two paper buttons (re-shot 2026-12-22 from party ABCD: Sam, with no headshot yet) |
| `guest-checkin-headshot-picked.jpg` | The same with a photo picked: Sam's face, "Not submitted yet. Is this the right one?", gold "Submit", "Use a different photo" (party ABCD, 2026-12-22) |
| `guest-checkin-house-rules.jpg` | The Taskmaster rules at check-in, "Checking in · step 2 of 3": the rules card (numbered rules, the last paragraph, TASKMASTER with the seal under it) and gold "Got it →" (2026-10-24, ABCD party) |
| `guest-checkin-arrival.jpg` | The arrival task, the last step of check-in, "Checking in · step 4 of 4": the task card (ARRIVAL TASK, "Make the most obsequious entrance." and three more paragraphs) and gold "Got it: make my entrance →" (2026-10-25, ABCD party) |
| `guest-checkin-rules.jpg` | Secret Tasks at check-in, moment one: the whole rules card and gold "Got it: pick an envelope →" |
| `guest-checkin-envelopes.jpg` | Moment two: "Pick an envelope ?" over the pile on the curtain |
| `guest-home-todo.jpg` | Home with something to do: "1 thing left to do", the "To do now" card for the secret envelope, "Your to-do list" below |
| `guest-home-prize-ask.jpg` | The prize question: the prize task's words in quotes, gold "Yes, add photos →", paper "Not now" |
| `guest-home-waiting.jpg` | Nothing left to do: Sam's own name tag, "Put your phone away. People are starting to stare.", the to-do list with "✓ Taskmaster rules · agreed" first, the finished rows receding and the prize still open, "add when ready →" in a gold-outlined tag (re-shot 2026-10-25) |
| `guest-home-arrival.jpg` | Nothing left to do, entrance not yet scored: the to-do list unchanged, and the quiet link "Read the arrival task again" above "Not Sam? Not the right party?" (2026-10-25, ABCD party) |
| `guest-task-photos.jpg` | A task on: "Task 2 of 8 · Photos", the task's words, the photo controls inside the card, "It's task time. Send your photo." |
| `guest-task-photos-sent.jpg` | The receipt after sending: "✓ Submitted", the photo, the 🔒 line, "Photo sent. Put your phone away…" (re-shot 2026-12-22: Sam's socks, the same photo as in `photos-main-everyone.jpg`) |
| `guest-prize-photos.jpg` | "Your prize photos": the prize words, thumbnails with ≡ ✕ ★, the ★ line, gold "Submit 3 photos" |
| `guest-join-code.jpg` | Joining without the QR: "Party code" with 📷 and "It's on the big screen.", Next waiting for 4 letters |
| `clock-host-set.jpg` | ⏱ The clock, set from a task: Dice tower's time limits read from its words (3 min for part 1, which is on the big screen, 2 min for part 2), quick times, "Your own", "+ Song to end on", gold ▶ Start (2026-10-21) |
| `clock-host-song.jpg` | The same with a song that ends on 0:00: "♪ Ends on: Think music · 0:32" and the line saying when it starts (2026-10-21) |
| `clock-host-running.jpg` | While it counts: the times locked and dimmed, pressed-in "⏸ Stop", quiet "+1 minute" and "Reset" (2026-10-21) |
| `stage-chips-host-clock.jpg` | The clock left up over Dice tower's words: "On the big screen: the clock", and under it Task · Scores · Clock · Curtain with Clock pressed in (Task greyed: Dice tower is a live task), one tap from Curtain (party ABCD, 2026-10-25) |
| `stage-bar-main-clock.jpg` | The big screen with the clock up, the mouse just moved: the backup bar top centre with Task · Scores · Clock · Curtain, Clock pressed in (party ABCD, 2026-10-25) |
| `stage-chips-host-transition-curtain.jpg` | Curtain tapped while Dice tower's "Snowy intro" held its last frame: the transition is ended and "On the big screen: the curtain", Curtain pressed in (party ABCD, 2026-10-25) |
| `clock-host-task.jpg` | The task page while the clock counts: the clock strip under "On the big screen", and the ⏸ beside it (2026-10-21) |
| `clock-host-turns.jpg` | Started from the task page, one player at a time: Hum a theme tune, "1 minute" each; Alex's turn over ("time's up" on the clock strip, Clock pressed in on the stage chips), gold "▶ Start Greg's turn · 1 min", "Who's next · tap to change" with Alex dimmed and ✓, Greg gold, and "Not taking turns" (2026-10-25) |
| `clock-main-turn.jpg` | The big screen during Greg's turn: the clock, with the stage's paper label "GREG's turn" under it (2026-10-25) |
| `clock-host-untimed.jpg` | Five socks, whose words give no time: only a quiet "⏱ Time this task" under the card, into ⏱ (2026-10-25) |
| `clock-host-done.jpg` | ⏱ at 0:00: the times unlocked (3 min still picked), gold "▶ Start again · 3 min" and "Time's up. Pick a time, or start the same again." (2026-10-25) |
| `time-limit-host-edit.jpg` | Dice tower's ✎ with Task text open: "Time limit (optional)" under each part, 4 min set on part 1 ("⏱ offers 4 min for part 1."), part 2 empty with its words' 2 min greyed ("Empty, so ⏱ reads it from the words…") (2026-10-24) |
| `time-limit-host-summary.jpg` | The same ✎ with Task text closed: "Task text · 2 parts · INDIVIDUAL, TEAM · ⏱ 4 min, 2 min" (2026-10-24) |
| `time-limit-host-clock.jpg` | ⏱ set from it: "4 min · part 1" (set in ✎, no quote) and "2 min · part 2, “You have 2 minutes.”" from the words (2026-10-24) |
| `clock-host-stopwatch.jpg` | The stopwatch: contestant chips (Alex timed, Greg going), "Times go into task 7, Five socks · lowest wins", the face with tenths (2026-10-21) |
| `clock-main-countdown.jpg` | The big screen with the clock shown: the show's clock alone, over whatever was up (2026-10-21) |
| `clock-main-stopwatch.jpg` | The big screen with a stopwatch: counting up, a small tenths digit (2026-10-21) |
| `main-sting.jpg` | The big screen just after Start on Dice tower: the task's transition picture edge to edge on black, shown whole, no frame or corner code, while its music plays (2026-10-22) |
| `main-gate-transitions.jpg` | The gate after a refresh: under "✓ Music: Party (42 songs)", a smaller line for each transition folder, "✓ Transition music: 3", "✓ Transition pictures: 3", and "○ Transition videos: none found (add a folder named "Transition videos")" for a folder that's missing or empty (muted), then "○ The light: not started. Start it from 💡 on the host phone." (2026-10-24; re-shot 2026-12-22 from party ABCD with the neon tree and snowman) |
| `main-gate-light.jpg` | The same gate with the light started from the host phone: "✓ The light: running here, out of sight · Logitech C920 · Hue lamp: Living room" (2026-10-24; re-shot 2026-12-22 from party ABCD with the neon tree and snowman) |
| `run-of-show-host.jpg` | Host phone: the Run of show, "Show QR" by the code, the Task · Scores · Clock · Curtain stage chips (Curtain pressed in: the curtain is down between tasks) and "Show rules" under the big-screen line, the "Up next" card with the gold Start button and "app task" on the card, and all eight tasks (party ABCD, Christmas party, 2026-12-20) |
| `points-host-given.jpg` | Host phone on the Prize task: Sam's prize on the big screen and the Points rows, four guests already scored (taken 2026-10-18 from the ABCD party) |
| `scores-main-before.jpg` | Main screen: the scoreboard before the host updates it, six wax seals showing the totals so far (taken 2026-10-18 from the ABCD party, silhouette headshots) |
| `scores-main-after.jpg` | Main screen: the same scoreboard after the update with the Prize task's points, seals ticked up and everyone in their new order, the leader's frame enlarged (taken 2026-10-18 from the ABCD party) |
| `haul-main-winner.jpg` | Main screen: the Prize Haul with Alex in the centre as "Alex is the winner!" and the four prize photos hung around him with "from" placards (re-shot 2026-12-22 from the ABCD party, with Alex's own drawn face) |
| `haul-host-up.jpg` | Host phone with the haul on the big screen: "On the big screen: the prize haul", gold "Lower the curtain", "Back to the scoreboard" as a link, and under them the offer to lock the party (taken 2026-10-18 from the ABCD party; re-shot 2026-10-28 for the offer) |
| `main-secret-tasks.jpg` | Secret Tasks on the big screen: "What was Sam's secret?" over the opened envelope, the task on its paper (2026-10-18) |
| `main-secret-sealed.jpg` | Main screen during the Secret Tasks reveal before the envelope opens: "What was Sam's secret?" over the sealed envelope with the red TM wax seal (taken 2026-10-18 from the ABCD party) |
| `guest-secret-open.jpg` | Sam's opened envelope on the guest phone: the task on its paper, "Seal it again", the to-do list with the secret envelope "picked" (2026-10-18) |
| `secret-reveal-host-title.jpg` | Secret Tasks as the last task (8 of 8), the reveal's title card up: a paper "Show the task" (Part 2), no task card, gold "First up: Sam →", and Points as only "0 of 6 scored · from the reveal, when you lower the curtain", no chips (2026-10-20, ABCD party) |
| `secret-reveal-main-part2.jpg` | The big screen with Secret Tasks' Part 2 up: "SECRET TASKS · Divulge each other's secrets." on the task card (2026-10-20, ABCD party) |
| `secret-tasks-edit-parts.jpg` | Secret Tasks' ✎ page, Task text open: Part 1 (the rules, SECRET TASK) and Part 2 (the reveal, SECRET TASKS), the built-in words a new party starts with (2026-10-20, ABCD party) |

Host phone (`/host`, 390px wide):

| File | What it shows |
|---|---|
| `host-choose-game.jpg` | "Play a task" for a task that's not on the run of show: the picker under the task page's top, "Not on the run of show, so it isn't scored" (2026-10-19, from the ABCD party) |
| `host-collecting-entries.jpg` | An app game's task page while entries come in (Photos: most festive thing): "Task 2 of 8 · app game", the status line, gold "First up: Sam →", stamps and 🔒, "◫ Show everyone", and Points open below (2026-10-18; taken before "app game" became "app task", see `task-page-host-app-game.jpg`) |
| `host-contestant-on-screen.jpg` | A contestant on the big screen, a step inside the task page: "Alex, 3 of 4", their controls, "Lower the curtain", Points still at the bottom (2026-10-18) |
| `host-running-order.jpg` | Curtain down between contestants: gold "Next: Alex →", the running order (shown ones dimmed), Points below (2026-10-18) |
| `host-light.jpg` | 💡 The light as a side page: "← Back", the status line, then the light's switch, its secret and the "Got it" list (2026-10-18) |
| `run-of-show-host-light.jpg` | "7 💡 The light · 3 of 5 got it" on Run of show: tapping the row opens its page, and there is no ▶ Start (2026-10-18) |
| `host-jukebox.jpg` | 🎵 The jukebox while a song plays: "← Back", the status line, the pressed-in now-playing strip, the jukebox below, and the four header icons with 🎵▶ open (2026-10-18) |
| `host-now-playing.jpg` | A task page with a song playing: the pressed-in "⏸ Eye of the Tiger · 1:55 left" strip under the status line, and the task's own song strip pressed in too (2026-10-18) |
| `host-read-it-out.jpg` | "📏 Read it out" open under a measured task's points: contestant chips with Jordan picked (the last number typed), the conversion card, "Surprise me again", paper "Show on the big screen" (2026-10-18) |
| `host-read-it-out-up.jpg` | The same with it on the big screen: the status line says "a useless conversion", the button is pressed in ("On the big screen · Jordan"), and 📏 is lit in the header (2026-10-18) |
| `host-party-settings.jpg` | Party settings, at the bottom of Run of show: only the night-of switches, the download button and "Disconnect this phone" (the name, portrait and pin moved to Plan the party) (2026-10-18). "Reset scores…" now sits under the download switch: see `host-reset-scores.jpg` |
| `host-reset-scores.jpg` | Party settings with "Reset scores…" opened in place: what it clears and keeps, "the app tasks' rounds and everyone's photos in them", "Also remove guests (6 joined)" switched on with what goes, and the paper "Reset and remove guests" button with Cancel (party ABCD, 2026-12-21) |
| `zip-host-party-settings.jpg` | Party settings with the download button at the top: "⬇ Download photos & scores (6)" (2026-12-20, the ABCD party's tied night; no videos, so no line about them) |

Main screen (`/`, 1600×900):

| File | What it shows |
|---|---|
| `rules-main.jpg` | The Taskmaster rules on the big screen (Run of show's "Show rules"): the task card on the curtain, TASKMASTER RULES centred, the five rules numbered, the last paragraph, TASKMASTER with the red TM seal under it (2026-10-24, ABCD party) |
| `main-welcome.jpg` | The welcome: join QR, code ABCD, contestants (the five who are in, Sam still to come), the same party as the check-in phones below (2026-10-18) |
| `main-collecting-entries.jpg` | Before & After task card while entries come in |
| `converter-main-whole.jpg` | A useless conversion on the big screen (2026-10-15): "39 dice tall is / 65 LEGO bricks / a 2×4 brick, without its studs" on a paper card |
| `converter-main-loudness.jpg` | A sound on the big screen: "94.2 dB is / about 26 garbage disposals at once / at the sink" (2026-10-17) |
| `converter-main-fraction.jpg` | The same with a fraction: "exactly 1/300 the height of Big Ben" |
| `converter-main-jimothy.jpg` | Started from a thing (2026-10-21): "The Eiffel Tower is / about 2,165 Jimothys / the Ballard raccoon, at the shoulder", the thing named and its 330 m left out |
| `main-hidden-menu.jpg` | The ☰ Menu in the top-left corner, open |
| `main-curtain.jpg` | The curtain between tasks, no portrait set: the neon rubber duck in a Santa hat in the portrait's place, the neon Christmas tree hung on the left, the neon snowman on the right, the join address in the corner (party ABCD, 2026-12-22) |
| `main-curtain-portrait.jpg` | The same with the Taskmaster's portrait (a stand-in) framed between the tree and the snowman, the neon duck hung low beside it, facing it (party ABCD, 2026-12-22) |
| `main-curtain-join-qr.jpg` | The same while the host remote's "Show QR" is open: the join QR in the bottom-right corner, above the address and clear of the snowman (party ABCD, 2026-12-22; replaces the 2026-10-13 shot) |

They were rendered from the real components with a made-up session (no Firebase), so names and counts are invented and photos are missing.

Games:

| File | What it shows |
|---|---|

Scoreboard (taken on 2026-10-12, from the real components with made-up sessions; the photos in the Headshot task are stand-ins):

| File | What it shows |
|---|---|
| `scoreboard-main-before.jpg` | Main screen: the scoreboard at the totals last shown |
| `scoreboard-main-updating.jpg` | Main screen: the scores ticking up after "Update the scores" |
| `scoreboard-main-after.jpg` | Main screen: re-sorted, the leader scaled up |
| `scoreboard-host-start-party.jpg` | Host remote's connect page: "Start a new party", recent parties by name |
| `host-start-convert.jpg` | The same page from the ABCD party (2026-10-22): Christmas party ABCD in the recent list, and under it the quiet "📏 Useless conversions, no party needed" link to `/convert` |
| `main-recent-sessions.jpg` | Main screen's start page: "Recent sessions" chips with the party name over the code (a party from before names has the code alone) |
| `scoreboard-host-name-party.jpg` | "Name this party" before starting one from the iPad |
| `scoreboard-host-new-party.jpg` | 🏆 on a new party: not connected yet, the starter Headshot and Prize tasks |
| `scoreboard-host-points.jpg` | Points on a task scored by hand, at the bottom of its page under the title: each contestant on one line, the name with "now N" under it, a small DQ chip, chips 1 to 5, then the bonus chip (Priya's tapped twice, Alex's once), "3 of 5 scored · 3 bonus points" (2026-10-18) |
| `scoreboard-host-points-iphone.jpg` | The points page at iPhone width: still one line per contestant, with the +1 at the end (2026-10-17) |
| `scoreboard-host-points-dq.jpg` | A by-hand task with a DQ after the points: Sam's 4 struck through but his +1 bonus kept, the people below him moved up with dashed chips for what they had, "Sam's DQ moved 3 people up. Don't move them", and Tom DQ'd with no points (2026-10-17) |
| `scoreboard-host-points-measured.jpg` | A measured live task's page: gold "Show the task", the song, the task card, then Points with a number box per contestant and "cm" after it, the points over the place, then "+1" (2026-10-18) |
| `scoreboard-host-points-override.jpg` | Overriding a measured point: Mei's points open the chips 1 to 5 (no "…"), "Automatic: 4 for 2nd"; Sam's 3 was set by hand (✎) (2026-10-17) |
| `scoreboard-host-points-measured-ipad.jpg` | The measured page on an iPad in landscape: DQ right after "Priya now 24", the box keeps its width, "+1" right after the points (2026-10-17) |
| `task-edit-scoring.jpg` | A task's ✎ page, on the live task "Hum a theme tune": its own page with "← Plan the party", the name, the note and "Scoring" always there, then "+ Task text", "+ Song", "+ Transition" and "+ 📏 Unit" for what's not set yet, gold Save, Cancel, "Remove this task" (2026-10-22, from the ABCD party) |
| `task-edit-arrival.jpg` | The ✎ page of the arrival task "Entrance": Task text open with type Other… "Arrival", the entrance text, and the "Give it to guests at check-in" switch on, "The last step of check-in, word for word." (2026-10-25, ABCD party) |
| `task-edit-db-meter.jpg` | "+ 📏 Unit" opened on a task with none: 🔊 dB meter beside 🎲 Dice under "Measured in", one open at a time with Done (2026-10-18) |
| `task-edit-db-meter-on.jpg` | A dB task's ✎ page with its unit section open: 🔊 dB meter pressed, "🔇 DQ if louder than" set to 90 dB, Done and "✕ Remove unit"; the song above it is one summary line (2026-10-18) |
| `scoreboard-host-points-db-dq.jpg` | A dB task, highest wins without going over 100: Priya's 101.2 struck through with "over 100" under her 0, the others moved up, "over 100 dB is a DQ" in the status line, gold "Done: back to Run of show →" (2026-10-18) |
| `scoreboard-host-points-db-lo.jpg` | A quietest-wins dB task: the LO chip under Mei's box while it's typed in, and Jo's LO in 1st (2026-10-17) |
| `scoreboard-host-tasks-contestants.jpg` | Plan the party on a wide iPad: the party line across the top, tasks on the left and contestants on the right, each task "· app task" or live (Dice tower, Five socks, Hum a theme tune), "+ Live task" and "+ App task", then "Taskmaster rules · 5 rules" and the envelopes across the page under both (2026-10-25, from the ABCD party) |
| `headshot-crop-choice.jpg` | Plan the party, Contestants: headshots as tall thumbnails the shape of the scoreboard's window; Greg's (a wide group shot) tapped, opening "Greg's headshot" with Crop, Replace and Cancel in his row (sketch, 2026-10-19, from the ABCD party) |
| `headshot-crop-page.jpg` | Crop opened on Greg's headshot: "← Plan the party", his whole group shot with the gold window (a dot on each corner to resize it) dragged onto him and the rest dimmed, the scoreboard's gold frame beside it showing the crop, "Back to the middle", gold Save and quiet Cancel (2026-10-22, from the ABCD party) |
| `headshot-crop-saved.jpg` | Back on Plan the party after Save: Greg's tall thumbnail now shows the part of his group shot he cropped to, the others still centred (sketch, 2026-10-19, from the ABCD party) |
| `headshot-crop-scoreboard.jpg` | Main screen: the scoreboard after the Prize task's update, Greg (9) framed on just him from his wide group shot by his saved crop, everyone else centred as before (sketch, 2026-10-19, from the ABCD party) |
| `pixelate-host-plan.jpg` | Plan the party, Contestants mid-arrival: "Pixelate until checked in" switched on under the heading with its muted line, Alex, Greg and Priya "checked in", Mei, Sam and Tom (no headshot yet) "not yet" (2026-10-20, from the ABCD party) |
| `pixelate-main-arriving.jpg` | Main screen: the scoreboard as guests arrive, before any points. Alex, Greg and Priya's faces; Mei and Sam, not checked in, as 3 by 4 mosaics of their crops; Tom's camera placeholder (2026-10-20, from the ABCD party) |
| `pixelate-main-reveal.jpg` | Sam's frame as he checks in, left to right: the 3 by 4 mosaic, then 6×8, 12×16, 24×32, 48×64 and his face, 400ms a step (drawn with `node docs/guest-shots/reveal.mjs`, 2026-10-20, from the ABCD party) |
| `headshot-crop-arrivals.jpg` | Run of show before the first task, "Here so far · 5 of 6": tall thumbnails in the scoreboard window's shape, Greg's showing his crop, Sam "not yet", Tom "checked in · no headshot yet" (sketch, 2026-10-19, from the ABCD party) |
| `scoreboard-host-update.jpg` | 🏆 with the scoreboard up: gold "Update the scores · N new tasks" |
| `scoreboard-host-remote-scoreboard-up.jpg` | The remote's main view while the scoreboard is on the big screen |
| `scoreboard-host-name-photo-task.jpg` | ✎ on a Photos task: "Photos: name it (optional)", no Scoring, the three "+" chips (2026-10-18) |
| `scoreboard-host-photos-named.jpg` | A named photo task running: "Photos: best costume" |
| `checkin-phone-list.jpg` | Guest's phone: "Joining Halloween party", tap your name |
| `player-join-code-first.jpg` | Guest's phone without the QR: the code alone with "Next", then the list to tap a name, and "Not on the list? Type your name" (taken when the field said "Game code"; it's "Party code" now, see `guest-join-code.jpg`) |
| `checkin-phone-confirm.jpg` | "You're Sam?" with gold "That's me" |
| `checkin-phone-not-on-list.jpg` | Not on the list: typing a name, "Back to the list" |
| `checkin-phone-headshot.jpg` | No headshot on file: "Add your headshot" |
| `player-not-right-party.jpg` | A guest's phone after check-in with the quiet "Not Jeffrey? Not the right party?" at the bottom, and where it lands: the party's list to tap a name, with "Wrong party? Enter a different code" |
| `headshot-task-host.jpg` | Headshot task on the remote: running order, "no headshot", Show everyone |
| `headshot-task-host-up.jpg` | A headshot on the big screen: still the one list, Sam pressed in as "on the big screen", Next, Lower the curtain |
| `headshot-task-main.jpg` | Main screen: one headshot in the gold frame |
| `headshot-task-main-everyone.jpg` | Main screen: everyone's headshots |
| `host-party-settings-name.jpg` | Plan the party with the party line opened by "Change": renaming the party, with the portrait and the host pin under it (2026-10-18) |
| `run-of-show-host.jpg` | The remote's home: the party line "Christmas party · ABCD" with a small "Show QR" chip at its right, "On the big screen: the curtain" with the Task · Scores · Clock · Curtain stage chips (Curtain pressed in) and a small "Show rules" chip under it (2026-10-25), the "Up next" card with gold "▶ Start Headshot", the read-only task list with one state each, and "Play a task that's not on the list", "Plan the party", "Party settings" at the bottom (party ABCD, 2026-10-19) |
| `up-next-transition.jpg` | The Up next card for Dice tower, a live task with a transition: gold "Start task 6 →" with "♪ Task fanfare · 0:08 · 🖼 Dice tower" as its second line (party ABCD, tasks 1 to 5 scored, 2026-10-22) |
| `up-next-transition-missing.jpg` | The same card when the music has gone from Transition music: "♪ Fanfare (old)" struck through and greyed, "not found", the picture still there, Start still gold (2026-10-22) |
| `host-sting.jpg` | Dice tower's page two seconds after Start: "On the big screen: Dice tower's transition picture" and the "⏹ Task fanfare · 0:06 left" strip, one tap ends it; the task's song strip disabled, "after the transition" (2026-10-22) |
| `host-sting-held.jpg` | Dice tower's page after its transition video has ended: the "⏹ Snowy intro · last frame" strip (the last frame stays on the big screen), the replay strip back to ▶, and the task's song playable (2026-10-23) |
| `host-replay.jpg` | Dice tower's page after its transition has played: "On the big screen: the curtain", the replay strip "♪ Task fanfare · 0:08 · 🖼 Dice tower ▶" above the song strip (2026-10-22) |
| `task-edit-transition.jpg` | Dice tower's ✎ page with Transition open: "Plays on the big screen the moment you tap Start.", Music (♪ Task fanfare 0:08), Picture (🖼 Dice tower), "Or a video, on its own" (No video), "▶ Try it on the big screen" with "Plays what's picked now, before you save.", "The picture comes down when the music ends." (2026-10-22) |
| `task-edit-transition-try.jpg` | The same part while Try it plays: the button pressed in, "⏹ Stop" (2026-10-22) |
| `run-of-show-host-scrolled.jpg` | Run of show scrolled down to the task list (party ABCD, Halloween party): the four header icons stay at the top on their dark band, with the page sliding under them. Older host screenshots show the header without its band (2026-10-19) |
| `run-of-show-host-scores-up.jpg` | The scores up: the scoreboard's controls take the top slot, gold "Update the scores" with "On the big screen: the scores, before Hum a theme tune", "Lower the curtain" as a link, and the "Up next" card's button paper (2026-10-18) |
| `run-of-show-host-scores-updated.jpg` | After the update: gold "Lower the curtain" alone in the top slot, the pending note gone (2026-10-18) |
| `task-page-host-live.jpg` | A live task's page: "← Run of show", the task as the title, "Task 4 of 8 · live task", the BIG SCREEN and PHONES rows of radio buttons (Nothing / The task, Nothing pressed in), the song strip, the note, the task card, gold "▶ Start the clock · 5 min" with "Puts it on the big screen. One player at a time?" under it, then Points with a number box (2026-10-25) |
| `task-page-host-live-up.jpg` | The same with its words on the big screen: "On the big screen: the task", "The task" pressed in on the BIG SCREEN row (2026-10-18) |
| `task-parts-host.jpg` | A task with two parts: "Dice tower" with two rows of radio buttons, BIG SCREEN and PHONES, each Nothing · Part 1 · Part 2 with Nothing pressed in, then the Individual and Team cards to read from, each with its gold "▶ Start the clock" (3 min, 2 min) under it (2026-10-25) |
| `task-parts-host-up.jpg` | The same with part 2 on the big screen: "On the big screen: the task, part 2", BIG SCREEN set to Part 2 and PHONES still Nothing (2026-10-18) |
| `task-parts-main.jpg` | The big screen with part 2 up: only the TEAM TASK card, no word "part" (2026-10-18) |
| `task-parts-host-phones.jpg` | The same task with part 1 on the big screen and part 2 on the phones, each row set apart from the other (2026-10-18) |
| `guest-task-parts-phone.jpg` | A guest's phone with part 2 up: "Here's the task. Read it, then put your phone away.", then the same paper task card as the host's, TEAM TASK centred, no task name, no "part" (2026-10-18) |
| `task-parts-edit.jpg` | The ✎ page with "Task text" open on a two-part task: PART 1 and PART 2 each with their type and text, "✕ Remove this part", "+ Add a part" (2026-10-18) |
| `task-page-host-app-game.jpg` | An app task's page (Photos: most festive thing) with entries coming in: "Task 2 of 8 · app task", "Show the task" and the card, "First up: Alex →", Points at the bottom (2026-10-19, from the ABCD party) |
| `task-page-host-points-done.jpg` | Everyone shown and scored: "All 5 shown." with "◫ Show everyone", Points with Priya's +1, gold "Done: back to Run of show →" (2026-10-18) |
| `task-song-edit.jpg` | "Change" on the song summary line: "Song (optional)" opened with its picker and ✕, Done and "✕ Remove song", the other summary lines kept above and below (2026-10-18) |
| `task-song-edit-missing.jpg` | A task whose song left the folder: the title struck through, "Not in the music folder any more. Pick another, or ✕." (2026-10-18) |
| `converter-host-empty.jpg` | 📏 Useless conversions (2026-10-15; now with "← Back" and the status line on top): "How much?", the tasks' units first (the next to score chosen), then Height · Length · Weight · Time · Volume and the common units, dimmed while a task's unit is in use |
| `converter-host-result.jpg` | After "Surprise me": three lines to read aloud, the working in small print, "Use a different unit ▾", "Show on the big screen" |
| `converter-host-loudness.jpg` | The converter on a dB task's reading: Loudness among the kinds, "94.2 dB is / about 4.2 blenders at once / on high, at the counter" and "a blender is about 88 dB" (2026-10-17) |
| `converter-host-other-unit.jpg` | "Use a different unit ▴" open: every unit of the kind, the one shown in gold |
| `converter-host-common.jpg` | Measuring in a common unit: Weight, kg, 70 |
| `converter-host-volume.jpg` | Volume (2026-10-17): the five kinds three and two, the volume units (ml L tsp tbsp fl oz cup pt qt gal), 2 cups as a fraction of a minute of shower |
| `converter-host-imperial-first.jpg` | At an imperial party (2026-10-18): the units above "How much?", "in ft mm cm m", opening on ft with its two boxes, ft and in, even on a phone that last used cm |
| `converter-host-feet-inches.jpg` | 5 ft 11 in typed in the two boxes: "5 ft 11 in tall is / about 1.23 Danny DeVitos" and "5 ft 11 in · Danny DeVito is about 4 ft 9 ¾ in" (2026-10-18) |
| `converter-host-pounds-ounces.jpg` | 1 lb 8 oz: "1 lb 8 oz is / 1.82 pounds of gold" and the label-style "24 oz (1 lb 8 oz) · a pound of gold is 13 ¼ oz" (2026-10-18) |
| `converter-host-find-thing.jpg` | "a thing ▴" open under the units (2026-10-21): "Find a thing…" with "eif" typed, leaving Eiffel Tower · 330 m |
| `converter-host-thing.jpg` | The Eiffel Tower picked as the starting thing, "How much?" a count (1), and Jimothy picked from "Or pick one ▾": "The Eiffel Tower is / about 2,165 Jimothys" and "1 Eiffel Tower = 330 m · Jimothy is about 15.24 cm" (2026-10-21) |
| `converter-alone-open.jpg` | 📏 on its own at `/convert` (2026-10-22): no header and no party, opening on a US phone on Height, ft and its two boxes, "US units (ft, lb, cups)" switched on at the bottom |
| `converter-alone-result.jpg` | The same, a sandwich: Length, 1 ft 2 in, Jimothy picked: "1 ft 2 in long is / about 1 Jimothy / Seattle's famously round raccoon, nose to rump", the switch under the card |
| `converter-host-pick-one.jpg` | "Or pick one ▴" under "Surprise me", before any result (2026-10-21): the find box with "jim" typed, leaving Jimothy · about 15.24 cm |
| `converter-host-flipped.jpg` | After "⇄ Flip it" (2026-10-21): "Jimothy is / about 1/2,165 the height of the Eiffel Tower / with its antennas", "1 Jimothy = about 15.24 cm · the Eiffel Tower is 330 m", the chip now "Jimothy ▾" |
| `converter-host-dice-imperial.jpg` | A task's unit at an imperial party: "39 dice tall is / 5.11 soda cans" and "39 dice = 2 ft ½ in · a soda can is 4 ¾ in" (2026-10-18) |
| `host-party-units.jpg` | Plan the party's summary line open: "… · pin set · imperial", and "📏 Conversions in" with Metric and Imperial (2026-10-18) |
| `converter-host-on-screen.jpg` | The result on the big screen: the toggle on, 📏 glowing in the header |
| `task-unit-edit.jpg` | A task with a unit: "📏 Measured in · cm · one is 1 cm" as one summary line with Change, the song and the task text the same (2026-10-18) |
| `task-unit-empty.jpg` | The "+ 📏 Unit" section just opened: the name field and "🎲 Dice (16 mm)" (2026-10-18) |
| `host-game-task-song.jpg` | An app task's page with its task's song strip under the status line (2026-10-18) |
| `run-of-show-host-playing.jpg` | The run of show during a game: "Now playing: Photos: best costume · Open →" |
| `run-of-show-host-play-a-game.jpg` | "Play a task": a task that's not on the list, the same page with no number and no points (2026-10-19, from the ABCD party) |
| `run-of-show-host-add-game.jpg` | "+ App task" on Plan the party, "Which task?": Secret Tasks, Headshot and Prize task greyed out as "on the list", Photos still offered; the live tasks named Dice tower, Five socks and Hum a theme tune (2026-10-22, from the ABCD party) |
| `host-setup-file.jpg` | The "Setup file" row at the bottom of Plan the party: Import and Export links on the right and "Tasks, tiebreaker, secret tasks, the light and the Taskmaster rules. Not guests or points." under it (2026-10-24, ABCD party) |
| `plan-host-rules.jpg` | Plan the party's "Taskmaster rules · 5 rules" opened: the Rules box (a rule a line), the Last paragraph ("The standard words.") and the Sign-off (2026-10-24, ABCD party) |
| `plan-host-print.jpg` | Plan the party's Print group: "Print" with Download PDF, then the Check-in sign, Taskmaster rules ("5 rules"; hanging off it, "The sign and the rules print on" One page / Two pages, Two pages picked), Task pages ("All 5 with task text" · Change) and Secret tasks ("10 in the pile", 8 to cut picked) switches, all on, each switch's options on a gold rule under it (2026-10-24, from the ABCD party) |
| `plan-host-print-pick.jpg` | The same with Change open under Task pages: a chip per task with task text, Photos and Dice tower unticked, "3 of 5 with task text", Done (2026-10-24, from the ABCD party) |
| `rules-pdf.jpg` | The Taskmaster rules page of the print PDF: TASKMASTER RULES, the five standard rules numbered, the last paragraph, TASKMASTER on the right with room under it for a real seal (2026-10-24, ABCD party) |
| `rules-pdf-one-page.jpg` | "One page": a landscape sheet with the rules on the left and the check-in sign on the right, both centred down the page (2026-10-24, ABCD party) |
| `checkin-sign-pdf.jpg` | The check-in sign PDF from the ABCD Halloween party: HALLOWEEN PARTY, the join QR, "Contestants scan here", "Your time starts now." and the no-camera line (2026-10-23) |
| `task-cards-pdf-page.jpg` | The downloaded PDF's first page: a task's Individual part, heading centred in capitals, the paragraphs, the block centred down a white Letter page (2026-10-18) |
| `task-cards-pdf-secret-cut.jpg` | A secret sheet, "8 to cut": a 2 × 4 grid of SECRET TASK cards with faint cut lines (2026-10-18) |
| `task-cards-pdf-secret-fold.jpg` | A secret sheet, "4 to fold": a 2 × 2 grid, each card its own envelope-sized fold, no fold lines (2026-10-18) |
| `host-setup-import-check.jpg` | The import check under that row, from the real `ImportCheck` component: "Import \"Halloween party\"?", "Nothing changes until you tap Import.", the tasks as they'll be (unchanged, new, kept: has points), Removed, Tiebreaker, Secret tasks with who picks again, The light, songs not in the music folder, gold "Import 5 tasks" and Cancel (2026-10-18) |
| `secret-tasks-host-who-has-what.jpg` | The host's ✉ page: "Haven't looked yet: Tom", then "Who has what" with Sam's task opened, Tom's row "hasn't looked" (re-shot 2026-10-18 from the ABCD party) |
| `secret-tasks-host-pile-open.jpg` | "✉ Secret envelopes · 10 in the pile" opened with Change on Plan the party before the night: two more typed into "New tasks, one per line", Add to the pile, and the pile to fix or take out: the six the guests go on to pick (Sam's "Hum a tune only you know.") and four more (2026-10-22, from the ABCD party) |
| `secret-tasks-player-pile-drag.jpg` | A guest's phone picking an envelope: the pile, then an envelope being dragged off the others |
| `secret-tasks-player-envelope.jpg` | A guest's envelope: sealed ("Tap the seal to open it."), and open with "Seal it again" |
| `secret-tasks-player-rules.jpg` | A guest's envelope with the circled ? beside the heading, closed and then open on the rules card |
| `secret-tasks-host-send-back.jpg` | "Who has what" with Sam's ✎ open: Save, Cancel and "Send it back to the pile" |
| `prize-player-choose.jpg` | Prize task on a guest's phone after check-in: "🎁 Your prize" under "✓ You're in", one "Add photos" button |
| `prize-player-check.jpg` | Prize task: checking the picks before submitting, thumbnails with ≡ and ✕, the first photo starred ★ for the haul, "+ Add more", gold Submit (stand-in photos) |
| `prize-player-submitted.jpg` | Prize task: the receipt after submitting, "✓ Submitted", the photos in order with ★, "Change my photos" (stand-in photos) |
| `prize-host-picked.jpg` | Prize task on the iPad: the contestants in no set order beside Sam's prize, his photos as previews with ★, nothing on the big screen yet (stand-in photos) |
| `prize-host-before.jpg` | The host phone's Prize task page before it starts, mid-party: "Prizes in · 3 of 6" under Start, Alex, Mei and Tom with "+ Add photos", Greg, Priya and Sam receding with "1 photo · + add", the hint that guests add their own (2026-10-25) |
| `prize-host-up.jpg` | The host phone's Prize task page: who has photos in (Sam presenting), then Sam's three photos with the second on the big screen, Add photos, Lower the curtain, Points (re-shot 2026-10-18; the task has no words here, so no paper card) |
| `prize-main-photo.jpg` | Main screen: one prize photo hung in the gold frame like a headshot, with the small label "PRIZE · Sam" (re-shot 2026-10-18 from the ABCD party, Sam's sock puppet) |
| `main-prize-haul.jpg` | Main screen at the end of the party: "Prize Haul" across the top, the winner's headshot in the centre with "Priya is the winner!" and every prize's ★ photo hung around it with "from Sam" placards (stand-in photos) |
| `main-prize-haul-hanging.jpg` | The same haul mid-way through hanging, the prizes going up one by one from the centre outwards |
| `run-of-show-host-haul-remote.jpg` | The run of show after the last update: gold "🎁 Show the prize haul · Priya", "Lower the curtain" as a link (2026-10-18) |
| `prize-host-adding.jpg` | Prize task on the iPad: the host adding photos to Jo's prize, one sent (★, since Jo had none) and one still sending (rendered from the component with stand-in photos) |
| `run-of-show-host-prizes-in.jpg` | Run of show mid-party: the Prize task's row reads "2 of 5 prizes in" (2026-10-18) |
| `prize-player-presented.jpg` | Prize task on a guest's phone once the host has started presenting their prize: the receipt with "🔒 Your prize has been presented." in place of "Change my photos" |
| `prize-player-after.jpg` | The same guest later in the party: the prize card shrunk to one line, "🎁 🔒 Your prize has been presented." |
| `run-of-show-host-haul-up.jpg` | The haul on the big screen: gold "Lower the curtain", "Back to the scoreboard" as a link (2026-10-18) |
| `run-of-show-host-haul-waiting.jpg` | The scoreboard up with a task still without points: "The prize haul comes once every task has points. Still none for Prize task." under gold "Lower the curtain", and the "Up next" card's button paper (2026-10-18) |
| `main-prize-haul-winner-only.jpg` | The prize haul when no prize has photos: "Prize Haul" and the winner's headshot alone, "Priya is the winner!" |
| `run-of-show-host-arrivals.jpg` | Run of show before the first task: "Show QR" by the code, the stage chips and "Show rules" under the big-screen line, then "Here so far · 5 of 6" in guest-list order with headshots and "checked in" or "not yet" (dimmed), then the Up next card with gold "▶ Start Headshot" (party ABCD, 2026-10-19) |
| `host-new-guest.jpg` | A guest who isn't on the scoreboard comes as a card at the top of the page: "Riley joined, but isn't on the scoreboard. Add them if they're playing." with "Add Riley" and "Not playing" (2026-10-18) |
| `host-new-guest-late.jpg` | The same card on a task page, mid-show: it appears on whatever page the host is on (2026-10-18) |
| `scoreboard-host-not-playing.jpg` | Plan the party after "Not playing": Riley stays under "Here, but not on the scoreboard" marked "not playing", with "+ Add" if they change their mind (2026-10-18) |
| `run-of-show-host-finale.jpg` | Every task has points: the Up next card becomes "The finale · All 8 tasks scored" with gold "🏆 Declare the winner", the quiet end-night link gone (2026-10-18) |
| `run-of-show-host-declare.jpg` | Run of show mid-party with tasks unscored: a quiet "End the night now: declare the winner" under the task list (2026-10-18) |
| `run-of-show-host-declare-update.jpg` | After "Declare the winner": the scoreboard is up, gold "Update the scores" for one last update (the status line names the task it adds), and "Declaring the winner with Prize task unscored. Not yet" (2026-10-18) |
| `run-of-show-host-declare-haul.jpg` | After that last update: gold "🎁 Show the prize haul · Priya", the winner decided on the points so far (2026-10-18) |
| `run-of-show-host-declared.jpg` | Back at the curtain after the haul with a task unscored: "Declaring the winner with Prize task unscored. Not yet" under the Up next card (2026-10-18) |

Tiebreaker task (taken on 2026-10-13, from the real components with a made-up party):

| File | What it shows |
|---|---|
| `run-of-show-host-tiebreaker.jpg` | Plan the party: the tasks with ≡ and ✎ (no ▶ Start), "+ Live task" and "+ App game" (taken before it became "+ App task"), then "Tiebreaker task · only if there's a tie" as a summary line with ✎ under the list, then the contestants, "Add contestants, one per line" and "✉ Secret envelopes · 12 in the pile" with Change (2026-10-18) |
| `run-of-show-host-tiebreaker-edit.jpg` | ✎ on the tiebreaker task: its own page with "← Plan the party", name, note, "+ Task text" and "+ Song", no Scoring and no "Remove this task" (2026-10-18) |
| `run-of-show-host-haul-remote-tie.jpg` | The run of show after the last update with Sam and Priya tied at the top: gold "Play the tiebreaker task · Sam and Priya", "Lower the curtain" as a link (2026-10-18) |
| `tiebreaker-host-playing.jpg` | The tiebreaker's page, with the curtain down: "← Run of show", its name as the title, "Tiebreaker · Sam and Priya", the note to read out, "Tap who won.", nobody tapped (2026-10-18) |
| `tiebreaker-host-won.jpg` | The same page with Sam tapped as "won the tiebreaker": gold "🎁 Show the prize haul · Sam" under the status line (2026-10-18) |

Task text (taken on 2026-10-18, from the real components with a made-up party; the monster lines are stand-ins):

| File | What it shows |
|---|---|
| `run-of-show-host-task-text-edit.jpg` | "Change" on a live task's task text: "Task type (optional)" with the heading it makes, then "Task text (optional)" grown to fit the story, Done and "✕ Remove task text"; the song and unit stay as summary lines (2026-10-18) |
| `run-of-show-host-tiebreaker-text-edit.jpg` | The tiebreaker's task text opened with "Change": no type picked, so "Heads the task text: TIEBREAKER TASK." (2026-10-18) |
| `tiebreaker-host-text.jpg` | The tiebreaker's page with its text: gold "Show the task", the song, the note, the story on the task card (TIEBREAKER TASK centred), and "Tap who won." fixed to the bottom with Sam and Priya side by side (2026-10-18; older shot: the page now has the BIG SCREEN and PHONES radio rows in place of "Show the task") |
| `tiebreaker-host-text-mid.jpg` | The same page scrolled mid-story: the bar stays at the bottom |
| `tiebreaker-host-text-won.jpg` | Priya tapped as "won the tiebreaker": gold "🎁 Show the prize haul · Priya" with paper "Show the task" under it (2026-10-18; older shot: the page now has the BIG SCREEN and PHONES radio rows in place of "Show the task") |
| `tiebreaker-host-text-up.jpg` | The story on the big screen: "On the big screen: the task", the gold button pressed in (tap it again to lower the curtain) (2026-10-18; older shot: the page now has the BIG SCREEN and PHONES radio rows in place of "Show the task") |
| `scoreboard-host-points-text.jpg` | A live task's points page with its text: INDIVIDUAL TASK on the card under the note, "Show the task" under "Show the scoreboard" |
| `scoreboard-host-points-text-up.jpg` | The same with its text on the big screen |
| `main-task-text.jpg` | The big screen: the tiebreaker's story on the task card, centred on the curtain, TIEBREAKER TASK centred at the top, the type shrunk to fit |

Host pin (taken on 2026-10-13, from the real components with a made-up party):

| File | What it shows |
|---|---|
| `host-pin-connect.jpg` | A new phone connecting to a pinned party: "Connecting to Halloween party ABCD", the pin with 👁, gold "Connect" |
| `host-party-settings-pin-add.jpg` | The same with no pin yet: "Host pin" under the portrait, "4 to 6 digits…", Save (2026-10-18) |
| `main-pin-open.jpg` | The big screen opening a pinned party: the same pin step at TV size, gold "Open the party", "📺 Show it here too" needing no pin |
| `main-hidden-menu-pin.jpg` | The ☰ Menu with "🔑 Host pin on: a new phone needs it to connect. Remove the pin" |
| `host-pin-send-link.jpg` | Plan the party's party line opened, the pin set, and "📤 Send yourself the host link" under it: the way onto the remote from another of the host's phones with no big screen to scan (2026-10-24) |
| `host-taken-over.jpg` | The host remote's start page on the phone the remote was taken from: "Another phone took over Christmas party · ABCD." and gold "Take it back" above "Start a new party" (2026-10-24) |
| `host-handover-ask.jpg` | A party with no pin, its remote on the host's iPad: the iPhone reaching it gets "Christmas party · ABCD already has a host remote." and "Ask the host phone to hand over" (2026-10-25) |
| `host-handover-waiting.jpg` | The same iPhone after asking: "Asked the host phone. Check that it shows 472", "Waiting for its OK…", Cancel (2026-10-25) |
| `host-handover-card.jpg` | The iPad's card on Run of show: "Another phone wants the host remote. Hand over only if it shows 472", Hand over and Decline (2026-10-25) |

Video limits (taken on 2026-10-14, from the real `PlayerView` with a made-up party and a 2½-minute test video):

| File | What it shows |
|---|---|

The task pages (taken on 2026-10-21 from the ABCD party with `docs/guest-shots`, for the brochure's task pages in [docs/showcase](../showcase/README.md); the photos are emoji stand-ins and the headshots drawn faces):

| File | What it shows |
|---|---|
| `photos-main-photo.jpg` | Photos: the most festive thing on the big screen, Mei's photo (a snowman) in the gold frame with "Photo · Mei" |
| `photos-main-everyone.jpg` | Everyone's festive photos at once, six gold frames with name plates |
| `photos-host-up.jpg` | The host phone's Photos page with Mei's photo on the big screen: "Mei, 3 of 6", Lower the curtain, Points |
| `headshot-main-photo.jpg` | The Headshot task: Sam's headshot in the gold frame with "Headshot · Sam" |
| `headshot-main-everyone.jpg` | Everyone's headshots at once |
| `headshot-host-up.jpg` | The host phone's Headshot page with Sam up: gold "Next: Tom →", the running order with "shown" and "on the big screen" |
| `light-main-lit.jpg` | The light computer's page with the bulb lit (red, one secret) over the curtain |
| `light-main-all.jpg` | The light computer's page in "All at once": six bulbs in their own colours, red (stops smiling) and blue (raises an arm) just gone on |
| `light-host-change.jpg` | The host's 💡 page with Change open: One secret, Smiles or All at once, then the seven secrets with Stops smiling picked |
| `light-host-start.jpg` | The host's 💡 page before the light is started: "Not started. It runs on the big screen's computer, out of sight…", gold "Start the light", the `/light` line for another computer, the secret and Got it (2026-10-24) |
| `light-host-camera.jpg` | Just after Start: "✓ Camera: Logitech C920, sees 1 person", the head the camera finds drawn on an empty frame (never the picture), Which camera, "Run it on the processor" and gold "Next: the Hue lamp" (2026-10-24) |
| `light-host-lamp.jpg` | The lamp step: the bridge at 192.168.1.50, Living room picked of three lamps, gold "Flash the lamp", paper "Done: the light is ready" (2026-10-24) |
| `light-host-ready.jpg` | Ready: the "Light on" switch (off), "Off. The camera isn't watching.", "Ready on the big screen's computer: Logitech C920 · Hue lamp: Living room · Set up", the secret and Got it (2026-10-24) |
| `light-host-flash.jpg` | The host's header during a flash: 💡 filled and glowing red for the second the lamp is on (2026-10-24) |
| `light-host-left-over.jpg` | A /light page ran the light and was closed without Stop: "The /light page that was running the light has closed.", gold "Run it on the big screen instead", "Or open …/light on that computer again.", no switch or test (2026-10-24) |
| `light-host-trouble.jpg` | The lamp dropped mid-game, light on: 💡 with the alert dot, "The Hue lamp isn't responding: couldn't reach the bridge. Check the lamp is switched on at the wall, then fix it here.", Sam 1st and Priya 2nd still on Got it (2026-10-24) |
| `light-host-trouble-fix.jpg` | "fix it here" opened: the lamp step with "○ Hue lamp: Living room, not responding", "Switch the light off to test the lamp…" instead of Flash the lamp, and the bridge's error (2026-10-24) |
| `light-host-got-it.jpg` | The host's 💡 page with the light on: "Camera sees 6 people, 2 smiling.", "Light it in 2 s", the secret, and Guesses: Sam ✓ 1st 5 pts, Priya ✓ 2nd 4 pts, everyone else with Right and Wrong (re-shot 2026-11-01) |
| `light-host-wrong.jpg` | Guesses after Mei's wrong guess was just tapped: Alex and Mei "✗ wrong · 0 pts", Sam and Priya with their places, Greg and Tom still with Right and Wrong, "✗ Mei guessed wrong · 0 points, locked in." (2026-11-01) |
| `light-host-wrong-fix.jpg` | Alex's wrong row tapped open: "Marked wrong by mistake? Taking it back gives Alex Right and Wrong again." and "Take Alex's guess back" (2026-11-01) |
| `light-host-score.jpg` | The light's points page, a read-out: "guessed wrong", "didn't guess" or "got it 2nd" per row, 0 for anyone without a right guess, no DQ or bonus chips, "2 got it · 2 wrong · 2 didn't guess", and Done (2026-11-01) |

The download-all zip (2026-10-25, the ABCD party's last night: Alex and Priya tied on 30 after eight tasks, Priya won the tiebreaker; `node docs/guest-shots/zip.mjs` draws the files with the app's own renderers, `shoot.mjs zip-main-menu zip-main-zipping` the TV):

| File | What it shows |
|---|---|
| `zip-main-menu.jpg` | Main screen: the final scoreboard with the ☰ Menu open, "⬇ Download photos, videos & scores (6)" just above End session (2026-12-20) |
| `zip-main-zipping.jpg` | Main screen: the menu closed after the click, the greyed "Zipping 6 / 6…" in the bottom-left corner (2026-12-20) |
| `zip-final-scoreboard.jpg` | "Final scoreboard.png": the scoreboard redrawn at 1920×1080, faces sharp, tilts frozen, only Priya enlarged with the "Tiebreaker" placard |
| `zip-prize-haul.jpg` | "Prize haul.png": the haul at 1920×1080, Priya in the centre, the four prizes hung |
| `zip-scores-by-task.jpg` | "Scores by task.pdf", page 1: the grid lowest to highest, "3 +1" and "DQ", the top points underlined and Priya's 30 circled in blue pen, "Tiebreaker: Priya" |

A completed party (2026-10-28, the same last night: Priya won the tiebreaker, her haul still up; `node docs/guest-shots/shoot.mjs lock-…`):

| File | What it shows |
|---|---|
| `lock-host-offer.jpg` | Run of show at 11pm with the haul up: gold "Lower the curtain", then a paper slot "That's the night. Lock the party so nothing changes by accident? Guests can still add prize photos.", paper "🔒 Lock the party" and "Not yet" |
| `lock-host-run-of-show.jpg` | The morning after: under the party line, the red "✓ Completed" stamp on paper, "🔒 Locked Oct 31. Points, entries and guests stay as they are. Adding or removing a photo asks first." and "Unlock to change something"; the haul still on the big screen |
| `lock-host-points-tapped.jpg` | Dice tower's points, locked: "· 🔒 locked" on the status line, the given points at full strength and the rest faded; Sam's 4 tapped, so under his row "🔒 The party is completed, so Sam stays on 2. Unlock Dice tower to change it." |
| `lock-host-points-unlocked.jpg` | The same page after "Unlock Dice tower" and its confirm: every chip live, "· 🔓 unlocked · Lock it"; leaving the page locks it again |
| `lock-host-plan.jpg` | Plan the party's Contestants on the locked party: "🔒 The party is completed, so guests can't be added or removed. Unlock the party on Run of show to add or remove guests.", the ✕ greyed, no add box |
| `lock-guest-home.jpg` | Sam's phone: "The party is over. Thanks for playing!" under his name tag; the to-do list with "Prize photos · presented · + add more" |
| `lock-guest-prize-add.jpg` | Sam adding to his presented prize: "Prize task · presented", "Add to your prize"; the goat and jerky flowers already sent (no ✕, no ≡, the ★ stays), the sock puppet new with ✕; "🔒 The party is completed. New photos join the end of your prize, and can't be taken off once they're sent.", gold "Add 1 photo" |
| `lock-guest-join.jpg` | A new phone on the party's code: "Christmas party is over, so nobody new can join.", "Here on another phone? Tap your name tag." and only the checked-in guests' faded tags |

Snowflake (task 6 in the ABCD party; drawn with `docs/guest-shots` from `snowflakes.ts`, 2026-12-21). Greg cut down one fold, so his falls into three. Judged by letter since 2026-12-22 (A is Mei's, B Alex's, C Greg's, D Sam's, E Tom's, F Priya's), and Mei's is the coolest:

| File | What it shows |
|---|---|
| `snowflake-guest-cutting.jpg` | Sam's phone mid-cut: "Task 6 of 8 · Paper", "It's task time. 1:51 left.", the folded wedge in white paper with the folds dashed and the sheet's outline faint where paper was, a triangle just cut out of it, "✂ Drag to cut. Bits you cut off fall away." with ↶ Undo, gold "Send my snowflake" (party ABCD, 2026-12-21) |
| `snowflake-guest-sent.jpg` | The receipt: the wedge small, "✓ Submitted", "🔒 Your snowflake is locked in. You'll see it unfold on the big screen.", "Snowflake sent. 1 thing left to do." (party ABCD, 2026-12-21) |
| `snowflake-host-clock.jpg` | The host's task page while the clock runs: "The coolest snowflake wins.", the show's clock at 1:52, "End now: send everyone's" (party ABCD, 2026-12-22) |
| `snowflake-host-unfold.jpg` | The host's task page as C falls apart: gold "▶ Unfold D", and on Points each snowflake beside its 1 to 5, by letter: A, B and C open, C "Fell apart" with its DQ pressed, D to F still folded (party ABCD, 2026-12-22) |
| `snowflake-host-judge.jpg` | All of them hanging on the TV, "❄ Hang them all" pressed in: A has 5, E has 2, C is a DQ, and under them "Score every snowflake, then show the scores." (party ABCD, 2026-12-22) |
| `snowflake-host-judged.jpg` | Every one judged, still by letter: gold "Show the scores" (party ABCD, 2026-12-22) |
| `snowflake-host-scores.jpg` | Once the names are up on the TV: the same rows by name with "now 5", and gold "Done: back to Run of show →" (party ABCD, 2026-12-22) |
| `snowflake-host-locked.jpg` | The same page the morning after, the party locked: the names, and Points greyed with "🔒 locked" (party ABCD, 2026-12-22) |
| `snowflake-main-unfold.jpg` | The TV, the last one unfolded: the wedge six times round its point, alternate ones flipped, on the curtain with a soft glow, only "F" on its paper label, "SNOWFLAKE · 6 of 6" (party ABCD, 2026-12-22) |
| `snowflake-main-apart.jpg` | The TV, the third: unfolded, then drifted into its three pieces, "C" and "DQ · fell apart" (party ABCD, 2026-12-22) |
| `snowflake-main-hanging.jpg` | "❄ Hang them all": all six on threads, high and low by turns, by letter, C in its three pieces, "SNOWFLAKE · the coolest wins" (party ABCD, 2026-12-22) |
| `snowflake-main-scores.jpg` | "Show the scores", played through: the letters turned over to names with their points, Greg's 0 to Alex's 4 on paper, Mei's 5 in gold with the name ringed (party ABCD, 2026-12-22) |

Ring the bells (task 6 on the run of show, `docs/guest-shots`: `bells-*`): Sam at the bells, ringing Jingle Bells, after Alex and Greg have had their goes (party ABCD, 2026-12-21):

| File | What it shows |
|---|---|
| `bells-guest-up.jpg` | Sam's phone mid-go: "You're up! Ring the carol on the big screen.", the card "Task 6 of 8 · Ring the bells" titled "Jingle Bells", the line's words with "Jingle bells, jingle bells, jingle" gold, the bell table (blank bells) and "⏱ 0:23… Keep ringing!" |
| `bells-guest-watch.jpg` | Greg's phone meanwhile: "Sam is at the bells. Listen to the big screen." |
| `bells-main.jpg` | The big screen mid-go: "Jingle Bells" and its words, five gold; the table with the latest bell glowing; Sam on paper, the clock at 0:23, "7 of 11 notes", "1 restart" |
| `bells-main-done.jpg` | The big screen once the line is done: every word gold, the clock stopped at 0:41.7, "2 restarts" and the ✓ Done stamp |
| `bells-host-setup.jpg` | The task's page before a go: "1. Who rings?" (Alex and Greg "played", Sam picked), "2. Which carol?" with all eleven songs, Jingle Bells chosen and its notes (re-shot 2026-12-22 with the seven new ones), gold "Start Ring the bells", and Points: "Fastest wins · times from the bells · 2 of 6 played" |
| `bells-host-go.jpg` | The same page mid-go: "Sam at the bells", the carol's notes, "⏱ 0:23… · 7 of 11 notes · 1 restart", "Let me ring the bells" off, the host's copy of the table with each note on a tag, ↺ Restart and Next go |
| `bells-host-done.jpg` | Sam's go done: "✓ Done in 0:41.7, with 2 restarts.", "Saved for the scoreboard: 2nd fastest of 3 so far.", and his time on the points rows (Greg 0:38.9 first) |
| `bells-host-locked.jpg` | The morning after, the party locked: everyone's time, faded, "· 🔒 locked"; tapping Start says "🔒 The party is completed, so Ring the bells stays as it ended. Unlock Ring the bells to start it again." |

Gingerbread (holiday task 5), from the ABCD party's Christmas night with Gingerbread as task 6 of 8, drawn by `docs/guest-shots/gingerbread.ts` (Priya ices the lot, Alex and Mei most of it, Sam the top half, Greg decorates, Tom spills onto the plate):

| File | What it shows |
|---|---|
| `gingerbread-guest-before.jpg` | Sam's phone before the clock: "TASK 6 OF 8 · BISCUIT", "Gingerbread", the biscuit on its plate, "Your time starts when the host says." (party ABCD, 2026-12-21) |
| `gingerbread-guest-icing.jpg` | 35 seconds in: "It's task time. 0:55 left.", Sam's top half iced, "White icing" and ↶ Undo, gold "Send my biscuit" (party ABCD, 2026-12-21) |
| `gingerbread-guest-confirm.jpg` | After "Send my biscuit": "Send your biscuit? You can't change it after.", "Keep icing" and gold "Yes, send it" (party ABCD, 2026-12-21) |
| `gingerbread-guest-sent.jpg` | The receipt: "Biscuit sent. 1 thing left to do.", the biscuit small, "✓ Submitted", "🔒 Your biscuit is in the oven. You'll see it on the big screen." (party ABCD, 2026-12-21) |
| `gingerbread-main-clock.jpg` | The TV while they ice: the show's clock (party ABCD, 2026-12-21) |
| `gingerbread-main-tray.jpg` | "▶ Out of the oven": the first tray (Alex, Greg, Mei) on parchment in its steel rim, "Tray 1 of 2" (party ABCD, 2026-12-21) |
| `gingerbread-main-tray-2.jpg` | "Next tray": Priya, Sam and Tom, Tom's icing over his left hand onto the tray, "Tray 2 of 2" (party ABCD, 2026-12-21) |
| `gingerbread-main-icing.jpg` | "Show the icing": all six most iced first, "86% iced" to "16% iced", Priya glowing with the gold 5, Greg's +1 for best biscuit, Tom last, "DQ · icing on the plate", his spill ringed red (party ABCD, 2026-12-21) |
| `gingerbread-host-start.jpg` | The host's task page before the clock: the task's words, the clock at 1:30 and gold "Your time starts now" (party ABCD, 2026-12-21) |
| `gingerbread-host-running.jpg` | While they ice: "On the big screen: the clock", the clock and "End now: send everyone's" (party ABCD, 2026-12-21) |
| `gingerbread-host-done.jpg` | Time's up: "the task, 6 of 6 submitted", gold "▶ Out of the oven", Points "0 of 6 measured" (party ABCD, 2026-12-21) |
| `gingerbread-host-tray.jpg` | After the tap: "Next tray (2 of 2)", "Most iced first · 5, 4, 3, 2, 1 on Points", each biscuit's percent and place, Tom "0.3 sq in on the plate" and DQ; Points filled in (party ABCD, 2026-12-21) |
| `gingerbread-host-tray-2.jpg` | The second tray up: gold "Show the icing" (party ABCD, 2026-12-21) |
| `gingerbread-host-icing.jpg` | "Show the icing" pressed in, the same list, and Greg's +1 for best biscuit tapped on Points (party ABCD, 2026-12-21) |
| `gingerbread-host-locked.jpg` | The same page on the completed party: "· 🔒 locked" after the list's line and on Points; Out of the oven enters nothing while locked (party ABCD, 2026-12-21) |
| `gingerbread-host-again.jpg` | Gingerbread played a second time: the first go's numbers and Tom's DQ went as the clock started, so Priya, with "0.3 sq in on the plate", is the DQ and Alex is 1st (party ABCD, 2026-12-22) |
| `gingerbread-main-again.jpg` | The same second go on the TV: Alex glowing with the gold 5, Priya last, "DQ · icing on the plate", the spill ringed red (party ABCD, 2026-12-22) |

Christmas cracker (2026-12-21, task 7 of the ABCD Christmas party: Mei beat Priya earlier and wears the gold hat; now Alex holds the left end and Greg the right; `node docs/guest-shots/shoot.mjs cracker-…`):

| File | What it shows |
|---|---|
| `cracker-main-hold.jpg` | Main screen: the cracker handed over, "Hands on your ends", ALEX and GREG on paper labels under its ends (party ABCD, 2026-12-21) |
| `cracker-main-wait.jpg` | Main screen: the host has said Pull!, "Wait for it…" in cream while the cracker strains (party ABCD, 2026-12-21) |
| `cracker-main-pull.jpg` | Main screen: the surprise moment, a huge "PULL!" (party ABCD, 2026-12-21) |
| `cracker-main-won.jpg` | Main screen, settled: "Greg got the bigger half!", the halves apart with the body on Greg's, the red paper hat on his end, the joke slip "Who hides in the bakery at Christmas? A mince spy." and "Inside: a fortune-telling fish"; Alex's label faded (party ABCD, 2026-12-21) |
| `cracker-main-early.jpg` | Main screen: the same cracker won because Alex moved first, "Too soon, Alex." under the headline (party ABCD, 2026-12-21) |
| `cracker-main-scores.jpg` | The scoreboard afterwards: Greg's red hat and Mei's gold one on the left corner of their frames, swaying with them (party ABCD, 2026-12-23) |
| `cracker-guest-hold.jpg` | Alex's phone: "You're pulling a cracker with Greg. Hold your end.", his end on the card ("Task 7 of 8 · Christmas cracker", "Your end of the cracker"), "Don't move it till the TV says Pull! Then drag it to the left, fast and far. Too soon and you lose it." (party ABCD, 2026-12-21) |
| `cracker-guest-pull.jpg` | Alex's phone at Pull!: the gold "PULL!" over his end, "← Drag your end this way" (party ABCD, 2026-12-21) |
| `cracker-guest-won.jpg` | Greg's phone once he's won: "You got the bigger half! Your hat's on the scoreboard.", the red hat on his end (party ABCD, 2026-12-21) |
| `cracker-guest-watch.jpg` | Sam's phone while the two pull: "Alex and Greg are pulling a cracker. Watch the big screen." and no card (party ABCD, 2026-12-21) |
| `cracker-host-pick.jpg` | The task's page between crackers: "Who's pulling?", Alex then Greg picked, "Pick two who've pulled least", gold "🎄 Hand Alex and Greg the cracker"; "Crackers so far" (Mei 1 won of 1, Priya 0 won of 1) and the points, "Most crackers wins · counted from the pulls" (party ABCD, 2026-12-21) |
| `cracker-host-hold.jpg` | The cracker handed over: "Alex × Greg", "Hands on their ends. Say Pull! when you're ready: the TV says it a moment later.", gold "Pull!" beside paper "Next two →" (party ABCD, 2026-12-21) |
| `cracker-host-slow.jpg` | Pull! said 8 seconds ago and neither has moved: "Nobody's pulled yet. It waits until one of them does.", "Pull!" greyed beside paper "Next two →" (party ABCD, 2026-12-22) |
| `cracker-host-won.jpg` | Greg's win: "Greg got the bigger half!", each pull ("Alex 71% of the way, 0.64 s after Pull!", "Greg 96% of the way, 0.48 s after Pull!"), "Greg has won 1 cracker, and wears the hat on the scoreboard. Most crackers wins.", gold "Next two →"; Greg on 1, 1st, in the points (party ABCD, 2026-12-21) |
| `cracker-host-locked.jpg` | The locked party: the hand-over tapped, paper instead of gold, "🔒 The party is completed, so Christmas cracker stays as it ended. Unlock Christmas cracker to pull another." (party ABCD, 2026-12-21) |

The twelve days (holiday task 1), from the ABCD party's Christmas night with The twelve days as task 6 of 8, drawn by `docs/guest-shots/twelve-days.ts` (a day each, then the other six as second days; Greg's seven swans are six mugs; Tom never sent his lords). The photos are drawn stand-ins (`docs/guest-shots/twelve-days/draw.py`), not real ones:

| File | What it shows |
|---|---|
| `twelve-days-guest-wait.jpg` | Sam's phone before the host deals: "It's task time. Your day is on its way.", "The twelve days", "The host is dealing the days of Christmas. Yours will show up here." (party ABCD, 2026-12-21) |
| `twelve-days-guest-dealt.jpg` | Dealt day 4: "Your day of Christmas", DAY 4, "Four calling birds" in big typewriter, "One photo, with exactly 4 of something.", the empty "4 things" slot, 📷 Take a photo and Choose a photo (party ABCD, 2026-12-21) |
| `twelve-days-guest-picked.jpg` | A photo picked (four phones): "Not submitted yet. Count them: is it 4?", gold Submit, "Use a different photo" (party ABCD, 2026-12-21) |
| `twelve-days-guest-second.jpg` | The host dealt the other six as second days: "Your days of Christmas", day 4 sent ("✓ Sent. You can swap it until the song starts."), day 11, Eleven pipers piping, under a dashed rule, still to send; "1 of 2 photos to send." (party ABCD, 2026-12-21) |
| `twelve-days-guest-sent.jpg` | Both sent, before the song: "Photos sent. 1 thing left to do.", each day's photo with "Use a different photo" (party ABCD, 2026-12-21) |
| `twelve-days-guest-final.jpg` | Once the song starts: the receipt, "Your days", ✓ Submitted, both photos, "🔒 Your day is in the song. Watch the big screen." (party ABCD, 2026-12-21) |
| `twelve-days-main-collecting.jpg` | The TV while photos come in: the task's words on the paper card, "3 of 6 submitted" (party ABCD, 2026-12-21) |
| `twelve-days-main-tag.jpg` | The song, seventh verse opening: "On the seventh day of Christmas / my true love sent to me", the paper gift tag "7 from Greg", the twelve days down the side, 8 to 12 faded (party ABCD, 2026-12-21) |
| `twelve-days-main-line.jpg` | The seventh verse's first line: Greg's "swans" (six mugs on a bath mat) in the gold frame, "Seven swans a-swimming · Greg", day 7 pressed in gold on the side (party ABCD, 2026-12-21) |
| `twelve-days-main-five.jpg` | The twelfth verse at "five gold rings": Alex's five bangles, every day lit, 5 in gold (party ABCD, 2026-12-21) |
| `twelve-days-main-board.jpg` | After the song: all twelve days in two rows of six, each framed with its number and who brought it; day 10 a paper notice, "Tom didn't bring the lords." (party ABCD, 2026-12-21) |
| `twelve-days-main-count.jpg` | The host put Greg's swans up to count: six mugs, framed, "DAY 7 · Seven swans a-swimming · Greg" (party ABCD, 2026-12-21) |
| `twelve-days-host-deal.jpg` | The host's task page before dealing: gold "Deal the days", the twelve days, "Nobody yet" (party ABCD, 2026-12-21) |
| `twelve-days-host-dealt.jpg` | A day each: who has which, ✓ in or waiting, gold "▶ Sing it", and further down "Deal the other 6 as second days" with "Or leave them blank: the TV says “Nobody brought the turtle doves.”" (party ABCD, 2026-12-21) |
| `twelve-days-host-ready.jpg` | Every day dealt, every photo in but Tom's lords: gold "▶ Sing it" (party ABCD, 2026-12-21) |
| `twelve-days-host-singing.jpg` | During the song: "On the big screen: the song", "♪ The seventh day of Christmas · 1:46 left", "⏭ Skip to the twelfth day", "⏹ Stop the song", each day with who and "count 7" (party ABCD, 2026-12-21) |
| `twelve-days-host-count.jpg` | After the song, Greg's swans up: "On the big screen: day 7, seven swans a-swimming", gold "◫ All twelve on the big screen", day 7 pressed in (party ABCD, 2026-12-21) |
| `twelve-days-host-locked.jpg` | The completed party: tapping "Deal the other 6 as second days" says "🔒 The party is completed, so the days stay as they were dealt. Unlock The twelve days to deal them." (party ABCD, 2026-12-21) |

Ugly jumper (backlog task 6), from the ABCD party's Christmas night with Ugly jumper as task 6 of 8, drawn by `docs/guest-shots/ugly-jumper.ts` (each jumper goes to the next guest on the list: Alex's on Greg, Greg's on Mei, Mei's on Priya, Priya's on Sam, Sam's on Tom, Tom's on Alex):

| File | What it shows |
|---|---|
| `ugly-jumper-guest-before.jpg` | Sam's phone before the clock: "Task 6 of 8 · Knitting", "Ugly jumper", the jumper as a bare net, "Your time starts when the host says." (party ABCD, 2026-12-22) |
| `ugly-jumper-guest-knitting.jpg` | Mid-knit: "It's task time. 1:52 left.", the top half in zigzags and pink sleeves, the rest still net, the five wools with red ringed, ↶ Undo and gold "Send my jumper" (party ABCD, 2026-12-22) |
| `ugly-jumper-guest-sent.jpg` | The receipt: "Jumper sent. 1 thing left to do.", the jumper small, "✓ Submitted", "🔒 Your jumper is on its way to the runway. Watch the big screen." (party ABCD, 2026-12-22) |
| `ugly-jumper-guest-wearing.jpg` | Mei's phone once Greg's jumper is on Mei: "You're wearing Greg's jumper.", "Your jumper for tonight", "How much do you hate it?", 1 ("I'd wear it again") to 5 ("Burn it") with 4 pressed in, gold "Hate it 4 out of 5" (party ABCD, 2026-12-22) |
| `ugly-jumper-guest-hated.jpg` | After sending it: "You hate it 4 out of 5. 1 thing left to do." and the "✓ Hated" stamp (party ABCD, 2026-12-22) |
| `ugly-jumper-main-walk.jpg` | The TV: Greg's jumper at the front of the runway, one sleeve never knitted, "Knitted by Greg", "UGLY JUMPER · 2 of 6" (party ABCD, 2026-12-22) |
| `ugly-jumper-main-worn.jpg` | "▶ Put it on Mei": Mei's headshot in the gold frame, the neck of Greg's jumper at the bottom of it, "Hated 4 out of 5" under the name (party ABCD, 2026-12-22) |
| `ugly-jumper-main-everyone.jpg` | "Show everyone": all six in the jumper they were given, "by Alex · hated 2" and so on, Tom's (on Alex) most hated and ringed in gold, "UGLY JUMPER · most hated wins" (party ABCD, 2026-12-22) |
| `ugly-jumper-main-scores.jpg` | The scoreboard afterwards: every headshot still in its jumper, Mei's with Christmas cracker's gold hat on the left corner too, the seals lower to clear the hems (party ABCD, 2026-12-23) |
| `ugly-jumper-main-before-after.jpg` | Where a worn jumper sits, before (left: over the mouth of a headshot cropped at the neck) and after (right: its neck at the bottom of the portrait), on the runway, everyone and the scoreboard (party ABCD, 2026-12-22) |
| `ugly-jumper-host-clock.jpg` | The host's task page while they knit: the clock at 1:52, "End now: send everyone's", Alex "✓ Submitted" (party ABCD, 2026-12-22) |
| `ugly-jumper-host-done.jpg` | Time's up: "the task, 6 of 6 submitted", gold "▶ Start the runway", "Each jumper goes to the next guest on your list." (party ABCD, 2026-12-22) |
| `ugly-jumper-host-worn.jpg` | Mei just dressed: "On the big screen: Mei in Greg's jumper", gold "▶ Send out Mei's", Greg's "waiting for Mei", the ones to come dimmed, Alex's 2 already on Points (party ABCD, 2026-12-22) |
| `ugly-jumper-host-everyone.jpg` | "Show everyone" pressed in, every hate in, and the same numbers on Points (party ABCD, 2026-12-22) |
| `ugly-jumper-host-locked.jpg` | The same page on the completed party: "· 🔒 locked" after the list's line and on Points (party ABCD, 2026-12-22) |

Pin the nose on Rudolph (backlog task 9), from the ABCD party with it as task 6 of 8, drawn by `docs/guest-shots/rudolph.ts` (Priya closest, Sam and Greg on the wrong reindeer, Tom never tapped):

| File | What it shows |
|---|---|
| `rudolph-guest-before.jpg` | Sam's phone before the clock: "Your time starts when the host says.", "Nine reindeer show for 3 seconds. Rudolph is the one with no nose. Then your screen goes dark: tap once, where his nose goes." (party ABCD, 2026-12-22) |
| `rudolph-guest-before-harder.jpg` | The harder round: the same card with "Harder: when it goes dark, turn your phone upside down, then tap." (party ABCD, 2026-12-22) |
| `rudolph-guest-ready.jpg` | The clock has started: the whole phone says "Eyes on your phone", "Find the reindeer with no nose. When it goes dark, tap where it goes." (party ABCD, 2026-12-22) |
| `rudolph-guest-look.jpg` | The three seconds: nine reindeer, eight with black noses; Rudolph, on the right of the middle row, has none (party ABCD, 2026-12-22) |
| `rudolph-guest-dark.jpg` | The dark: a black screen, one dim line at the top, "Tap where his nose goes. 7" (party ABCD, 2026-12-22) |
| `rudolph-guest-dark-harder.jpg` | The dark in the harder round: the line is at the other end, upside down, "Upside down? Tap where his nose goes. 7" (party ABCD, 2026-12-22) |
| `rudolph-guest-tapped.jpg` | Just tapped: Sam's own nose glowing red where it landed, nothing else (party ABCD, 2026-12-22) |
| `rudolph-guest-sent.jpg` | The receipt: "Nose pinned. 1 thing left to do.", Sam's nose in the dark, ✓ Submitted, "🔒 That's your nose, in the dark. You'll see where it landed on the big screen." (party ABCD, 2026-12-22) |
| `rudolph-main-eyes.jpg` | The TV for the first six seconds: "Eyes on your phones", "Find the reindeer with no nose. In the dark, tap where it goes." (party ABCD, 2026-12-22) |
| `rudolph-main-clock.jpg` | The TV in the dark: the show's clock at 0:07, 2 of 6 submitted (party ABCD, 2026-12-22) |
| `rudolph-main-noses.jpg` | "Pin the noses", all on: the nine reindeer, five guests' red noses on strings to their name tags, "Tom never tapped." (party ABCD, 2026-12-22) |
| `rudolph-main-lit.jpg` | "Light his nose": the real one glowing, "0.3 in off" to "3.9 in off", Priya's tag ringed gold with the 5 (party ABCD, 2026-12-22) |
| `rudolph-host-start.jpg` | The host's task page before the clock: the task's words, the clock at 0:10, "Harder: phones upside down in the dark" off, gold "Your time starts now" (party ABCD, 2026-12-22) |
| `rudolph-host-harder.jpg` | The same with the harder round switched on (party ABCD, 2026-12-22) |
| `rudolph-host-dark.jpg` | In the dark: the clock at 0:07, "Dark. 2 of 6 tapped.", "End now" (party ABCD, 2026-12-22) |
| `rudolph-host-done.jpg` | Time's up: gold "▶ Pin the noses" (party ABCD, 2026-12-22) |
| `rudolph-host-noses.jpg` | The noses on: gold "🔴 Light his nose", "Closest first · 5, 4, 3, 2, 1 on Points", each guest's inches, place and points, Tom "Never tapped" and DQ (party ABCD, 2026-12-22) |
| `rudolph-host-lit.jpg` | His nose lit: the button pressed in, the same list, Points filled in (party ABCD, 2026-12-22) |
| `rudolph-host-locked.jpg` | The same page on the completed party: "· 🔒 locked" after the list's line and on Points (party ABCD, 2026-12-22) |

Advent calendar (backlog task 8), from the ABCD party with it as task 8 of 8, drawn by `docs/guest-shots/advent.ts` (the photos by `docs/guest-shots/advent/draw.py`; Alex and Greg win two doors each, Mei and Priya one, Sam sent nothing for door 5). The two sitting-out screens have a seventh guest, Nina, because it takes seven:

| File | What it shows |
|---|---|
| `advent-guest-before.jpg` | Mei's phone once the task is on: "It's task time. The doors open soon.", "Six doors, one at a time" (party ABCD, 2026-12-22) |
| `advent-guest-open.jpg` | The first door: "Your door is open.", door 5 swung open on "Something in the fridge wearing a scarf.", gold "📷 Take the photo", "Next door in 2:58" (party ABCD, 2026-12-22) |
| `advent-guest-sent.jpg` | "Photo sent.", Mei's photo under the door, a paper "📷 Take another", "You can change it until the next door opens." (party ABCD, 2026-12-22) |
| `advent-guest-out.jpg` | A seventh guest, Nina, sitting a round out: "Have a rest", "Your next door in 2:58" (party ABCD, 2026-12-22) |
| `advent-guest-judging.jpg` | The judging: "Time's up. Watch the big screen.", "You sent 6 of 6 photos", "They're judged without names, so don't give yours away." (party ABCD, 2026-12-22) |
| `advent-main-before.jpg` | The TV before the bells: the tree with its six card doors shut, the star dull, "Six doors. Three minutes each." (party ABCD, 2026-12-22) |
| `advent-main-open.jpg` | The doors open: everyone's face at the door they're at, "Your door is open", "Look at your phone.", "Next door in 2:58", never a prompt (party ABCD, 2026-12-22) |
| `advent-main-out.jpg` | The same with seven playing: "Sitting out: Nina" (party ABCD, 2026-12-22) |
| `advent-main-prompt.jpg` | Door 5 opened for judging: its prompt on paper, big (party ABCD, 2026-12-22) |
| `advent-main-photo.jpg` | Its photos one at a time in the gold frame, by letter: "C · Something in the fridge wearing a scarf." (party ABCD, 2026-12-22) |
| `advent-main-judging.jpg` | All five together, A to E, no names (party ABCD, 2026-12-22) |
| `advent-main-named.jpg` | The host has picked: the names are up, Alex's ringed in gold, and Sam's place says "Nothing." (party ABCD, 2026-12-22) |
| `advent-main-winner.jpg` | Alex's photo in the tree: "Alex wins door 5", "Doors won" so far (party ABCD, 2026-12-22) |
| `advent-main-final.jpg` | Door 6 is in and the star is lit: "Priya wins door 6", "Doors won, final count", Alex and Greg in gold (party ABCD, 2026-12-22) |
| `advent-host-before.jpg` | The host's page before the doors open: gold "Show the task", the task's words, paper "▶ Open the doors", "6 doors, 3 minutes each: 18 minutes." (party ABCD, 2026-12-22) |
| `advent-host-open.jpg` | "Round 1 of 6, 2:58 left", "⏸ Pause", who's at which door, Greg's and Tom's "✓ in", "Stop here and judge" (party ABCD, 2026-12-22) |
| `advent-host-between.jpg` | Between doors: gold "Open door 6", the five already judged with "look again" (party ABCD, 2026-12-22) |
| `advent-host-photo.jpg` | A photo at a time: C, big, gold "Next photo", "← The one before" (party ABCD, 2026-12-22) |
| `advent-host-judge.jpg` | All five by letter, C tapped, gold "✓ C wins door 5", "Then the names go up. One guest sent nothing." (party ABCD, 2026-12-22) |
| `advent-host-named.jpg` | The names are up: gold "Put Alex's in the tree", "Sent nothing: Sam", "Pick again" (party ABCD, 2026-12-22) |
| `advent-host-final.jpg` | "★ Every door is judged. The points are below", a point a door filled in on Points (party ABCD, 2026-12-22) |
| `advent-host-locked.jpg` | The same page on the completed party, "Start again…" tapped: "The party is completed, so the doors stay as they are." (party ABCD, 2026-12-22) |
| `advent-host-plan.jpg` | Plan the party: "🚪 Advent doors · 6 prompts, ready" open, rewording door 4 (party ABCD, 2026-12-22) |

Secret Santa (backlog task 13), from the ABCD party with it as task 8 of 8, drawn by `docs/guest-shots/secret-santa.ts` (the photos are the prizes', Advent calendar's and The twelve days'). Greg has drawn Mei; Priya's sock puppet for Greg is the best present; Alex and Greg guess their Santas right:

| File | What it shows |
|---|---|
| `secret-santa-guest-before.jpg` | Greg's phone once the task is on: "It's task time. The names are drawn soon.", "You're about to be a Secret Santa" (party ABCD, 2026-12-23) |
| `secret-santa-guest-drawn.jpg` | The clock has started: "It's task time. 2:41 left.", "You're Mei's Secret Santa", Mei's framed headshot, "Find the best present in this house for Mei.", gold "📷 Take the photo" (party ABCD, 2026-12-23) |
| `secret-santa-guest-tag.jpg` | The photo is in: "Write Mei's gift tag", the message straight onto the tag, "30 of 80", gold "🎁 Wrap it" (party ABCD, 2026-12-23) |
| `secret-santa-guest-wrapped.jpg` | Wrapped, for good: "Mei's present is under the tree", "Look innocent. Mei gets to guess who it was." (party ABCD, 2026-12-23) |
| `secret-santa-guest-present.jpg` | Mei's phone when theirs is up: "Your present is up. Read the tag out loud.", the box and tag as on the TV, gold "Unwrap it" (party ABCD, 2026-12-23) |
| `secret-santa-guest-guess.jpg` | Unwrapped: "Who was your Secret Santa?", everyone's headshot, Tom's tapped, gold "It was Tom" (party ABCD, 2026-12-23) |
| `secret-santa-guest-guessed.jpg` | "Your guess is locked in. You'll find out at the end." (party ABCD, 2026-12-23) |
| `secret-santa-main-before.jpg` | The TV before the clock: the tree with nothing under it, 3:00 (party ABCD, 2026-12-23) |
| `secret-santa-main-hunt.jpg` | The hunt: four presents under the tree, never whose, 1:12, "4 of 6 wrapped" (party ABCD, 2026-12-23) |
| `secret-santa-main-present.jpg` | A present up, wrapped in green stars: "To Mei. I saw this and thought of you. from your Secret Santa", "SECRET SANTA · 1 of 6" (party ABCD, 2026-12-23) |
| `secret-santa-main-open.jpg` | Unwrapped: the lid thrown off, the photo out of the box in the gold frame, the tag still on (party ABCD, 2026-12-23) |
| `secret-santa-main-judging.jpg` | All the presents together, whole, with who each is for and its message, never who from: "best present wins" (party ABCD, 2026-12-23) |
| `secret-santa-main-guess.jpg` | After the judging, each guess: Mei's present, "Mei guessed Tom" (party ABCD, 2026-12-23) |
| `secret-santa-main-wrong.jpg` | Wrong: Tom's portrait in shadow and hanging crooked, and "It was Greg" beside it (party ABCD, 2026-12-23) |
| `secret-santa-main-right.jpg` | Right: "Greg guessed Priya", Priya's portrait glowing gold (party ABCD, 2026-12-23) |
| `secret-santa-main-results.jpg` | The results: every Santa beside the present they gave, their points, "+1" for Alex's and Greg's right guesses, Priya in the Santa hat, "Best Secret Santa" (party ABCD, 2026-12-23) |
| `secret-santa-main-scores.jpg` | The scoreboard afterwards: Priya in the Santa hat on the right corner and a gold paper crown on the left, Greg in a red crown (party ABCD, 2026-12-23) |
| `secret-santa-host-before.jpg` | The host's page before: gold "Show the task", the words, paper "Your time starts now" (party ABCD, 2026-12-23) |
| `secret-santa-host-hunt.jpg` | The hunt: the clock at 1:12, "4 of 6 wrapped. Still looking: Greg, Tom", "Stop the clock" (party ABCD, 2026-12-23) |
| `secret-santa-host-first.jpg` | Time's up: gold "First present: Mei's", "Get everyone back to the big screen first" (party ABCD, 2026-12-23) |
| `secret-santa-host-unwrap.jpg` | Mei's present is up: "Mei reads the tag out loud and taps to unwrap it.", and quiet "Unwrap it for Mei" (party ABCD, 2026-12-23) |
| `secret-santa-host-judging.jpg` | The judging: "Tap the four best, in order.", 5, 4, 3 and 2 in gold, 1 for the rest, "✓ That's the order" (party ABCD, 2026-12-23) |
| `secret-santa-host-guess.jpg` | "Mei guessed Tom", gold "Was it Tom?", "← Change the order" (party ABCD, 2026-12-23) |
| `secret-santa-host-results.jpg` | It's over: "Everyone knows who it was. The points are below", the points and bonus points filled in (party ABCD, 2026-12-23) |
| `secret-santa-host-locked.jpg` | The same page on the completed party, "Start again…" tapped: "The party is completed, so the presents stay as they are." (party ABCD, 2026-12-23) |
| `deck-tree-guest-given.jpg` | Mei's phone on their turn: "A brass bell", the tree as it leans on the TV, the bell in the corner, "Tap a hook." (party ABCD, 2026-12-23) |
| `deck-tree-guest-hang.jpg` | The bell tried on a hook, glowing: "Tap another hook to move it.", gold "Let go" (party ABCD, 2026-12-23) |
| `deck-tree-guest-pick.jpg` | It held, so Mei picks for Tom: "What does Tom hang next?", three pictures and no words, the candy cane picked, gold "Give it to Tom" (party ABCD, 2026-12-23) |
| `deck-tree-guest-out.jpg` | Tom is out, and picks for Alex: "You're out. Take someone with you.", "If it tips the tree, you get a bonus point." (party ABCD, 2026-12-23) |
| `deck-tree-guest-waiting.jpg` | Sam's phone while Mei is up: no card, "Mei is up. You're after Greg." (party ABCD, 2026-12-23) |
| `deck-tree-main-hang.jpg` | The TV on Mei's turn: the bell glowing on the hook they're trying, and big beside the tree (party ABCD, 2026-12-23) |
| `deck-tree-main-hurry.jpg` | The same with the host's "Hurry up": 7 seconds left (party ABCD, 2026-12-23) |
| `deck-tree-main-swing.jpg` | Let go: the tree swings, and nobody knows yet (party ABCD, 2026-12-23) |
| `deck-tree-main-held.jpg` | "It held." (party ABCD, 2026-12-23) |
| `deck-tree-main-pick.jpg` | Between turns: "Tom's next", "Mei is choosing." (party ABCD, 2026-12-23) |
| `deck-tree-main-going.jpg` | Tom's candy cane takes the tree over (party ABCD, 2026-12-23) |
| `deck-tree-main-fell.jpg` | The fall: "Tom tipped it.", "A candy cane, solid iron", "Mei picked it." and "+1" (party ABCD, 2026-12-23) |
| `deck-tree-main-fell-left.jpg` | The same when it falls to the left: the words are on the right (party ABCD, 2026-12-23) |
| `deck-tree-main-won.jpg` | The end: Alex's portrait, "Alex wins.", "Last one standing." (party ABCD, 2026-12-23) |
| `deck-tree-host-before.jpg` | The host's page before: gold "Show the task", the words, "Start", the playing order and "Shuffle again" (party ABCD, 2026-12-23) |
| `deck-tree-host-hang.jpg` | Mei's turn: who gave it, paper "Hurry up", "Tree 1 of 5", who's up now and next (party ABCD, 2026-12-23) |
| `deck-tree-host-fell.jpg` | After the fall: what it was, who picked it, gold "Stand it up again" (party ABCD, 2026-12-23) |
| `deck-tree-host-won.jpg` | It's over: "Alex wins", the points and bonus points filled in (party ABCD, 2026-12-23) |
| `deck-tree-host-locked.jpg` | The same page on the completed party, "Start again…" tapped: "The party is completed, so Deck the tree stays as it ended." (party ABCD, 2026-12-23) |
