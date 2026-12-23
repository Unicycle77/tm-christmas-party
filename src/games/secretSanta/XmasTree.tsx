/** The hunt's Christmas tree: five tiers of card with baubles and a gold star. The presents land under it. */
const TIERS: [number, number, number][] = [[60, 200, 62], [130, 300, 100], [215, 410, 140], [310, 525, 182], [410, 640, 222]];
const BALLS: [number, number, string][] = [[236, 175, "#c8302a"], [270, 185, "#f3d37a"], [205, 275, "#2f5f9a"], [262, 262, "#efe6d2"], [312, 285, "#c8302a"], [170, 385, "#f3d37a"], [232, 372, "#d0608a"], [298, 380, "#2f5f9a"], [345, 390, "#efe6d2"], [130, 500, "#c8302a"], [198, 486, "#efe6d2"], [262, 478, "#f3d37a"], [330, 492, "#d0608a"], [385, 502, "#c8302a"], [95, 616, "#2f5f9a"], [165, 604, "#f3d37a"], [250, 596, "#c8302a"], [335, 602, "#efe6d2"], [410, 614, "#d0608a"]];
export function XmasTree() {
  return (
    <svg className="ss-tree" viewBox="0 0 500 760" aria-hidden="true">
      <rect x="222" y="620" width="56" height="130" fill="#5e3a18" />
      {[...TIERS].reverse().map(([top, base, half]) => (
        <g key={top}>
          <path d={`M250 ${top}L${250 + half} ${base}Q${250 + half / 2} ${base + 26} 250 ${base + 12}Q${250 - half / 2} ${base + 26} ${250 - half} ${base}Z`} fill="#1f6b3a" stroke="#0f3a20" strokeWidth="3" strokeLinejoin="round" />
          <path d={`M250 ${top}L${250 + half} ${base}Q${250 + half / 2} ${base + 26} 250 ${base + 12}Z`} fill="#000" opacity=".18" />
        </g>
      ))}
      {BALLS.map(([x, y, c]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="13" fill={c} stroke="#0006" strokeWidth="1.5" /><circle cx={x - 4} cy={y - 4} r="3.5" fill="#fff" opacity=".6" /></g>)}
      <path d="M250 8l15 34 37 4-28 25 8 36-32-19-32 19 8-36-28-25 37-4z" fill="#f3d37a" stroke="#8a6a1f" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}
