import { Linear, Radial } from "../../scoreboard/gradients";

/** A polished brass handbell hanging mouth down from (0, 0), seen a little from below, `r` degrees round. */
const Bell = ({ r, x }: { r: number; x: number }) => (
  <g transform={`translate(${x} 52) rotate(${r})`}>
    <rect x="-6" y="-14" width="12" height="24" rx="4" fill="url(#fb-wood)" />
    <ellipse cx="0" cy="11" rx="12" ry="5" fill="url(#fb-brass)" />
    <path d="M-11 11C-28 15 -31 34 -33 56C-35 76 -43 86 -52 94Q0 112 52 94C43 86 35 76 33 56C31 34 28 15 11 11Q0 15 -11 11Z" fill="url(#fb-brass)" />
    <path d="M-11 11C-28 15 -31 34 -33 56C-35 76 -43 86 -52 94Q0 112 52 94C43 86 35 76 33 56C31 34 28 15 11 11Q0 15 -11 11Z" fill="url(#fb-fall)" />
    {/* turned rings */}
    <path d="M-32 50Q0 61 32 50" fill="none" stroke="#6d4a0e" strokeOpacity=".55" strokeWidth="1.6" /><path d="M-32 52.5Q0 63.5 32 52.5" fill="none" stroke="#fff3c0" strokeOpacity=".6" strokeWidth="1.2" />
    <path d="M-38 78Q0 92 38 78" fill="none" stroke="#6d4a0e" strokeOpacity=".5" strokeWidth="1.6" /><path d="M-38.500 80.500Q0 94.500 38.500 80.500" fill="none" stroke="#fff3c0" strokeOpacity=".55" strokeWidth="1.2" />
    {/* the mouth: the lip, the dark inside, the clapper */}
    <ellipse cx="0" cy="95" rx="53" ry="11.500" fill="url(#fb-lip)" /><ellipse cx="0" cy="96" rx="46" ry="8" fill="url(#fb-in)" />
    <circle cx="4" cy="100" r="8.500" fill="url(#fb-clap)" />
    {/* highlights */}
    <path d="M-15 19C-23 27 -24 44 -25 56C-27 72 -32 81 -38 88C-27 82 -21 70 -19 56C-17 42 -16 30 -11 20Z" fill="#fffbe2" opacity=".75" filter="url(#fb-soft)" />
    <path d="M24 30C28 46 28 66 38 82" fill="none" stroke="#ffe7a0" strokeWidth="2.500" opacity=".55" filter="url(#fb-soft)" />
  </g>
);
/** One satin loop of the bow, its fold in shadow; mirrored for the other side. */
const Loop = () => <>
  <path d="M100 42C84 18 52 8 38 18C28 27 30 52 42 60C58 66 84 56 100 46Z" fill="url(#fb-satin)" />
  <path d="M100 43C84 32 62 28 50 33C44 38 46 47 52 50C66 52 84 50 100 45Z" fill="url(#fb-fold)" />
  <path d="M45 20C60 16 78 24 92 37" fill="none" stroke="#ff9d8d" strokeWidth="2.600" strokeLinecap="round" opacity=".7" filter="url(#fb-soft)" />
  <path d="M40 54C52 62 76 56 92 48" fill="none" stroke="#4f0806" strokeWidth="3" opacity=".4" filter="url(#fb-soft)" />
</>;
const Tail = () => <>
  <path d="M97 46C88 62 72 78 62 104L76 100L84 112C90 88 100 70 104 50Z" fill="url(#fb-satin)" />
  <path d="M98 52C90 68 80 84 75 99" fill="none" stroke="#ff8f80" strokeWidth="2" opacity=".55" filter="url(#fb-soft)" />
</>;
/** Ring the bells' flair: two brass handbells under a red satin bow. */
export const HangingBells = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 200 185" aria-hidden="true">
      <defs>
        <Linear id="fb-brass" stops={[[0, "#6b430b"], [0.14, "#b27c1f"], [0.3, "#f6d984"], [0.42, "#dca63a"], [0.66, "#a66f18"], [0.86, "#6a430c"], [1, "#b98a34"]]} />
        <Linear id="fb-fall" x1={0} y1={0} x2={0} y2={1} stops={[[0, "#3a220066"], [0.25, "#3a220000"], [0.75, "#3a220000"], [1, "#3a220055"]]} />
        <Linear id="fb-lip" stops={[[0, "#7a5010"], [0.3, "#ffe9a6"], [0.55, "#c48d2a"], [1, "#6a430c"]]} />
        <Linear id="fb-in" x1={0} y1={0} x2={0} y2={1} stops={[[0, "#1d0f02"], [1, "#6b430f"]]} />
        <Radial id="fb-clap" cx={0.35} cy={0.3} r={0.8} stops={[[0, "#f3cf78"], [0.5, "#a06c18"], [1, "#4a2c06"]]} />
        <Linear id="fb-wood" stops={[[0, "#1d0e06"], [0.35, "#6a3b1f"], [1, "#1d0e06"]]} />
        <Radial id="fb-satin" cx={0.4} cy={0.25} r={0.9} stops={[[0, "#e8453a"], [0.45, "#bd1f1a"], [1, "#6c0c08"]]} />
        <Linear id="fb-fold" stops={[[0, "#9a1510"], [1, "#3f0504"]]} />
        <filter id="fb-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1" /></filter>
      </defs>
      <Bell x={116} r={-24} /><Bell x={84} r={24} />
      <ellipse cx="100" cy="66" rx="34" ry="14" fill="#1a0800" opacity=".4" filter="url(#fb-soft)" />
      <Tail /><g transform="matrix(-1 0 0 1 200 0)"><Tail /></g>
      <Loop /><g transform="matrix(-1 0 0 1 200 0)"><Loop /></g>
      <rect x="88" y="31" width="24" height="26" rx="8" fill="url(#fb-satin)" /><path d="M94 33C92 40 92 48 94 55M104 33C106 40 106 48 104 55" fill="none" stroke="#5a0906" strokeWidth="1.800" opacity=".6" />
    </svg>
);
