// Renders the guest screens to docs/screens. Needs Playwright with Chromium and the shots server running:
//   npx vite --config docs/guest-shots/vite.config.ts   (then, in another shell)   node docs/guest-shots/shoot.mjs [name ...]
import { chromium } from "playwright";

const base = "http://localhost:5174/docs/guest-shots/index.html";
// file name → [shot, extra query, what to do before the shot]
const SHOTS = {
  "guest-checkin-list": ["checkin-list"],
  "guest-checkin-confirm": ["checkin-confirm", "", async (p) => { await p.getByRole("button", { name: /Sam/ }).click(); }],
  "guest-checkin-headshot": ["checkin-headshot"],
  // Sam's own drawn face, picked and not sent yet
  "guest-checkin-headshot-picked": ["checkin-headshot", "", async (p) => {
    const chooser = p.waitForEvent("filechooser");
    await p.getByRole("button", { name: /Choose/ }).click();
    await (await chooser).setFiles(new URL("./faces/sam.png", import.meta.url).pathname);
  }],
  "guest-checkin-house-rules": ["checkin-house-rules"],
  "guest-checkin-rules": ["checkin-rules"],
  "guest-checkin-arrival": ["checkin-arrival"],
  "guest-checkin-envelopes": ["checkin-pile", "", async (p) => { await p.getByRole("button", { name: /Got it/ }).click(); }],
  "guest-home-todo": ["home-todo-envelope"],
  "guest-home-prize-ask": ["home-prize-ask"],
  "guest-prize-photos": ["prize-check", "", async (p) => {
    const pngs = [new URL("./prizes/sock-puppet.jpg", import.meta.url).pathname];
    const chooser = p.waitForEvent("filechooser");
    await p.getByRole("button", { name: /Yes, add photos/ }).click();
    await (await chooser).setFiles(pngs);
  }],
  "guest-home-waiting": ["home-waiting"],
  "guest-home-arrival": ["home-arrival"],
  "guest-task-photos": ["task-photos"],
  "guest-task-photos-sent": ["task-photos-sent"],
  // the big screen, 1600x900: same party as the check-in shots
  "main-welcome": ["tv-welcome"],
  // the curtain between tasks, its neon tree and snowman either side: bare with the duck in the middle, with the portrait and the duck beside it, and with the host's "Show QR" open
  "main-curtain": ["tv-curtain"],
  "main-curtain-portrait": ["tv-curtain-portrait"],
  "main-curtain-join-qr": ["tv-curtain-qr"],
  "rules-main": ["tv-rules"],
  "main-secret-tasks": ["tv-secret"],
  "prize-main-photo": ["tv-prize"],
  "prize-host-up": ["host-prize"],
  "prize-host-before": ["host-prize-before"],
  "guest-secret-open": ["home-waiting", "", async (p) => { await p.getByRole("button", { name: /Secret envelope/ }).click(); await p.getByRole("button", { name: /Open your secret task/ }).click(); await p.waitForTimeout(1500); }],
  "secret-tasks-host-who-has-what": ["host-secret", "", async (p) => { await p.getByRole("button", { name: /Sam/ }).first().click(); }],
  // the task pages (docs/showcase): Photos, Headshot and the light
  "photos-main-photo": ["tv-photos"],
  "photos-main-everyone": ["tv-photos-grid", "", async (p) => { await p.waitForTimeout(11000); await readyPics(p); }],
  "photos-host-up": ["host-photos"],
  "headshot-main-photo": ["tv-headshot"],
  "headshot-main-everyone": ["tv-headshot-grid", "", async (p) => { await p.waitForTimeout(11000); await readyPics(p); }],
  "headshot-host-up": ["host-headshot"],
  "light-main-lit": ["tv-light", "", async (p) => { await p.waitForTimeout(3000); }],
  "light-host-got-it": ["host-light"],
  "light-main-all": ["tv-light-all", "", async (p) => { await p.waitForTimeout(3000); }],
  "light-host-wrong": ["host-light-wrong", "", async (p) => { await p.getByRole("button", { name: "Mei guessed wrong" }).click(); await p.waitForTimeout(500); }],
  "light-host-wrong-fix": ["host-light-wrong", "", async (p) => { await p.getByRole("button", { name: /^Alex/ }).click(); }],
  "light-host-score": ["host-score-light"],
  "light-host-change": ["host-light-change", "", async (p) => { await p.getByRole("button", { name: "Change" }).first().click(); }],
  // the light run by the big screen, set up from the phone: not started, the camera check, the lamp check, ready, and the 💡 pulsing for a flash
  "light-host-start": ["host-light-start"],
  "light-host-camera": ["host-light-camera"],
  "light-host-lamp": ["host-light-lamp", "", async (p) => { await p.getByRole("button", { name: "Next: the Hue lamp" }).click(); }],
  "light-host-ready": ["host-light-ready"],
  "light-host-flash": ["host-light-flash", "", async (p) => { await p.waitForSelector(".head-icon.flash"); }, ".host-head"],
  // the lamp dropped mid-game: the alert dot and the line saying what to do; then its link, on the lamp step with no test while the light is on
  // a /light page left holding the light: the phone offers to move it to the big screen
  "light-host-left-over": ["host-light-left-over"],
  "light-host-trouble": ["host-light-trouble"],
  "light-host-trouble-fix": ["host-light-trouble-fix", "", async (p) => { await p.getByRole("button", { name: "Next: the Hue lamp" }).click(); }],
  // Ring the bells: Sam's phone mid-go, Greg's phone watching, the big screen mid-go and done, and the host's setup, go, finish and locked page
  "bells-guest-up": ["bells-up"],
  "bells-guest-watch": ["bells-watch", "&who=greg"],
  "bells-main": ["tv-bells"],
  "bells-main-done": ["tv-bells-done"],
  "bells-host-setup": ["host-bells-setup", "", async (p) => { await p.getByRole("button", { name: /^Sam/ }).first().click(); }],
  "bells-host-go": ["host-bells"],
  "bells-host-done": ["host-bells-done"],
  "bells-host-locked": ["host-bells-locked", "", async (p) => { await p.getByRole("button", { name: /Start Ring the bells/ }).click(); }],
  "run-of-show-host": ["host-run"],
  "run-of-show-host-arrivals": ["host-arrivals"],
  // the Up next card for a task that opens with a sting from the Transitions folder
  "up-next-transition": ["host-run-transition", "", undefined, ".up-next"],
  // the big screen just after that Start: the task's sting picture, whole, while the sting plays
  "main-sting": ["tv-sting"],
  // the same card when the sting's file has gone from Transition music: struck through, "not in the folder", Start still gold
  "up-next-transition-missing": ["host-run-transition-missing", "", undefined, ".up-next"],
  // the host's phone two seconds after that Start: the big-screen line names the picture, the ⏹ strip ends the transition
  "host-sting": ["host-sting"],
  "host-sting-held": ["host-sting-held"],
  // the task's page after its transition has played: the strip to play it again, above the song's
  "host-replay": ["host-replay"],
  // the gate after a refresh: the music folder's line, then a line for each transition folder
  "main-gate-transitions": ["tv-gate"],
  // the same with the light started from the host phone: "✓ The light: running here, out of sight · …"
  "main-gate-light": ["tv-gate-light"],
  // Dice tower's ✎ page with its Transition open: music and a picture picked, the video empty
  "task-edit-transition": ["host-edit-transition", "", async (p) => { await p.locator(".summary-line", { hasText: "Transition" }).getByRole("button", { name: "Change" }).click(); }],
  // the same part while "Try it" is playing what's picked: pressed in, "⏹ Stop"
  "task-edit-transition-try": ["host-edit-transition-try", "", async (p) => { await p.locator(".summary-line", { hasText: "Transition" }).getByRole("button", { name: "Change" }).click(); }],
  "points-host-given": ["host-points"],
  "main-secret-sealed": ["tv-secret-sealed"],
  "haul-main-winner": ["tv-haul"],
  "haul-host-up": ["host-haul"],
  // a task with two parts (Individual, then Team)
  // Plan the party's Print group: everything on, all tasks ticked
  "plan-host-rules": ["host-plan-pile", "", async (p) => { await p.locator("section.rules-setup").getByRole("button", { name: "Change" }).click(); }, "section.rules-setup"],
  "host-setup-file": ["host-plan-pile", "", undefined, "section.setup-file"],
  "plan-host-print": ["host-plan-pile", "", undefined, "section.print"],
  // the same with Change open under Task pages and two tasks unticked
  "plan-host-print-pick": ["host-plan-pile", "", async (p) => { const s = p.locator("section.print"); await s.getByRole("button", { name: "Change" }).click(); await s.locator(".choices.two button").nth(1).click(); await s.locator(".choices.two button").nth(3).click(); }, "section.print"],
  "task-page-host-live": ["host-onepart"],
  "task-page-host-live-up": ["host-onepart-up"],
  "task-parts-host": ["host-parts"],
  "task-parts-host-up": ["host-parts-up"],
  "task-parts-main": ["tv-parts"],
  "task-parts-host-phones": ["host-parts-phones"],
  "guest-task-parts-phone": ["task-parts-phone"],
  "task-parts-edit": ["host-parts-edit", "", async (p) => { await p.getByRole("button", { name: "Change" }).first().click(); }],
  // "task", never "game": the screens that name app tasks, the unlisted task and the party code
  "task-page-host-app-game": ["host-app-game"],
  "host-choose-game": ["host-adhoc"],
  "run-of-show-host-play-a-game": ["host-adhoc"],
  "run-of-show-host-add-game": ["host-plan-add", "", async (p) => { await p.getByRole("button", { name: "+ App task" }).click(); }],
  "scoreboard-host-tasks-contestants": ["host-plan-ipad"],
  "task-edit-scoring": ["host-plan-edit"],
  "task-edit-arrival": ["host-edit-arrival", "", async (p) => { await p.locator(".summary-line", { hasText: "Task text" }).getByRole("button", { name: "Change" }).click(); }],
  // ✉ Secret envelopes opened with Change before the night: two more tasks typed in, the pile of ten below
  "secret-tasks-host-pile-open": ["host-plan-pile", "", async (p) => {
    await p.locator("section.envelopes").getByRole("button", { name: "Change" }).click();
    await p.getByLabel("New tasks, one per line").fill("Swap seats with someone without asking.\nLaugh at a joke before it ends.");
  }, "section.envelopes"],
  // The download-all zip: the TV's ☰ Menu, its corner progress, and the host remote's at the top of Party settings (no videos)
  "zip-main-menu": ["tv-zip", "", async (p) => { await p.getByRole("button", { name: /Menu/ }).click(); await p.waitForTimeout(500); }],
  "zip-main-zipping": ["tv-zip", "", async (p) => {
    await p.route(/\.(jpe?g|png|mp4)(\?|$)/, () => {}); // the files never arrive, so it stays part way
    await p.getByRole("button", { name: /Menu/ }).click();
    await p.getByRole("button", { name: /Download photos/ }).click();
    await p.waitForTimeout(1500);
    await p.mouse.move(800, 600);
  }],
  "zip-host-party-settings": ["host-zip", "", async (p) => {
    const back = p.getByRole("button", { name: /Run of show/ }).first();
    if (await back.isVisible()) await back.click();
    await p.getByRole("button", { name: "Party settings" }).click();
    await p.locator(".party-settings").scrollIntoViewIfNeeded();
  }, ".party-settings"],
  "host-reset-scores": ["host-reset", "", async (p) => {
    await p.getByRole("button", { name: "Party settings" }).click();
    await p.getByRole("button", { name: /Reset scores/ }).click();
    await p.getByRole("switch", { name: /Also remove guests/ }).check();
    await p.evaluate(() => window.scrollTo(0, 0)); // the sticky header would otherwise land mid-page
  }],
  // The ⏱ clock: set from Dice tower's 3 minutes, with a song that ends on 0:00, counting, and the task page with its strip
  "clock-host-set": ["host-cd-set"],
  "clock-host-song": ["host-cd-song"],
  "clock-host-running": ["host-cd-running"],
  "clock-host-task": ["host-cd-task"],
  // started from the task page: one player at a time (host, then the big screen), no time in the words, and ⏱ at 0:00
  "clock-host-turns": ["host-cd-turns"],
  "clock-main-turn": ["tv-cd-turn"],
  "clock-host-untimed": ["host-cd-untimed"],
  "clock-host-done": ["host-cd-done"],
  // The clock left up over Dice tower's words: Scores · Clock · Curtain under the line, Clock pressed in
  "stage-chips-host-clock": ["host-cd-stuck"],
  // The big screen's backup bar, the mouse just moved: the clock up (Clock pressed in)
  "stage-bar-main-clock": ["tv-cd", "&bar=1", async (p) => { await p.mouse.move(800, 300); await p.mouse.move(820, 320); }],
  // Curtain tapped while Dice tower's transition video held its last frame: it's ended, the curtain is up
  "stage-chips-host-transition-curtain": ["host-sting-held", "", async (p) => { await p.getByRole("group", { name: "Put on the big screen" }).getByRole("button", { name: "Curtain" }).click(); }],
  // the stopwatch: Five socks, Alex timed, Greg going
  "clock-host-stopwatch": ["host-sw-running"],
  // a time limit set on a part in ✎: Dice tower's Task text opened (4 min set on part 1, part 2's 2 minutes read from its words), its closed line, and ⏱ offering it
  "time-limit-host-edit": ["host-cd-limit-edit", "", async (p) => { await p.getByRole("button", { name: "Change" }).first().click(); await p.evaluate(() => window.scrollTo(0, 0)); }],
  "time-limit-host-summary": ["host-cd-limit-summary"],
  "time-limit-host-clock": ["host-cd-limit-set"],
  "clock-main-countdown": ["tv-cd"],
  "clock-main-stopwatch": ["tv-sw"],
  "guest-join-code": ["join-code"],
  // Secret Tasks as the last task: the reveal's title card up, Part 2 behind a plain "Show the task", no point buttons
  "secret-reveal-host-title": ["host-secret-title"],
  "secret-reveal-main-part2": ["tv-secret-part2"],
  // its ✎ page: Part 1 (the rules) and Part 2 (the reveal), the built-in words for a new party
  "secret-tasks-edit-parts": ["host-secret-edit", "", async (p) => { await p.getByRole("button", { name: "Change" }).first().click(); await p.evaluate(() => window.scrollTo(0, 0)); }],
  // the contestants on Plan the party, tall thumbnails, Greg's tapped: Crop or Replace photo
  "headshot-crop-choice": ["host-plan-crop", "", async (p) => { await p.getByRole("button", { name: "Change Greg's headshot" }).click(); }, "section:has(.sb-contestant-list)"],
  // the contestants on Plan the party mid-arrival, with the pixelate switch under the heading
  "pixelate-host-plan": ["host-plan-pixel", "", undefined, "section:has(.sb-contestant-list)"],
  // back on the list after Save: Greg's tall thumbnail shows his crop
  "headshot-crop-saved": ["host-plan-cropped", "", undefined, "section:has(.sb-contestant-list)"],
  // Greg's crop page: his wide group shot whole, the window dragged left onto him, the frame beside it
  "headshot-crop-page": ["host-crop", "", async (p) => {
    const c = await p.locator(".crop-corner.se").boundingBox();
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down();
    await p.mouse.move(c.x + c.width / 2 - 80, c.y + c.height / 2 - 80, { steps: 5 }); await p.mouse.up();
    const w = await p.locator(".crop-window").boundingBox();
    await p.mouse.move(w.x + w.width / 2, w.y + w.height / 2); await p.mouse.down();
    await p.mouse.move(w.x + w.width / 2 - 60, w.y + w.height / 2 + 20, { steps: 5 }); await p.mouse.up();
  }],
  // the scoreboard after the update, Greg in his cropped group shot, everyone else as before
  "headshot-crop-scoreboard": ["tv-scores-cropped"],
  // Run of show before the first task: "Here so far", tall thumbnails, Greg's cropped, Sam not here yet
  "headshot-crop-arrivals": ["host-arrivals", "", undefined, "section.arrivals"],
  "scores-main-before": ["tv-scores-before"],
  // mid-arrival, before any points: Mei and Sam haven't checked in, so they're 3 by 4 mosaics; Tom has no headshot yet
  "pixelate-main-arriving": ["tv-pixel-arriving"],
  "scores-main-after": ["tv-scores"],
  // 📏 started from a thing: "a thing ▾" open with "eif" typed; the Eiffel Tower picked and put in Jimothys; the big screen
  "converter-host-find-thing": ["host-convert", "", async (p) => { await openThings(p); await p.getByLabel("Find a thing").fill("eif"); }],
  "converter-host-thing": ["host-convert", "", async (p) => {
    await openThings(p); await p.getByLabel("Find a thing").fill("eif"); await p.getByRole("button", { name: /Eiffel Tower/ }).click();
    await p.getByRole("button", { name: /Or pick one/ }).click(); await p.getByRole("button", { name: /^Jimothy/ }).click(); await p.evaluate(() => window.scrollTo(0, 0));
  }],
  "converter-main-jimothy": ["tv-convert"],
  // "Or pick one ▾" before the first result: the same find box, "jim" typed
  "converter-host-pick-one": ["host-convert", "", async (p) => {
    await openThings(p); await p.getByLabel("Find a thing").fill("eif"); await p.getByRole("button", { name: /Eiffel Tower/ }).click();
    await p.getByRole("button", { name: /Or pick one/ }).click(); await p.getByLabel("Find a thing").fill("jim"); await p.evaluate(() => window.scrollTo(0, 0));
  }],
  // Christmas cracker (task 7): Alex holds the left end and Greg the right. On the TV: handed over, Pull! said and waiting,
  // PULL!, Greg's bigger half spilling the red hat, the joke and the prize, and Alex pulling too soon.
  "cracker-main-hold": ["tv-cracker-hold"],
  "cracker-main-wait": ["tv-cracker-wait"],
  "cracker-main-pull": ["tv-cracker-pull"],
  "cracker-main-won": ["tv-cracker-won", "", async (p) => { await p.waitForTimeout(300); }],
  "cracker-main-early": ["tv-cracker-early"],
  // the scoreboard afterwards: Greg's red hat and Mei's gold one on their frames
  "cracker-main-scores": ["tv-cracker-scores", "", async (p) => { await p.waitForTimeout(2500); }],
  // Alex's phone: holding the end; at Pull!; Greg's phone once he's won it; Sam's while the two pull
  "cracker-guest-hold": ["cracker-hold", "&who=alex"],
  "cracker-guest-pull": ["cracker-pull", "&who=alex"],
  "cracker-guest-won": ["cracker-won", "&who=greg"],
  "cracker-guest-watch": ["cracker-hold", "&who=sam"],
  // the host's page: picking Alex then Greg; the cracker handed over; Pull! said and neither has yet; Greg's win with both pulls and the points under it;
  // and the locked party's page, the hand-over tapped
  "cracker-host-pick": ["host-cracker-pick", "", async (p) => { await p.getByRole("button", { name: "Alex", exact: true }).click(); await p.getByRole("button", { name: "Greg", exact: true }).click(); await p.evaluate(() => window.scrollTo(0, 0)); }],
  "cracker-host-hold": ["host-cracker-hold"],
  "cracker-host-slow": ["host-cracker-slow"],
  "cracker-host-won": ["host-cracker-won"],
  "cracker-host-locked": ["host-cracker-locked", "", async (p) => {
    await p.getByRole("button", { name: "Alex", exact: true }).click(); await p.getByRole("button", { name: "Greg", exact: true }).click();
    await p.getByRole("button", { name: /Hand Alex and Greg/ }).click(); await p.evaluate(() => window.scrollTo(0, 0));
  }],
  // …and "⇄ Flip it": Jimothy is about 1/2,165 the height of the Eiffel Tower
  "converter-host-flipped": ["host-convert", "", async (p) => {
    await openThings(p); await p.getByLabel("Find a thing").fill("eif"); await p.getByRole("button", { name: /Eiffel Tower/ }).click();
    await p.getByRole("button", { name: /Or pick one/ }).click(); await p.getByRole("button", { name: /^Jimothy/ }).click(); await p.getByRole("button", { name: "⇄ Flip it" }).click(); await p.evaluate(() => window.scrollTo(0, 0));
  }],
  // 📏 without a party (/convert): opening on a US phone; a sandwich, 1 ft 2 in long, put in Jimothys; the way in from the host remote's start page
  "converter-alone-open": ["alone-convert"],
  "converter-alone-result": ["alone-convert", "", async (p) => {
    await p.getByRole("button", { name: "Length" }).click(); await p.getByLabel("ft", { exact: true }).fill("1"); await p.getByLabel("in", { exact: true }).fill("2");
    await p.getByRole("button", { name: /Or pick one/ }).click(); await p.getByLabel("Find a thing").fill("jim"); await p.getByRole("button", { name: /^Jimothy/ }).click();
  }],
  "host-start-convert": ["start-host"],
  // Taking over the remote with no big screen: on Plan the party, the pin set and "📤 Send yourself the host link" under it;
  // the phone that was bumped, back on its start page, with "Another phone took over …" and gold "Take it back"
  "host-pin-send-link": ["host-plan-pin", "", async (p) => { await p.locator(".party-summary").getByRole("button", { name: "Change" }).click(); }, ".party-summary"],
  "host-taken-over": ["start-host-taken"],
  // Asking for the remote on a party with no pin: the iPhone told the iPad has it; asked, showing 472; the iPad's card on Run of show
  "host-handover-ask": ["start-host-ask", "&who=iphone", async (p) => { await p.getByRole("button", { name: /Christmas party/ }).click(); }],
  "host-handover-waiting": ["start-host-asked", "&who=iphone", async (p) => { await p.getByRole("button", { name: /Christmas party/ }).click(); }],
  "host-handover-card": ["host-run-handover", "", undefined, ".move-request"],
  // A completed party (the same night, Priya's haul still up): at 11pm the offer to lock it, under the haul's buttons; the
  // morning after, Run of show with the Completed stamp; Dice tower's points locked, Sam's 4 tapped by mistake; Plan the party;
  // Sam's phone, its prize row, and adding a photo to his presented prize; and someone new trying to join.
  "lock-host-offer": ["host-lock-offer"],
  "lock-host-run-of-show": ["host-locked"],
  "lock-host-points-tapped": ["host-locked-points", "", async (p) => { await p.getByRole("button", { name: "4 for Sam" }).click(); }, "section.sb-points"],
  "lock-host-points-unlocked": ["host-locked-points", "", async (p) => {
    p.once("dialog", (d) => d.accept());
    await p.getByRole("button", { name: "4 for Sam" }).click();
    await p.getByRole("button", { name: "Unlock Dice tower" }).click();
  }, "section.sb-points"],
  "lock-host-plan": ["host-locked-plan", "", undefined, "section.sb-contestants"],
  "lock-guest-home": ["home-locked"],
  "lock-guest-prize-add": ["prize-add-locked", "", async (p) => {
    await p.getByRole("button", { name: /Prize photos/ }).click();
    const chooser = p.waitForEvent("filechooser");
    await p.getByRole("button", { name: /Add more photos/ }).click();
    await (await chooser).setFiles([new URL("./prizes/sock-puppet.jpg", import.meta.url).pathname]);
  }],
  "lock-guest-join": ["join-locked"],
  // Snowflake (task 6): Sam's phone mid-cut, a bit falling away, then sent; the host's page while the clock runs, after Greg's
  // falls apart, while judging, with everyone judged, with the names up, and the morning after with the party locked; the TV
  // unfolding Priya's, Greg's fallen apart, all hanging by letter, and the scores up.
  "snowflake-guest-cutting": ["sf-cutting", "&motion=1", async (p) => { await cutOnPad(p, [[230, 330], [330, 230], [400, 330], [230, 330]]); await p.waitForTimeout(250); }],
  "snowflake-guest-sent": ["sf-sent"],
  "snowflake-host-clock": ["host-sf-clock"],
  "snowflake-host-unfold": ["host-sf-unfold"],
  "snowflake-host-judge": ["host-sf-judge"],
  "snowflake-host-judged": ["host-sf-judged"],
  "snowflake-host-scores": ["host-sf-scores"],
  "snowflake-host-locked": ["host-sf-locked"],
  "snowflake-main-unfold": ["tv-sf-unfold"],
  "snowflake-main-apart": ["tv-sf-apart"],
  "snowflake-main-hanging": ["tv-sf-hang"],
  "snowflake-main-scores": ["tv-sf-scores"],
  // Gingerbread, from the ABCD party (docs/guest-shots/gingerbread.ts). Sam's phone: before the clock, halfway through icing
  // (Send my biscuit), asking to send, and sent. The TV: the clock, the first and second trays out of the oven, every biscuit
  // measured (Tom's icing on the plate ringed, Priya's 5, Greg's bonus). The host's task page: before, while they ice, time's
  // up, each tap of the gold button in turn (then Greg's bonus on Points), and the same page on the completed party.
  "gingerbread-guest-before": ["gb-before"],
  "gingerbread-guest-icing": ["gb-icing"],
  "gingerbread-guest-confirm": ["gb-icing", "", async (p) => { await p.getByRole("button", { name: "Send my biscuit" }).click(); }],
  "gingerbread-guest-sent": ["gb-sent"],
  "gingerbread-main-clock": ["tv-gb-clock"],
  "gingerbread-main-tray": ["tv-gb-tray"],
  "gingerbread-main-tray-2": ["tv-gb-tray2"],
  "gingerbread-main-icing": ["tv-gb-icing"],
  "gingerbread-host-start": ["host-gb-start"],
  "gingerbread-host-running": ["host-gb-running"],
  "gingerbread-host-done": ["host-gb-done"],
  "gingerbread-host-tray": ["host-gb-done", "", async (p) => { await p.getByRole("button", { name: "▶ Out of the oven" }).click(); }],
  "gingerbread-host-tray-2": ["host-gb-done", "", async (p) => { await p.getByRole("button", { name: "▶ Out of the oven" }).click(); await p.getByRole("button", { name: /Next tray/ }).click(); }],
  "gingerbread-host-icing": ["host-gb-done", "", async (p) => {
    await p.getByRole("button", { name: "▶ Out of the oven" }).click(); await p.getByRole("button", { name: /Next tray/ }).click(); await p.getByRole("button", { name: "Show the icing" }).click();
    // Greg's bonus point for the best biscuit, on Points.
    await p.getByRole("button", { name: /^Bonus points for Greg/ }).click(); await p.evaluate(() => window.scrollTo(0, 0));
  }],
  "gingerbread-host-locked": ["host-gb-locked"],
  // Gingerbread played a second time over the first go's points: now it's Priya with icing on the plate, and DQ'd.
  "gingerbread-host-again": ["host-gb-again", "", async (p) => {
    p.on("dialog", (d) => d.accept());
    for (const name of ["Your time starts now", /^End now/, "▶ Out of the oven", /Next tray/, "Show the icing"]) await p.getByRole("button", { name }).click();
    await p.evaluate(() => window.scrollTo(0, 0));
  }],
  "gingerbread-main-again": ["tv-gb-again"],
  // The twelve days, from the ABCD party (docs/guest-shots/twelve-days.ts). Sam's phone: waiting for a day, dealt one, a photo
  // picked, a second day dealt, both sent, the song on. The TV: the task card, the song's gift tag, a line (Greg's six
  // swans), five gold rings in the last verse, the board, and Greg's swans up to count. The host: deal, second days, ready,
  // singing, counting, and the locked party.
  "twelve-days-guest-wait": ["td-wait"],
  "twelve-days-guest-dealt": ["td-one"],
  "twelve-days-guest-picked": ["td-one", "", async (p) => {
    const chooser = p.waitForEvent("filechooser");
    await p.getByRole("button", { name: "Choose a photo" }).click();
    await (await chooser).setFiles(new URL("./twelve-days/day4.jpg", import.meta.url).pathname);
  }],
  "twelve-days-guest-second": ["td-two"],
  "twelve-days-guest-sent": ["td-sent"],
  "twelve-days-guest-final": ["td-final"],
  "twelve-days-main-collecting": ["tv-td-collect"],
  "twelve-days-main-tag": ["tv-td-tag"],
  "twelve-days-main-line": ["tv-td-line"],
  "twelve-days-main-five": ["tv-td-five"],
  "twelve-days-main-board": ["tv-td-board", "", async (p) => { await p.waitForTimeout(800); }],
  "twelve-days-main-count": ["tv-td-day7", "", async (p) => { await p.waitForTimeout(800); }],
  "twelve-days-host-deal": ["host-td-deal"],
  "twelve-days-host-dealt": ["host-td-dealt"],
  "twelve-days-host-ready": ["host-td-ready"],
  "twelve-days-host-singing": ["host-td-singing"],
  "twelve-days-host-count": ["host-td-count"],
  "twelve-days-host-locked": ["host-td-locked", "", async (p) => { await p.getByRole("button", { name: /as second days/ }).click(); }],
  // Ugly jumper, from the ABCD party (docs/guest-shots/ugly-jumper.ts). Sam's phone: before the clock, mid-knit, sent, then Mei's
  // phone in Greg's jumper (4 picked) and once she's said so; the TV: Greg's on the runway, on Mei, everyone, and the scores after;
  // the host: the clock, time's up, Mei just dressed, everyone, and the morning after with the party locked.
  "ugly-jumper-guest-before": ["uj-before"],
  "ugly-jumper-guest-knitting": ["uj-knitting"],
  "ugly-jumper-guest-sent": ["uj-sent"],
  "ugly-jumper-guest-wearing": ["uj-wearing", "&who=mei", async (p) => { await p.getByRole("button", { name: "4", exact: true }).click(); }],
  "ugly-jumper-guest-hated": ["uj-hated", "&who=mei"],
  "ugly-jumper-main-walk": ["tv-uj-walk"],
  "ugly-jumper-main-worn": ["tv-uj-worn"],
  "ugly-jumper-main-everyone": ["tv-uj-everyone"],
  "ugly-jumper-main-scores": ["tv-uj-scores", "", async (p) => { await p.waitForTimeout(2500); }],
  "ugly-jumper-host-clock": ["host-uj-clock"],
  "ugly-jumper-host-done": ["host-uj-done"],
  "ugly-jumper-host-worn": ["host-uj-worn"],
  "ugly-jumper-host-everyone": ["host-uj-everyone"],
  "ugly-jumper-host-locked": ["host-uj-locked"],
  // Pin the nose on Rudolph, from the ABCD party (docs/guest-shots/rudolph.ts). Sam's phone: before the clock (and the harder
  // round), get ready, the nine reindeer, the dark (and upside down), his nose just tapped, sent. The TV: eyes on your
  // phones, the clock in the dark, every nose on, his own lit. The host: start, the harder round, the dark, time's up, the noses on, his
  // nose lit, and the locked party.
  "rudolph-guest-before": ["rn-before"],
  "rudolph-guest-before-harder": ["rn-before-turned"],
  "rudolph-guest-ready": ["rn-ready"],
  "rudolph-guest-look": ["rn-look"],
  "rudolph-guest-dark": ["rn-dark"],
  "rudolph-guest-dark-harder": ["rn-dark-turned"],
  "rudolph-guest-tapped": ["rn-dark", "", async (p) => {
    const box = await p.locator(".rn-spot").boundingBox();
    await p.mouse.click(box.x + box.width * 0.503, box.y + box.height * 0.62);
  }],
  "rudolph-guest-sent": ["rn-sent"],
  "rudolph-main-eyes": ["tv-rn-eyes"],
  "rudolph-main-clock": ["tv-rn-clock"],
  "rudolph-main-noses": ["tv-rn-noses"],
  "rudolph-main-lit": ["tv-rn-lit"],
  "rudolph-host-start": ["host-rn-start"],
  "rudolph-host-harder": ["host-rn-turned"],
  "rudolph-host-dark": ["host-rn-dark"],
  "rudolph-host-done": ["host-rn-done"],
  "rudolph-host-noses": ["host-rn-noses"],
  "rudolph-host-lit": ["host-rn-lit"],
  "rudolph-host-locked": ["host-rn-locked"],
  // The advent calendar, from the ABCD party (docs/guest-shots/advent.ts): Mei's phone, the TV and the host, from the first door to the star.
  "advent-guest-before": ["av-before", "&who=mei"],
  "advent-guest-open": ["av-open", "&who=mei"],
  "advent-guest-sent": ["av-sent", "&who=mei"],
  "advent-guest-out": ["av-out", "&who=nina"],
  "advent-guest-judging": ["av-judging", "&who=mei"],
  "advent-main-before": ["tv-av-before"],
  "advent-main-open": ["tv-av-open"],
  "advent-main-out": ["tv-av-out"],
  "advent-main-prompt": ["tv-av-prompt"],
  "advent-main-photo": ["tv-av-photo", "", (p) => p.waitForTimeout(1500)],
  "advent-main-judging": ["tv-av-judging"],
  "advent-main-named": ["tv-av-named"],
  "advent-main-winner": ["tv-av-winner"],
  "advent-main-final": ["tv-av-final"],
  "advent-host-before": ["host-av-before"],
  "advent-host-open": ["host-av-open"],
  "advent-host-between": ["host-av-winner"],
  "advent-host-photo": ["host-av-photo"],
  "advent-host-judge": ["host-av-judging", "", (p) => p.getByRole("button", { name: "Photo C" }).click()],
  "advent-host-named": ["host-av-named"],
  "advent-host-final": ["host-av-final"],
  "advent-host-locked": ["host-av-locked", "", async (p) => { await p.getByRole("button", { name: "Start again…" }).click(); }],
  "advent-host-plan": ["host-av-plan", "", async (p) => { await p.locator(".envelopes", { hasText: "Advent doors" }).getByRole("button", { name: "Change" }).click(); await p.getByRole("button", { name: /A hat that is not a hat/ }).click(); }, ".envelopes:has-text('Advent doors')"],
  // Secret Santa, from the ABCD party (docs/guest-shots/secret-santa.ts): Greg finds Mei a present, Mei unwraps it and guesses, and the TV and the host all the way to the hat.
  "secret-santa-guest-before": ["ss-before", "&who=greg"],
  "secret-santa-guest-drawn": ["ss-drawn", "&who=greg"],
  "secret-santa-guest-tag": ["ss-tag", "&who=greg"],
  "secret-santa-guest-wrapped": ["ss-wrapped", "&who=greg"],
  "secret-santa-guest-present": ["ss-up", "&who=mei"],
  "secret-santa-guest-guess": ["ss-open", "&who=mei", (p) => p.getByRole("button", { name: "Tom" }).click()],
  "secret-santa-guest-guessed": ["ss-guessed", "&who=mei"],
  "secret-santa-main-before": ["tv-ss-before"],
  "secret-santa-main-hunt": ["tv-ss-clock"],
  "secret-santa-main-present": ["tv-ss-up"],
  "secret-santa-main-open": ["tv-ss-open"],
  "secret-santa-main-judging": ["tv-ss-judging"],
  "secret-santa-main-guess": ["tv-ss-guess"],
  "secret-santa-main-wrong": ["tv-ss-wrong"],
  "secret-santa-main-right": ["tv-ss-right"],
  "secret-santa-main-results": ["tv-ss-results"],
  "secret-santa-main-scores": ["tv-ss-scores", "", async (p) => { await p.waitForTimeout(1500); }],
  "secret-santa-host-before": ["host-ss-before"],
  "secret-santa-host-hunt": ["host-ss-clock"],
  "secret-santa-host-first": ["host-ss-back"],
  "secret-santa-host-unwrap": ["host-ss-up"],
  "secret-santa-host-judging": ["host-ss-judging", "", async (p) => { for (const n of ["Greg", "Alex", "Tom", "Priya"]) await p.getByRole("button", { name: `To ${n}` }).click(); }],
  "secret-santa-host-guess": ["host-ss-guess"],
  "secret-santa-host-results": ["host-ss-results"],
  "secret-santa-host-locked": ["host-ss-locked", "", async (p) => { await p.getByRole("button", { name: "Start again…" }).click(); }],
  // Deck the tree, from the ABCD party (docs/guest-shots/deck-tree.ts): Mei hangs a bell and picks Tom a candy cane, Tom tips the tree, and Alex wins.
  "deck-tree-guest-given": ["dt-given", "&who=mei"],
  "deck-tree-guest-hang": ["dt-hang", "&who=mei"],
  "deck-tree-guest-pick": ["dt-pick", "&who=mei", (p) => p.getByRole("button", { name: "The cane" }).click()],
  "deck-tree-guest-out": ["dt-out", "&who=tom", (p) => p.getByRole("button", { name: "The soldier" }).click()],
  "deck-tree-guest-waiting": ["dt-hang", "&who=sam"],
  "deck-tree-main-hang": ["tv-dt-hang"],
  "deck-tree-main-hurry": ["tv-dt-hurry"],
  // mid-swing, and mid-fall: with motion, on the stopped clock
  "deck-tree-main-swing": ["tv-dt-swing", "&motion=1"],
  "deck-tree-main-held": ["tv-dt-held", "&motion=1"],
  "deck-tree-main-pick": ["tv-dt-pick"],
  "deck-tree-main-going": ["tv-dt-going", "&motion=1"],
  "deck-tree-main-fell": ["tv-dt-fell", "&motion=1"],
  "deck-tree-main-fell-left": ["tv-dt-left", "&motion=1"],
  "deck-tree-main-won": ["tv-dt-won"],
  "deck-tree-host-before": ["host-dt-before"],
  "deck-tree-host-hang": ["host-dt-hang"],
  "deck-tree-host-fell": ["host-dt-fell"],
  "deck-tree-host-won": ["host-dt-won"],
  "deck-tree-host-locked": ["host-dt-locked", "", async (p) => { await p.getByRole("button", { name: "Start again…" }).click(); }],
};
// Drags a finger across the guest's folded wedge, through points in wedge units (0 to 1000 each way).
async function cutOnPad(p, pts) {
  const box = await p.locator(".sf-pad").boundingBox();
  const to = ([x, y]) => [box.x + (x / 1000) * box.width, box.y + (y / 1000) * box.height];
  await p.mouse.move(...to(pts[0])); await p.mouse.down();
  for (const pt of pts.slice(1)) await p.mouse.move(...to(pt), { steps: 12 });
  await p.mouse.up();
}
async function openThings(p) { await p.getByRole("button", { name: /Useless conversions/ }).click(); await p.getByRole("button", { name: /a thing/ }).click(); }
// The grid of everyone's photos waits on each photo's load event, which the in-memory data URLs don't always fire here:
// once its 10 s fallback has shown the grid, mark the frames ready, as they are once a real photo loads.
async function readyPics(p) { await p.evaluate(() => document.querySelectorAll(".review .pic").forEach((e) => e.classList.add("ready"))); await p.waitForTimeout(800); }
const only = process.argv.slice(2);
const browser = await chromium.launch();
for (const [name, [shot, extra = "", before, part]] of Object.entries(SHOTS)) {
  if (only.length && !only.includes(name)) continue;
  const tv = shot.startsWith("tv-");
  const ipad = shot.endsWith("-ipad");
  const page = await browser.newPage({ viewport: tv ? { width: 1600, height: 900 } : ipad ? { width: 1100, height: 1024 } : { width: 390, height: 844 }, deviceScaleFactor: tv ? 1 : 2, reducedMotion: extra.includes("motion=1") ? "no-preference" : "reduce" });
  await page.goto(`${base}?shot=${shot}${extra}`);
  await page.waitForSelector("main, .scoreboard-stage, .task-text-stage");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  if (before) { await before(page); await page.waitForTimeout(300); }
  const out = new URL(`../screens/${name}.jpg`, import.meta.url).pathname;
  if (part) await page.locator(part).first().screenshot({ path: out, type: "jpeg", quality: 88 });
  else await page.screenshot({ path: out, type: "jpeg", quality: 88, fullPage: shot.startsWith("host-") });
  console.log(`wrote ${out}`);
  await page.close();
}
await browser.close();
