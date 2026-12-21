import { useState } from "react";
import type { BellsRound } from "../../types";
import { labelOf } from "./carols";
import { BELLS } from "./data";

/** One handbell: a brass bell under a dark handle, mouth down. Drawn, so it's the same on every screen. */
const Bell = () => (
  <svg className="handbell-art" viewBox="0 0 60 80" aria-hidden="true">
    {/* the handle: a leather loop on a short shaft */}
    <path d="M24 4 h12 a4 4 0 0 1 4 4 v12 a4 4 0 0 1 -4 4 h-12 a4 4 0 0 1 -4 -4 v-12 a4 4 0 0 1 4 -4z M26 9 v10 h8 v-10z" className="handbell-handle" fillRule="evenodd" />
    <rect x="27" y="23" width="6" height="8" className="handbell-handle" />
    {/* the bell, and its lip */}
    <path d="M30 29 C17 29 15 42 14 54 C13 63 8 67 5 70 L55 70 C52 67 47 63 46 54 C45 42 43 29 30 29 Z" className="handbell-brass" />
    <path d="M5 70 L55 70 L56 74 Q30 78 4 74 Z" className="handbell-lip" />
    <path d="M22 36 C19 44 19 54 18 62" className="handbell-shine" />
  </svg>
);

/**
 * The bell table: "RING THE BELLS" on a paper label above 4 rows of 4 brass handbells on a wooden tray. A rung
 * bell swings and glows gold. On the player's phone (`onPress`) they're real buttons and swing when tapped.
 * Anywhere else it's a picture that can't be pressed, where the latest ring (`last`) swings. The host's copy has
 * each bell's note on a tag under it (`notes`); the stage's has none, since the player can see it.
 */
export function Handbells({ onPress, disabled, last, notes }: {
  onPress?: (i: number) => void; disabled?: boolean; last?: BellsRound["last"]; notes?: string[];
}) {
  // The phone's own latest tap, counted so ringing the same bell again swings it again.
  const [tapped, setTapped] = useState<{ i: number; n: number }>();
  return (
    <div className="handbells">
      <p className="handbells-label">RING THE BELLS</p>
      <div className="handbells-grid">
        {Array.from({ length: BELLS }, (_, i) => {
          const note = notes?.[i];
          const swing = onPress ? tapped?.i === i && `t${tapped.n}` : last?.i === i && last.key;
          // keyed by the ring, so ringing the same bell again swings it again
          const inner = (
            <span key={swing || "still"} className={swing ? "handbell-swing ringing" : "handbell-swing"}><Bell /></span>
          );
          const tag = note && <span className="handbell-note">{labelOf(note)}</span>;
          if (onPress) {
            return (
              <button key={i} className="handbell" disabled={disabled} aria-label={`Bell ${i + 1}${note ? `, ${labelOf(note)}` : ""}`}
                onClick={() => { setTapped((t) => ({ i, n: (t?.n ?? 0) + 1 })); onPress(i); }}>
                {inner}{tag}
              </button>
            );
          }
          return <span key={i} className="handbell">{inner}{tag}</span>;
        })}
      </div>
    </div>
  );
}
