import { Linear, Radial } from "../../scoreboard/gradients";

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
/** The twelve days' flair: a red-legged partridge on a branch of its pear tree. */
export const Partridge = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <Radial id="fp-body" gradientUnits="userSpaceOnUse" cx={132} cy={88} r={92} stops={[[0, "#b9bfc6"], [0.35, "#98a0a8"], [0.62, "#c99f68"], [1, "#7c5127"]]} />
        <Linear id="fp-wing" x1={0.2} y1={0} x2={0.5} y2={1} stops={[[0, "#a98560"], [0.5, "#7d5a3a"], [1, "#4b321e"]]} />
        <Radial id="fp-head" cx={0.45} cy={0.25} r={0.85} stops={[[0, "#b08d68"], [0.55, "#8d6f52"], [1, "#5c4634"]]} />
        <Radial id="fp-throat" cx={0.5} cy={0.35} r={0.8} stops={[[0, "#fffaf0"], [0.7, "#e9dcc6"], [1, "#b7a58a"]]} />
        <Linear id="fp-beak" x1={0} y1={0} x2={0} y2={1} stops={[[0, "#f0584a"], [1, "#8d140f"]]} />
        <Linear id="fp-bark" x1={0} y1={0} x2={0} y2={1} stops={[[0, "#9a7551"], [0.45, "#68462b"], [1, "#2e1b0e"]]} />
        <Linear id="fp-leaf" x1={0} y1={0} x2={0.4} y2={1} stops={[[0, "#6fae4e"], [0.5, "#34743a"], [1, "#16431f"]]} />
        <Radial id="fp-pear" cx={0.35} cy={0.45} r={0.75} stops={[[0, "#f4ee9a"], [0.45, "#c9c648"], [0.8, "#8f9a2c"], [1, "#5b661b"]]} />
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
);
