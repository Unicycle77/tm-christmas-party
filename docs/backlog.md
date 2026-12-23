# Backlog: holiday app tasks

Ideas for the app tasks in TM Christmas Party. We'll build five, so these are more than we need on purpose. Each one is written as a Taskmaster task: a simple job, with a twist in how it's scored or revealed.

Status: the first five are decided (2026-12-20) and are the first five we build, in this order. The rest stay here to revisit; Ugly jumper, Pin the nose on Rudolph and Advent calendar were picked next (2026-12-22). Nothing is designed or built yet: each one still goes through the pair-design-feature skill before the add-app-task checklist.

**Build effort** is on top of the app ported from tm-party-games, so every sibling below is in this repo:

- **S**: a day or so. Mostly a reskin of an existing sibling game.
- **M**: two or three days. New screen pieces on top of something the app already does (the drawing core, photo uploads, the clock, measured scoring).
- **L**: a new capability the app doesn't have yet (phone motion sensors, two phones acting at the same moment, physics).

**Sibling** is the existing game to copy the shape of (see the table in `.claude/skills/add-app-task/SKILL.md`).

## The first five (decided)

| # | Task | What it is on the phone | Effort | Why it's in |
|---|---|---|---|---|
| 1 | [The twelve days](#1-the-twelve-days) | Take a photo | S–M | The most Christmas reveal possible, and it's built on Photos |
| 2 | [Snowflake](#2-snowflake) ✓ built (2026-12-21) | Cut a folded sheet with your finger | M | The unfold on the TV is a big moment, and the Taskmaster judges the coolest |
| 3 | [Christmas cracker](#3-christmas-cracker) | Pull at the same moment as another guest | M–L | A head-to-head that lasts five seconds, and the hat stays on all night |
| 4 | [Ring the bells](#4-ring-the-bells) | A board of handbells | S | Noisemaster with bells: proven, cheap, loud |
| 5 | [Gingerbread](#5-gingerbread) | Ice a biscuit | S–M | Measured scoring on the drawing core, like Median duck |

Together they cover a photo task, two drawing tasks, a sound task and a head-to-head, with scoring by the host, by the app's measuring and by the clock. Three of them can run with everyone at once; Ring the bells and Christmas cracker are one or two guests at a time, which breaks up the night.

If one of those turns out bigger than it looks, swap in [Ugly jumper](#6-ugly-jumper--built-2026-12-22) (M, ✓ built 2026-12-22) or [Carol in thirty](#7-carol-in-thirty) (S).

## The ideas

### 1. The twelve days
**Pitch:** You've been dealt a day. Photograph it, with exactly that many things.

- **On the phone:** each guest is dealt one of the twelve days ("7 swans a-swimming"), like a Secret Tasks envelope, and has a few minutes to stage it with household objects and send one photo. Seven upturned mugs on a bath mat will do.
- **The reveal:** the TV plays the song (a track in the music folder) and shows each day's photo as its verse comes round, so day 1 comes back eleven more times. With fewer than twelve guests, the host deals the rest out as second days or leaves them blank on the TV ("Nobody brought the geese").
- **Scoring:** the host, with a point off for the wrong count. The host's tally of "how many swans was that, Greg?" is half the fun.
- **Why it's Christmas:** it's the carol, and the reveal is timed to it.
- **Effort:** S–M. Photos plus Secret Tasks' dealing. The new work is the cumulative stage, timed to the song's verse marks.

### 2. Snowflake
**Pitch:** Cut a snowflake. The coolest wins, but it has to stay in one piece.

- **On the phone:** a folded paper wedge (one sixth of a sheet). Drag a finger to cut; cut-out bits fall away. Undo works. Against the show's clock.
- **The reveal:** on the TV each wedge unfolds into its full six-fold snowflake, one at a time, then all of them hang together on threads, turning gently.
- **Scoring:** the Taskmaster gives each one 1 to 5, by letter, and the names go up with the scores (2026-12-22; it was least paper wins). The app checks it's still one piece: a snowflake that fell apart is a DQ, shown in its pieces.
- **Why it's Christmas:** paper snowflakes, the most school-holiday craft there is.
- **Effort:** M. The drawing core has strokes and measuring already; the new parts are cutting (a mask, not ink), mirroring the wedge six ways, and the one-piece check.

### 3. Christmas cracker
**Pitch:** Two guests, one cracker. Pull.

- **On the phone:** the host picks two guests. Each phone shows one end of a cracker. When the TV says "Pull!", both drag their end away. The pull that's stronger (fastest, longest swipe in the window) gets the bigger half; pulling before "Pull!" loses it on the spot.
- **The reveal:** the TV snaps the cracker with a bang (a sound in the music folder), and the winner's half spills a paper hat, a terrible joke and a tiny prize. The hat goes on their scoreboard headshot for the rest of the night.
- **Scoring:** win or lose, as a knockout bracket for everyone or a quick tie-breaker between two guests at the end of the party.
- **Why it's Christmas:** crackers and their jokes are the British Christmas table, which suits a British show.
- **Effort:** M–L. The new part is two phones acting at the same moment: comparing two swipes fairly over the network needs each phone to time its own swipe against the server's clock. The hat on the headshot touches the scoreboard.

### 4. Ring the bells
**Pitch:** Sixteen handbells. Ring the first line of Jingle Bells.

- **On the phone:** Noisemaster's 4×4 board, but every button is a handbell of a different note, with decoy notes on the rest. The guest has to find the notes and ring the line in order. A wrong note starts it again.
- **The reveal:** the TV plays every ring, live, so the room hears the hunt. The clock starts at the first ring and stops at the last note.
- **Scoring:** fastest wins (measured, like Noisemaster on the run of show). The host picks the carol: Jingle Bells, Silent Night, Deck the Halls.
- **Why it's Christmas:** handbell choirs and carols.
- **Effort:** S. A Noisemaster variant: bell samples (one note per file, like Noisemaster's words) and a few carols' opening notes. The phrase check stays the same.

### 5. Gingerbread
**Pitch:** Ice a gingerbread person. Most icing wins. Don't touch the plate.

- **On the phone:** a gingerbread biscuit on a plate and one piping bag of white icing (the drawing core with a single fat marker). Against the clock.
- **The reveal:** the biscuits come out of the oven on the TV one tray at a time, then the app shows each one's icing coverage.
- **Scoring:** the app measures how much of the biscuit is iced. Any icing on the plate is a DQ (a blob outside the outline, measured like Median duck's silhouette). Most coverage wins. Best biscuit bonus is the host's.
- **Why it's Christmas:** gingerbread, and the panic of icing that drips.
- **Effort:** S–M. The drawing core plus the duck's measuring, with a fixed outline to measure against.

### 6. Ugly jumper ✓ built (2026-12-22)
**Pitch:** Knit the worst jumper you can. Someone else has to wear it.

- **On the phone:** a jumper outline on a knitting grid; tap or drag to fill stitches from a few wool colours. Against the clock.
- **The reveal:** a runway on the TV, then each jumper is put onto the headshot of the guest to the designer's left, and stays there for the rest of the night.
- **Scoring:** the host, or the wearer picks how much they hate it.
- **Why it's Christmas:** the Christmas jumper.
- **Effort:** M. A grid editor is new, but simpler than freehand; dressing a headshot is shared with Christmas cracker's hat.

### 7. Carol in thirty
**Pitch:** Sing a whole carol in exactly thirty seconds. There's no clock.

- **On the phone:** the guest gets a carol, taps record, sings, taps stop. No timer shows.
- **The reveal:** the TV plays each recording, with the real time only shown after it ends.
- **Scoring:** closest to 30.0 seconds wins (measured, lowest wins on distance from 30). Skipping verses is allowed and encouraged.
- **Why it's Christmas:** carol singing, badly.
- **Effort:** S. Before & After's recording and upload, audio only, with the length measured.

### 8. Advent calendar ✓ built (2026-12-22)
**Pitch:** Six doors, three minutes each. Photograph what's behind yours.

- **On the phone:** the bells ring and a door opens on a prompt ("Something in the fridge wearing a scarf"). Everyone gets the same six, in a different order, so no two guests have the same one at once.
- **The reveal:** the photos are judged live, a door at a time and without names, and the winners fill a tree of doors on the TV.
- **Scoring:** a point per door won.
- **Why it's Christmas:** the advent calendar, in the shape of a tree.
- **Effort:** M. Timed rounds and photos. It was pitched as an all-night task with twenty-four doors; see [the decisions](redesign-decisions.md#advent-calendar).

### 9. Pin the nose on Rudolph ✓ built (2026-12-22)
**Pitch:** Your screen goes dark. Tap where Rudolph's nose goes.

- **On the phone:** nine reindeer show for three seconds, Rudolph the only one with no nose, then the screen goes black and the guest taps once where it goes. Turn the phone around for a harder round.
- **The reveal:** the TV shows every guest's nose on the same poster, then lights Rudolph's own.
- **Scoring:** closest to the real nose wins (measured in inches on the phone). Or, for the Taskmaster twist, only the second closest scores, like the snake.
- **Why it's Christmas:** Rudolph, and party games of the pin-the-tail kind.
- **Effort:** S. One tap per guest and a distance.

### 10. Silent night
**Pitch:** The carol plays. Stay perfectly still until it ends.

- **On the phone:** nothing; that's the point. The phone just says "Shh."
- **The reveal:** the light's camera watches everyone during a verse of Silent Night. Whoever moves first is out, and a bulb on the TV goes dark for them.
- **Scoring:** last still wins.
- **Why it's Christmas:** the carol, and a nativity tableau.
- **Effort:** M–L. It uses the light's camera and body points (see `docs/light-signals.md`), but needs a new "who moved" score per person and a way to tie a body on camera to a guest, which the light doesn't do today.

### 11. Sleigh bells
**Pitch:** Shake your phone in time with the song.

- **On the phone:** the phone becomes a set of sleigh bells; shaking it rings them on the TV in time with a song.
- **Scoring:** the app scores how close each shake is to the beat.
- **Why it's Christmas:** sleigh bells.
- **Effort:** L. Motion sensors are new (iPhones ask permission for them), and beat timing over the network needs the same clock work as Christmas cracker.

### 12. Deck the tree ✓ built (2026-12-23)
**Pitch:** Hang something on the tree. Don't be the one who tips it over.

- **On the phone:** a turn-based game. The player before you picks what you hang from three pictures; only you are told what it's made of. Tap a hook, watch the room react, let go.
- **The reveal:** the TV tree leans with everything that's hung. Whoever tips it is out, and the TV says what it was and who picked it.
- **Scoring:** last one standing (5), then 4, 3, 2 and 1 by how long you lasted. Tip somebody with your pick for a bonus point, once a game. Once you're out, you pick for those still in.
- **Why it's Christmas:** decorating the tree.
- **Effort:** L. The lean is worked out from weight and distance, the same on every screen, and the turns pass across phones by themselves; see [the decisions](redesign-decisions.md#deck-the-tree).

### 13. Secret Santa ✓ built (2026-12-23)
**Pitch:** Find the best present in this house for the person on your phone. They guess it was you.

- **On the phone:** as the clock starts, everyone draws a name. Photograph a present for them and write its gift tag, in three minutes.
- **The reveal:** the presents are unwrapped one at a time on the TV. The recipient reads the tag out loud, unwraps it from their own phone and guesses who their Santa was. The guesses are shown at the end, right or wrong.
- **Scoring:** the host puts the presents in order (5, 4, 3, 2, then 1), with a bonus point for guessing right. The best Secret Santa wears the hat on the scoreboard all night.
- **Why it's Christmas:** a secret Santa gift exchange, with whatever is lying around.
- **Effort:** M. Photos with a tag, a wrapped-present stage and a secret draw. It was pitched as Re-gift, the worst present in the house; see [the decisions](redesign-decisions.md#secret-santa).

## Small extras (not tasks)

- **Christmas units for 📏 useless conversions:** candy canes, Christmas puddings, Santa's sleigh, reindeer (nose to tail), the Rockefeller Center tree. A line each in the units file. Effort: S.
- **Fairy lights for the light:** in "All at once" mode, draw the six bulbs as a string of fairy lights rather than a row of bulbs. Effort: S.
