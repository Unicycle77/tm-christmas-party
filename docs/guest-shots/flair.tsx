// DRAFT (not agreed): the scoreboard flair being designed, on the frame's own 206 by 250. Real art where a game has it.
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { SnowflakeArt } from "../../src/games/snowflake/Wedge";
import { paperOf } from "../../src/games/snowflake/paper";
import { Biscuit } from "../../src/games/gingerbread/Biscuit";
import { CUTS } from "./snowflakes";
import { ICED } from "./gingerbread";

/** A piece `w` by `h` with its middle at (x, y), turned `r` degrees. */
const At = ({ x, y, w, h, r = 0, z, children, glow }: { x: number; y: number; w: number; h: number; r?: number; z: number; children: ReactNode; glow?: string }) => (
  <div className="flair" style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${r}deg`, zIndex: z, filter: glow ?? "drop-shadow(2px 4px 2px rgba(0,0,0,.45))" }}>{children}</div>
);

const Star = () => (
  <At x={107} y={-9} w={54} h={54} z={0} glow="drop-shadow(0 0 7px #ffe27a) drop-shadow(0 0 2px #ffe27a)">
    <svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 1l3.2 7.3 7.8.7-5.9 5.2 1.8 7.8L12 17.9 5.1 22l1.8-7.8L1 9l7.8-.7z" fill="var(--gold-bright)" stroke="var(--gold-edge)" strokeWidth="1.2" strokeLinejoin="round" /></svg>
  </At>
);
const Flake = ({ who }: { who: string }) => <>
  <svg className="flair" style={{ position: "absolute", inset: 0, overflow: "visible", zIndex: 1 }} viewBox="0 0 206 250"><path d="M3 34V96" stroke="#f6efdf" strokeWidth="1.3" /><circle cx="3" cy="34" r="3" fill="#f3d37a" stroke="#8a6a1f" strokeWidth="1" /></svg>
  <At x={3} y={118} w={62} h={62} z={1}><SnowflakeArt cuts={CUTS[who]!} paper={paperOf(CUTS[who]!)} /></At>
</>;
const G = ({ id, stops, ...at }: { id: string; stops: [number, string][]; x1?: number; y1?: number; x2?: number; y2?: number; gradientTransform?: string }) => (
  <linearGradient id={id} {...at}>{stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>
);
const R = ({ id, stops, ...at }: { id: string; stops: [number, string][]; cx?: number; cy?: number; r?: number; fx?: number; fy?: number; gradientUnits?: "userSpaceOnUse" }) => (
  <radialGradient id={id} {...at}>{stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</radialGradient>
);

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
const Bells = () => (
  <At x={204} y={151} w={66} h={61} z={1}>
    <svg viewBox="0 0 200 185" width="100%" height="100%" style={{ overflow: "visible" }}>
      <defs>
        <G id="fb-brass" stops={[[0, "#6b430b"], [0.14, "#b27c1f"], [0.3, "#f6d984"], [0.42, "#dca63a"], [0.66, "#a66f18"], [0.86, "#6a430c"], [1, "#b98a34"]]} />
        <G id="fb-fall" x1={0} y1={0} x2={0} y2={1} stops={[[0, "#3a220066"], [0.25, "#3a220000"], [0.75, "#3a220000"], [1, "#3a220055"]]} />
        <G id="fb-lip" stops={[[0, "#7a5010"], [0.3, "#ffe9a6"], [0.55, "#c48d2a"], [1, "#6a430c"]]} />
        <G id="fb-in" x1={0} y1={0} x2={0} y2={1} stops={[[0, "#1d0f02"], [1, "#6b430f"]]} />
        <R id="fb-clap" cx={0.35} cy={0.3} r={0.8} stops={[[0, "#f3cf78"], [0.5, "#a06c18"], [1, "#4a2c06"]]} />
        <G id="fb-wood" stops={[[0, "#1d0e06"], [0.35, "#6a3b1f"], [1, "#1d0e06"]]} />
        <R id="fb-satin" cx={0.4} cy={0.25} r={0.9} stops={[[0, "#e8453a"], [0.45, "#bd1f1a"], [1, "#6c0c08"]]} />
        <G id="fb-fold" stops={[[0, "#9a1510"], [1, "#3f0504"]]} />
        <filter id="fb-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1" /></filter>
      </defs>
      <Bell x={116} r={-24} /><Bell x={84} r={24} />
      <ellipse cx="100" cy="66" rx="34" ry="14" fill="#1a0800" opacity=".4" filter="url(#fb-soft)" />
      <Tail /><g transform="matrix(-1 0 0 1 200 0)"><Tail /></g>
      <Loop /><g transform="matrix(-1 0 0 1 200 0)"><Loop /></g>
      <rect x="88" y="31" width="24" height="26" rx="8" fill="url(#fb-satin)" /><path d="M94 33C92 40 92 48 94 55M104 33C106 40 106 48 104 55" fill="none" stroke="#5a0906" strokeWidth="1.800" opacity=".6" />
    </svg>
  </At>
);

/** The same scatter every time. */
const seeded = (a: number) => () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 2 ** 32; };
/** Small feathers over a box, lying back along the body, `tones` picked at random; clipped to the part they're on. */
function Plumes({ box: [x0, y0, x1, y1], n, len, turn, tones, seed, w = 2 }: { box: [number, number, number, number]; n: number; len: number; turn: number; tones: string[]; seed: number; w?: number }) {
  const rnd = seeded(seed);
  return <>{Array.from({ length: n }, (_, i) => {
    const x = x0 + rnd() * (x1 - x0), y = y0 + (i / n) * (y1 - y0), a = ((turn + (rnd() - 0.5) * 24) * Math.PI) / 180, l = len * (0.7 + rnd() * 0.6);
    const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l;
    return <path key={i} d={`M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + ex) / 2).toFixed(1)} ${((y + ey) / 2 + l * 0.18).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`} stroke={tones[Math.floor(rnd() * tones.length)]} strokeWidth={w * (0.6 + rnd() * 0.8)} strokeLinecap="round" fill="none" opacity={0.35 + rnd() * 0.4} />;
  })}</>;
}
const BODY = "M128 62C146 72 158 92 155 112C152 136 128 150 100 150C72 150 48 140 38 122C32 110 44 96 62 86C82 75 104 70 116 58Z";
const WING = "M104 82C80 80 52 92 34 116C26 126 20 134 16 142C40 142 76 138 98 122C112 111 116 92 104 82Z";
const HEAD = "M108 66C104 46 110 27 128 24C144 21 156 31 157 44C158 58 148 72 136 78C124 82 111 78 108 66Z";
const LEAF = "M0 0C8 -14 26 -18 42 -10C32 6 14 10 0 0Z";
const Leaf = ({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d={LEAF} fill="url(#fp-leaf)" /><path d="M0 0Q20 -7 41 -10M12 -4L17 -12M21 -6.500L27 -14M14 -4L21 2M24 -7L30 -1" fill="none" stroke="#bfe08a" strokeWidth="1" opacity=".55" /></g>
);
/** The partridge, a red-legged one, on a branch of its pear tree. */
const Partridge = () => (
  <At x={8} y={205} w={64} h={64} z={1}>
    <svg viewBox="0 0 200 200" width="100%" height="100%" style={{ overflow: "visible" }}>
      <defs>
        <R id="fp-body" gradientUnits="userSpaceOnUse" cx={132} cy={88} r={92} stops={[[0, "#b9bfc6"], [0.35, "#98a0a8"], [0.62, "#c99f68"], [1, "#7c5127"]]} />
        <G id="fp-wing" x1={0.2} y1={0} x2={0.5} y2={1} stops={[[0, "#a98560"], [0.5, "#7d5a3a"], [1, "#4b321e"]]} />
        <R id="fp-head" cx={0.45} cy={0.25} r={0.85} stops={[[0, "#b08d68"], [0.55, "#8d6f52"], [1, "#5c4634"]]} />
        <R id="fp-throat" cx={0.5} cy={0.35} r={0.8} stops={[[0, "#fffaf0"], [0.7, "#e9dcc6"], [1, "#b7a58a"]]} />
        <G id="fp-beak" x1={0} y1={0} x2={0} y2={1} stops={[[0, "#f0584a"], [1, "#8d140f"]]} />
        <G id="fp-bark" x1={0} y1={0} x2={0} y2={1} stops={[[0, "#9a7551"], [0.45, "#68462b"], [1, "#2e1b0e"]]} />
        <G id="fp-leaf" x1={0} y1={0} x2={0.4} y2={1} stops={[[0, "#6fae4e"], [0.5, "#34743a"], [1, "#16431f"]]} />
        <R id="fp-pear" cx={0.35} cy={0.45} r={0.75} stops={[[0, "#f4ee9a"], [0.45, "#c9c648"], [0.8, "#8f9a2c"], [1, "#5b661b"]]} />
        <filter id="fp-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" /></filter>
        <clipPath id="fp-cb"><path d={BODY} /></clipPath><clipPath id="fp-cw"><path d={WING} /></clipPath><clipPath id="fp-ch"><path d={HEAD} /></clipPath>
      </defs>
      {/* the branch, its leaves and a pear */}
      <path d="M44 174C44 180 42 182 42 186" stroke="#4a2f18" strokeWidth="3" fill="none" />
      <path d="M42 184C34 186 34 198 29 206C24 217 31 228 43 228C55 228 61 217 56 206C52 198 50 186 42 184Z" fill="url(#fp-pear)" /><ellipse cx="36" cy="209" rx="4" ry="8" fill="#fff" opacity=".45" filter="url(#fp-soft)" />
      <path d="M-4 166C40 158 90 172 130 166C160 162 182 166 206 158L207 163C184 174 160 172 132 176C92 182 40 170 -3 174Z" fill="url(#fp-bark)" />
      <path d="M10 167C40 163 70 170 100 171M120 171C150 168 176 170 196 163" stroke="#c9a27a" strokeWidth="1.200" fill="none" opacity=".5" />
      <Leaf x={4} y={169} r={196} s={1.05} /><Leaf x={22} y={166} r={228} s={0.8} /><Leaf x={184} y={167} r={-22} /><Leaf x={178} y={170} r={38} s={0.85} />
      {/* legs */}
      <path d="M94 146L92 166M114 146L116 165" stroke="#a3221a" strokeWidth="5" strokeLinecap="round" /><path d="M93 146L91 165M113 146L115 164" stroke="#ef6a58" strokeWidth="1.500" strokeLinecap="round" />
      <path d="M92 166L102 169M92 166L84 170M116 165L127 168M116 165L108 169" stroke="#a3221a" strokeWidth="3.600" strokeLinecap="round" />
      {/* tail */}
      <path d="M46 112C26 124 6 140 -4 154C12 158 38 152 58 138Z" fill="#8a4a26" /><path d="M44 120C26 132 12 142 2 152M52 128C36 140 22 148 10 154" stroke="#4d2410" strokeWidth="2" fill="none" opacity=".7" />
      <path d={BODY} fill="url(#fp-body)" />
      <g clipPath="url(#fp-cb)">
        <Plumes box={[70, 66, 160, 148]} n={190} len={9} turn={152} tones={["#dfe4e8", "#7f8890", "#b8a489", "#8a6f50"]} seed={7} w={1.4} />
        {/* the barred flanks: white, black, chestnut */}
        {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${i * 12.500} ${-i * 2.200})`} fill="none" strokeLinecap="round">
          <path d="M84 146C80 134 86 122 96 114" stroke="#f4ead8" strokeWidth="5" /><path d="M87.500 146C83.500 134 89.500 123 99 115" stroke="#211510" strokeWidth="2" /><path d="M91 146C87 135 92.500 124 102 116" stroke="#8d3f1d" strokeWidth="4" />
        </g>)}
        <path d="M34 128C62 156 128 158 158 120L160 160H30Z" fill="#2a1508" opacity=".38" filter="url(#fp-soft)" />
      </g>
      <path d="M112 86C118 100 110 118 92 130" stroke="#1a0d04" strokeWidth="5" opacity=".35" fill="none" filter="url(#fp-soft)" />
      <path d={WING} fill="url(#fp-wing)" />
      <g clipPath="url(#fp-cw)"><Plumes box={[22, 82, 124, 144]} n={150} len={15} turn={150} tones={["#c9a67c", "#5a3d25", "#3c2716", "#a07a52"]} seed={21} w={2} />
        <path d="M100 116C76 132 46 138 20 140M106 106C82 124 54 132 30 134" stroke="#2c1a0d" strokeWidth="1.600" fill="none" opacity=".7" /></g>
      {/* the head: brown crown, white throat edged in black, red beak and eye ring */}
      <path d={HEAD} fill="url(#fp-head)" />
      <g clipPath="url(#fp-ch)">
        <Plumes box={[106, 24, 160, 78]} n={80} len={6} turn={135} tones={["#c9a98a", "#6d5440", "#a5876a"]} seed={4} w={1.2} />
        <path d="M160 38C146 42 134 42 126 48C120 56 124 70 134 78L164 72Z" fill="url(#fp-throat)" />
        <path d="M160 37C146 41 133 41 125 48C118 56 122 71 133 80" fill="none" stroke="#17100c" strokeWidth="5" /><path d="M124 33C134 28 146 29 156 34" fill="none" stroke="#f4ead8" strokeWidth="2.600" opacity=".85" />
      </g>
      <Plumes box={[116, 72, 146, 90]} n={34} len={9} turn={80} tones={["#17100c", "#2b1c12"]} seed={11} w={2.2} />
      <path d="M154 38C164 36 174 42 177 51C168 52 159 53 153 50Z" fill="url(#fp-beak)" /><path d="M154 45C162 45 170 47 176 51" stroke="#5f0c08" strokeWidth="1.300" fill="none" /><path d="M157 39.500C163 39 168 41 171 44" stroke="#ffb3a6" strokeWidth="1.500" fill="none" opacity=".8" />
      <circle cx="141" cy="38.500" r="5.800" fill="#c5281e" /><circle cx="141" cy="38.500" r="4" fill="#1b0c06" /><circle cx="142.500" cy="37" r="1.300" fill="#fff" />
    </svg>
  </At>
);
/** Iced the classic way (Greg's strokes), whoever won: the winner's own, the most iced, is a plain white shape at this size. */
const Gingerbread = () => <At x={199} y={208} w={54} h={67} r={12} z={1}><Biscuit strokes={ICED.greg!} /></At>;

export const html = (piece: string, who: string) => renderToStaticMarkup(
  piece === "star" ? <Star /> : piece === "flake" ? <Flake who={who} /> : piece === "bells" ? <Bells /> : piece === "partridge" ? <Partridge /> : <Gingerbread />);
