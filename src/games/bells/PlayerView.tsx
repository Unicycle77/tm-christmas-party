import { useState } from "react";
import { GuestCard, Status, afterwards, useGuest } from "../../guest";
import { useServerNow } from "../../serverTime";
import type { Session } from "../../types";
import { carolOf, sungOf } from "./carols";
import { elapsedOf, formatTime, press, roundOf } from "./data";
import { Handbells } from "./Handbells";

/**
 * A guest's phone. The one playing gets the bell table: 16 handbells, each ringing its note on the big screen,
 * and the carol's words above, turning gold as they go. Everyone else watches: no card, just a status line saying
 * who's up. Nothing buzzes or rings when a guest is picked: the host calls their name.
 */
export function PlayerView({ code, uid, session }: { code: string; uid: string; session: Session }) {
  const round = roundOf(session);
  const [error, setError] = useState<string>();
  const running = !!round?.firstAt && !round.doneAt;
  const now = useServerNow(running && round?.player === uid);
  const { task, left } = useGuest();
  const carol = carolOf(round?.carol);
  const locked = typeof session.scoreboard?.locked === "number";

  if (!round || !carol) return <Status>Waiting for the host to pick a bell ringer.</Status>;
  if (round.player !== uid) return <Status>{session.players?.[round.player]?.name ?? "Someone"} is at the bells. Listen to the big screen.</Status>;

  const done = !!round.doneAt;
  const progress = round.progress ?? 0;
  const time = formatTime(elapsedOf(round, now));
  const tap = (i: number) => {
    setError(undefined);
    void press(code, i).catch(() => setError(locked ? "The party is over, so the bells are quiet now." : "That ring didn't go through. Try again."));
  };

  return (
    <>
      <Status>{done ? afterwards(`Done in ${time}.`, left) : "You're up! Ring the carol on the big screen."}</Status>
      <GuestCard label={task?.label ?? "Ring the bells"} title={carol.name}>
        <ol className="bells-words">
          {sungOf(carol).map(({ text, at }, k) => <li key={k} className={at < progress ? "sung" : undefined}>{text}</li>)}
        </ol>
        {/* the table first, so it never moves under their thumb when the words below change */}
        <Handbells onPress={tap} disabled={done} />
        {done ? <span className="stamp">✓ Done in {time}</span>
          : running ? <p className="slot-hint">⏱ <strong className="bells-time">{time}</strong>. Keep ringing!</p>
          : <p className="slot-hint">Each bell rings a note up there. Ring a wrong one and you start the line again. The clock starts on your first ring.</p>}
        {error && <p className="error">{error}</p>}
      </GuestCard>
    </>
  );
}
