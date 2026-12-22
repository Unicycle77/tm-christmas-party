import { useState } from "react";
import type { Session } from "../../types";
import { adventPlanned, allJudged, behind, dataOf, useOwnDoors, writeDoor } from "./data";
import { DOORS, DOOR_NUMBERS, MAX_PROMPT, builtIn } from "./doors";

/** "🚪 Advent doors · 6 prompts" on Plan the party, once the calendar is on the list, with Change: every door's prompt, tapped to reword it in place. They stay put while the doors are in play. */
export function DoorsSetup({ code, session }: { code: string; session: Session }) {
  const [open, setOpen] = useState(false);
  const own = useOwnDoors(code);
  if (!adventPlanned(session)) return null;
  const playing = dataOf(session).startedAt !== undefined && !allJudged(session);
  const yours = Object.keys(own ?? {}).length;
  return (
    <section className="envelopes">
      <div className="summary-line">
        <span>🚪 Advent doors<span className="muted small"> · {!own ? "…" : yours ? `${yours} of ${DOORS} are yours` : `${DOORS} prompts, ready`}</span></span>
        <button className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Change"}</button>
      </div>
      {open && own && (
        <div className="pile-setup sb-add">
          <p className="muted small">{playing ? "The doors are in play, so these stay as they are until every one is judged." : "Something to photograph in three minutes. Tap one to reword it. Guests can't read a door until it opens for them."}</p>
          <ul className="task-list doors-list">
            {DOOR_NUMBERS.map((n) => (
              <DoorRow key={n} code={code} n={n} text={behind(own, n)} fixed={playing} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function DoorRow({ code, n, text, fixed }: { code: string; n: number; text: string; fixed: boolean }) {
  const [draft, setDraft] = useState<string>();
  const [failed, setFailed] = useState(false);
  const save = async (t: string) => {
    setFailed(false);
    try { await writeDoor(code, n, t); setDraft(undefined); }
    catch { setFailed(true); }
  };
  if (draft === undefined) {
    return (
      <li>
        <b>{n}</b>
        <button className="task-text" disabled={fixed} onClick={() => setDraft(text)}>{text}</button>
      </li>
    );
  }
  return (
    <li>
      <b>{n}</b>
      <span className="task-edit">
        <textarea rows={2} value={draft} maxLength={MAX_PROMPT} autoFocus aria-label={`Behind door ${n}`} onChange={(e) => setDraft(e.target.value)} />
        {failed && <span className="error">Couldn't save it. Try again.</span>}
        <span className="row">
          <button disabled={!draft.trim()} onClick={() => void save(draft)}>Save</button>
          <button className="link" onClick={() => setDraft(undefined)}>Cancel</button>
        </span>
        {text !== builtIn(n) && <button className="link" onClick={() => void save(builtIn(n))}>Back to “{builtIn(n)}”</button>}
      </span>
    </li>
  );
}
