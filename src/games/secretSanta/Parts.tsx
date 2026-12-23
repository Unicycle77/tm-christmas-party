import type { ReactNode } from "react";
import blank from "../../assets/scoreboard/blank.jpg";
import frame from "../../assets/frame.png";
import { cropFill } from "../../scoreboard/crop";
import type { ScoreboardContestant, Session } from "../../types";
import santaHat from "./santa-hat.svg";
import { contestantOf } from "./data";
import "../uglyJumper/uglyJumper.css";
import "./secretSanta.css";

/** The best Secret Santa's hat, for the right corner of a portrait. The paper crown from a cracker has the left one. */
export const SantaHat = ({ className }: { className: string }) => <img className={className} src={santaHat} alt="" />;

/** A guest's headshot in the scoreboard's gold frame. `wrong`: in shadow and hung crooked. `right`: glowing. */
export function Portrait({ session, uid, state, children }: { session: Session; uid: string | undefined; state?: "wrong" | "right"; children?: ReactNode }) {
  return <FramedHeadshot contestant={contestantOf(session, uid)} state={state}>{children}</FramedHeadshot>;
}

/** The same, for a contestant (they may have gone home). */
export function FramedHeadshot({ contestant: c, state, children }: { contestant: ScoreboardContestant | undefined; state?: "wrong" | "right"; children?: ReactNode }) {
  return (
    <div className={["uj-dressed", "ss-hung", state].filter(Boolean).join(" ")}>
      <div className="uj-face" style={cropFill(c?.photo ?? blank, c?.photo ? c.crop : undefined)} />
      <img src={frame} alt="" />
      {children}
    </div>
  );
}

/** Just the headshot, cropped as the scoreboard crops it. */
export function Headshot({ session, uid, className }: { session: Session; uid: string | undefined; className: string }) {
  const c = contestantOf(session, uid);
  return <div className={className} style={cropFill(c?.photo ?? blank, c?.photo ? c.crop : undefined)} />;
}

/** The paper gift tag, its hole on the left. `hand`: the size for a phone. `write`: the box to write the message in, in place of it. */
export function GiftTag({ to, message, hand = false, write }: { to: string; message?: string; hand?: boolean; write?: ReactNode }) {
  return (
    <div className={["ss-tag", hand && "ss-hand", write && "ss-write"].filter(Boolean).join(" ")}>
      <span className="ss-to">To {to}</span>
      {write ?? (message && <span className={message.length > 45 ? "ss-msg long" : "ss-msg"}>{message}</span>)}
      <span className="ss-from">from your Secret Santa</span>
    </div>
  );
}
