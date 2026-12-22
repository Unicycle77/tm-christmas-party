/**
 * The curtain's Christmas decorations: a neon tree hung on the left and a neon snowman on the right, on the big
 * screen's bare curtain and the gate before it's raised. They're scenery: behind everything, never clickable.
 */
export function NeonSigns() {
  return (
    <div className="neon-signs" aria-hidden="true">
      <NeonTree />
      <NeonSnowman />
    </div>
  );
}

/** One colour of glass tube: the lit gas with a pale core down the middle, glowing in its colour. */
function Tube({ colour, d, className = "" }: { colour: "green" | "red" | "gold" | "white" | "blue"; d: string; className?: string }) {
  return (
    <g className={`neon-tube ${colour} ${className}`}>
      <path d={d} />
      <path className="core" d={d} />
    </g>
  );
}

const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const rings = (r: number, ...at: [number, number][]) => at.map(([x, y]) => ring(x, y, r)).join("");

/** Its baubles light in two sets, turn about. */
export function NeonTree() {
  return (
    <svg className="neon-sign neon-tree" viewBox="0 0 300 420">
      <path className="neon-wire" d="M98 164V-900M202 164V-900" />
      <Tube colour="green" d="M150 92L98 164H124L72 246H102L42 336H258L198 246H228L176 164H202Z" />
      <Tube colour="red" d="M132 352V388H168V352" />
      <Tube colour="gold" d="M150 24L158 45L180 46L163 60L169 82L150 69L131 82L137 60L120 46L142 45Z" />
      <Tube colour="red" className="blink-a" d={rings(9, [150, 140], [116, 226], [176, 262], [90, 312], [208, 314])} />
      <Tube colour="blue" className="blink-b" d={rings(9, [146, 186], [180, 218], [128, 270], [150, 312])} />
    </svg>
  );
}

/** He waves: his right arm is two tubes, one lit at a time. */
export function NeonSnowman() {
  return (
    <svg className="neon-sign neon-snowman" viewBox="0 0 300 420">
      <path className="neon-wire" d="M98 140V-900M202 140V-900" />
      <Tube colour="green" d="M96 140H204M116 140V72H184V140" />
      <Tube colour="red" d="M116 120H184" />
      <Tube colour="white" d={ring(150, 196, 46) + ring(150, 324, 70)} />
      <Tube colour="blue" d={rings(4, [134, 184], [166, 184]) + rings(5, [150, 294], [150, 324], [150, 354])} />
      <Tube colour="gold" d="M148 196L184 205L148 211Z" />
      <Tube colour="blue" d="M130 218Q148 232 166 220" />
      <Tube colour="red" d="M108 240Q150 266 192 240M178 250L194 298" />
      <Tube colour="gold" d="M80 300L36 264M52 277L34 284" />
      <Tube colour="gold" className="blink-a" d="M220 300L262 244M252 257L272 256" />
      <Tube colour="gold" className="blink-b" d="M224 310L280 286M264 293L278 304" />
    </svg>
  );
}
