/**
 * The curtain's Christmas decorations: a neon tree hung on the left and a neon snowman on the right, on the big
 * screen's bare curtain and the gate before it's raised. The curtain also has a rubber duck in a Santa hat: low
 * between the tree and the Taskmaster's portrait, or in the portrait's place when there isn't one. The gate has no
 * duck, as its words need the room. They're scenery: behind everything, never clickable.
 */
export function NeonSigns({ duck }: { duck?: "aside" | "centre" }) {
  return (
    <div className="neon-signs" aria-hidden="true">
      <NeonTree />
      <NeonSnowman />
      {duck && <NeonDuck centre={duck === "centre"} />}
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

/** A rubber duck in a Santa hat. The water under it is two tubes, turn about, so it ripples. */
export function NeonDuck({ centre = false }: { centre?: boolean }) {
  return (
    <svg className={`neon-sign neon-duck ${centre ? "centre" : ""}`} viewBox="0 0 300 300">
      <path className="neon-wire" d="M44 140V-900M178 20V-900" />
      <Tube colour="gold" d="M149 108A44 44 0 0 0 152 160C142 176 118 180 96 174C74 168 56 156 44 140C32 180 42 246 100 246H194C244 246 256 196 220 160A44 44 0 0 0 223 108" />
      <Tube colour="gold" d="M100 200C122 190 150 190 174 198C168 224 126 230 100 200Z" />
      <Tube colour="red" d="M236 126Q262 126 274 138Q258 148 236 144" />
      <Tube colour="blue" d={ring(204, 126, 5)} />
      <Tube colour="red" d="M222 78C222 40 192 14 152 18C126 22 112 34 106 48C130 42 148 52 150 78" />
      <Tube colour="white" d={"M148 80H224A9 9 0 0 1 224 98H148A9 9 0 0 1 148 80Z" + ring(100, 60, 11)} />
      <Tube colour="blue" className="blink-a" d="M22 262Q42 278 62 262T102 262T142 262T182 262T222 262T262 262" />
      <Tube colour="blue" className="blink-b" d="M42 282Q62 298 82 282T122 282T162 282T202 282T242 282T282 282" />
    </svg>
  );
}
