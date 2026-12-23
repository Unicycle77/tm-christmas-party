import type { ReactNode } from "react";
import type { Kind } from "./things";

/** The ten things to hang (props, not UI colours). Each could be made of anything: nothing in the drawing gives it away. */
const loop = <path d="M0 0V14" stroke="#e9c766" strokeWidth="2.5" fill="none" />;
const O = { stroke: "#1a0f08", strokeWidth: 2.5, strokeLinejoin: "round" as const };
const ART: Record<Kind, ReactNode> = {
  bell: <>{loop}
    <circle cx="0" cy="17" r="6" fill="none" stroke="#a8781f" strokeWidth="5" />
    <circle cx="0" cy="88" r="9" fill="#8a5f16" {...O} />
    <path d="M0 22C20 22 25 38 27 56C28 68 33 76 40 82H-40C-33 76 -28 68 -27 56C-25 38 -20 22 0 22Z" fill="#d29a2c" {...O} />
    <path d="M8 24C20 27 24 40 25 56C26 68 31 76 38 80H12C16 62 15 40 8 24Z" fill="#8a5f16" opacity=".55" />
    <path d="M-15 34C-20 44 -20 56 -23 66" stroke="#fff0b8" strokeWidth="5" strokeLinecap="round" fill="none" />
    <path d="M-42 82H42" stroke="#f3d37a" strokeWidth="7" strokeLinecap="round" /></>,
  star: <>{loop}
    <path d="M0 12L12 42L44 45L19 65L28 97L0 79L-28 97L-19 65L-44 45L-12 42Z" fill="#f6efdf" {...O} />
    <path d="M0 12V58M44 45L0 58M28 97L0 58M-28 97L0 58M-44 45L0 58" stroke="#b9ab8c" strokeWidth="2" /></>,
  lantern: <>{loop}
    <ellipse cx="0" cy="62" rx="50" ry="46" fill="#e0584a" {...O} />
    {[14, 32].map((r) => <ellipse key={r} cx="0" cy="62" rx={r} ry="46" fill="none" stroke="#a5302a" strokeWidth="2" />)}
    <path d="M-34 28Q-46 62 -34 96" stroke="#ffd0b8" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".7" />
    <rect x="-17" y="12" width="34" height="9" rx="2" fill="#f3d37a" {...O} /><rect x="-17" y="103" width="34" height="9" rx="2" fill="#f3d37a" {...O} /></>,
  soldier: <>{loop}
    <rect x="-8" y="13" width="16" height="17" rx="5" fill="#26221f" {...O} />
    <rect x="-7" y="29" width="14" height="11" rx="4" fill="#e0b090" {...O} />
    <path d="M-12 41H12L10 64H-10Z" fill="#c8302a" {...O} /><path d="M-11 42L10 63M11 42L-10 63" stroke="#f6efdf" strokeWidth="2.5" />
    <path d="M-9 64H9L8 84H1V68H-1V84H-8Z" fill="#2f4a7a" {...O} /><rect x="-16" y="84" width="32" height="7" rx="2" fill="#6f7278" {...O} /></>,
  satsuma: <>{loop}
    <circle cx="0" cy="46" r="32" fill="#ee8a22" {...O} /><path d="M-19 32Q-25 44 -20 58" stroke="#ffd08a" strokeWidth="5" strokeLinecap="round" fill="none" />
    <path d="M0 16Q15 4 25 15Q12 25 0 16Z" fill="#3f7a3a" {...O} /></>,
  robin: <>{loop}
    <path d="M-30 44Q-52 52 -58 70Q-40 72 -26 62Z" fill="#6b4a2c" {...O} />
    <path d="M0 14C24 14 36 34 36 56C36 80 20 92 2 92C-20 92 -36 78 -34 56C-33 32 -20 14 0 14Z" fill="#7d5834" {...O} />
    <path d="M12 26C28 30 34 44 33 58C31 76 18 84 6 80C-6 74 -6 40 12 26Z" fill="#d8452c" />
    <path d="M-28 50Q-10 46 -6 66Q-18 78 -32 68Z" fill="#5a3d22" {...O} />
    <circle cx="13" cy="33" r="4" fill="#1a0f08" /><path d="M29 30L46 37L30 42Z" fill="#e9a72e" {...O} />
    <path d="M-5 92V102M9 92V102" stroke="#1a0f08" strokeWidth="3" /></>,
  cane: <>{loop}
    <path d="M-20 44V38A20 20 0 0 1 20 38V94" fill="none" stroke="#1a0f08" strokeWidth="21" strokeLinecap="round" />
    <path d="M-20 44V38A20 20 0 0 1 20 38V94" fill="none" stroke="#f6efdf" strokeWidth="16" strokeLinecap="round" />
    <path d="M-20 44V38A20 20 0 0 1 20 38V94" fill="none" stroke="#c8302a" strokeWidth="16" strokeDasharray="10 11" /></>,
  ball: <>{loop}
    <circle cx="0" cy="60" r="36" fill="#2f5f9a" {...O} /><path d="M-35 53Q0 68 35 53V67Q0 82 -35 67Z" fill="#f3d37a" />
    <path d="M-21 42Q-15 33 -6 30" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".8" />
    <rect x="-9" y="14" width="18" height="12" rx="2" fill="#d2a13a" {...O} /></>,
  snowman: <>{loop}
    <circle cx="0" cy="76" r="25" fill="#f4f1ea" {...O} /><circle cx="0" cy="42" r="17" fill="#f4f1ea" {...O} />
    <path d="M-18 53Q0 62 18 53L17 60Q0 69 -17 60Z" fill="#c8302a" {...O} /><path d="M8 60L16 78L8 80L3 63Z" fill="#c8302a" {...O} />
    <path d="M-15 29H15M-10 28V13H10V28" fill="#26221f" stroke="#26221f" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="-6" cy="39" r="2.4" fill="#1a0f08" /><circle cx="6" cy="39" r="2.4" fill="#1a0f08" /><path d="M0 43L15 47L0 49Z" fill="#ee8a22" />
    <circle cx="-3" cy="76" r="2.4" fill="#1a0f08" /><circle cx="-3" cy="87" r="2.4" fill="#1a0f08" /></>,
  stocking: <>{loop}
    <path d="M-20 26H16V62Q17 70 29 74Q43 79 40 90Q37 100 22 99L-8 94Q-20 91 -20 78Z" fill="#c8302a" {...O} />
    <path d="M22 99Q24 84 38 81Q44 88 38 95Q32 101 22 99ZM-20 70Q-6 74 -5 94Q-19 91 -20 78Z" fill="#f3d37a" {...O} />
    <rect x="-25" y="14" width="46" height="18" rx="7" fill="#f6efdf" {...O} /></>,
};

/** One thing to hang, drawn from its loop at (0, 0) down to about y = 100. Decorative: whatever shows it says what it is, or that it won't. */
export const Thing = ({ kind }: { kind: Kind }) => <>{ART[kind]}</>;
/** The same on its own, for a card or the side of the stage. */
export const ThingPicture = ({ kind, className }: { kind: Kind; className?: string }) => (
  <svg className={className} viewBox="-62 -4 124 116" aria-hidden="true">{ART[kind]}</svg>
);
