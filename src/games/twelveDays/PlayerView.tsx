import { useEffect, useRef, useState } from "react";
import { GuestCard, Status, afterwards, useGuest } from "../../guest";
import { useKeepAwake } from "../../keepAwake";
import { submitMedia } from "../../media";
import type { Session } from "../../types";
import { dayOf, dayKey, giftLine } from "./days";
import { daysOf, photoOf, sung } from "./data";

/**
 * The guest's day of Christmas, dealt like an envelope: the card names it big ("Seven swans a-swimming") and asks for one
 * photo with exactly that many things in it, with Photos' two equal paper buttons (take one, or choose one) and gold Submit
 * once a photo is picked. A guest dealt a second day gets both on the one card, one under the other. A photo can be swapped
 * until the song starts on the TV; then the card is the receipt.
 */
export function PlayerView({ code, uid, session }: { code: string; uid: string; session: Session }) {
  const { task, left } = useGuest();
  const label = task?.label ?? "The twelve days";
  const days = daysOf(session, uid);
  const final = sung(session) || typeof session.scoreboard?.locked === "number";
  const [picked, setPicked] = useState<Picked>();
  const [progress, setProgress] = useState<number>();
  const [failed, setFailed] = useState(false);
  const camera = useRef<HTMLInputElement>(null);
  const library = useRef<HTMLInputElement>(null);
  const forDay = useRef<number>(0);
  const upload = useRef<AbortController>();
  const pickedRef = useRef<Picked>();
  pickedRef.current = picked;
  const uploading = progress !== undefined;
  const missing = days.filter((d) => !photoOf(session, uid, d));

  // A phone that locks mid-upload can stall it.
  useKeepAwake(uploading);
  useEffect(() => () => { if (pickedRef.current) URL.revokeObjectURL(pickedRef.current.url); upload.current?.abort(); }, []);
  // The song started (or the host took the day back) before we sent it: drop the unsent photo.
  useEffect(() => { if (picked && !uploading && (final || !days.includes(picked.day))) discard(); }, [final, days.join()]);

  function discard() {
    if (pickedRef.current) URL.revokeObjectURL(pickedRef.current.url);
    setPicked(undefined);
    setFailed(false);
  }

  function open(day: number, input: React.RefObject<HTMLInputElement>) {
    forDay.current = day;
    input.current?.click();
  }

  function choose(file: File | undefined) {
    if (!file) return;
    discard();
    setPicked({ day: forDay.current, file, url: URL.createObjectURL(file) });
  }

  async function submit() {
    if (!picked) return;
    const ctl = new AbortController();
    upload.current = ctl;
    setFailed(false);
    setProgress(0);
    try {
      await submitMedia(code, "twelveDays", uid, dayKey(picked.day), picked.file, setProgress, { signal: ctl.signal });
      discard();
    } catch {
      // Cancelling is a choice, not a failure: back to the check state without the warning.
      if (!ctl.signal.aborted) setFailed(true);
    } finally {
      upload.current = undefined;
      setProgress(undefined);
    }
  }

  const inputs = (
    <>
      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={library} type="file" accept="image/*" hidden onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
    </>
  );

  if (!days.length) {
    return (
      <>
        <Status>{final ? "The days have all been sung." : "It's task time. Your day is on its way."}</Status>
        <GuestCard label={label} title="The twelve days">
          <p className="slot-hint">{final ? "You weren't dealt a day this time. Watch the big screen." : "The host is dealing the days of Christmas. Yours will show up here."}</p>
        </GuestCard>
      </>
    );
  }

  // The song has started (or the party is over): a still receipt, no gold button.
  if (final && !uploading) {
    const all = !missing.length;
    return (
      <>
        <Status>{afterwards(all ? (days.length > 1 ? "Photos sent." : "Photo sent.") : "The song has started.", left)}</Status>
        <GuestCard label={label} title={days.length > 1 ? "Your days" : "Your day"}>
          {all && <span className="stamp">✓ Submitted</span>}
          {days.map((d) => (
            <div key={d} className="td-mine">
              <p className="td-mine-day">Day {d} · {giftLine(d)}</p>
              {photoOf(session, uid, d) ? <img src={photoOf(session, uid, d)} alt={`Your ${dayOf(d).things}`} /> : <p className="slot-hint">No photo. On the TV: “Nobody brought {dayOf(d).things}.”</p>}
            </div>
          ))}
          <p className="slot-hint">🔒 {typeof session.scoreboard?.locked === "number" ? "The party is completed, so nothing more goes in." : "Your day is in the song. Watch the big screen."}</p>
        </GuestCard>
      </>
    );
  }

  const status = missing.length
    ? `It's task time. ${missing.length === days.length && days.length === 1 ? "Send your photo." : `${missing.length} of ${days.length} photos to send.`}`
    : afterwards(days.length > 1 ? "Photos sent." : "Photo sent.", left);

  return (
    <>
      <Status>{status}</Status>
      <GuestCard label={label} title={days.length > 1 ? "Your days of Christmas" : "Your day of Christmas"}>
        {days.map((d) => {
          const sent = photoOf(session, uid, d);
          const mine = picked?.day === d ? picked : undefined;
          return (
            <div key={d} className="td-mine">
              <p className="td-mine-day">Day {d}</p>
              <p className="td-mine-gift">{giftLine(d)}</p>
              <p className="slot-hint">One photo, with exactly {d} of something. Anything will do.</p>
              {mine ? <img src={mine.url} alt="Your photo" /> : sent ? <img src={sent} alt={`Your ${dayOf(d).things}`} /> : <div className="ph">{d === 1 ? "1 thing" : `${d} things`}</div>}
              {mine ? (
                uploading ? (
                  <>
                    <div className="sending">
                      <progress value={progress} max={1} />
                      <span>Submitting… {Math.round((progress ?? 0) * 100)}%</span>
                    </div>
                    <p className="slot-hint">Keep this screen open until it's done.</p>
                    <button className="link" onClick={() => upload.current?.abort()}>Cancel</button>
                  </>
                ) : (
                  <>
                    {failed
                      ? <p className="error">Your photo didn't finish sending. Nothing was submitted. Check your Wi-Fi and try again.</p>
                      : <p className="slot-hint">Not submitted yet. Count them: is it {d}?</p>}
                    <button className="big" onClick={() => void submit()}>{failed ? "Try again" : "Submit"}</button>
                    <button className="link" onClick={discard}>{sent ? "Keep the one I sent" : "Use a different photo"}</button>
                  </>
                )
              ) : sent ? (
                <>
                  <p className="slot-hint">✓ Sent. You can swap it until the song starts.</p>
                  <button className="link" disabled={uploading} onClick={() => open(d, library)}>Use a different photo</button>
                </>
              ) : (
                <div className="row">
                  <button disabled={uploading} onClick={() => open(d, camera)}>📷 Take a photo</button>
                  <button disabled={uploading} onClick={() => open(d, library)}>Choose a photo</button>
                </div>
              )}
            </div>
          );
        })}
        {inputs}
      </GuestCard>
    </>
  );
}

interface Picked { day: number; file: File; url: string }
