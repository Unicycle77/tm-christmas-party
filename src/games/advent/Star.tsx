import { useId } from "react";

/** The star's ten corners round its middle (50, 53): a point, a notch, a point, from the top and clockwise. */
const CORNERS = Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5, r = i % 2 ? 21 : 50;
  return [50 + r * Math.sin(a), 53 - r * Math.cos(a)] as const;
});
/** Each facet's gold, by how squarely it faces the light (up and to the left). */
const TONES = ["#a8741c", "#e9bd55", "#8a5a12", "#d9a53a", "#7a4c0d", "#b9822a", "#c8933a", "#ffe9a3", "#dcae48", "#fff3c4"];

/** The gold star off the top of the advent calendar's tree: ten bevelled facets, a shine down its lit edges. */
export function Star({ className }: { className?: string }) {
  const id = useId();
  const at = (i: number) => CORNERS[i % 10]!.map((n) => n.toFixed(2)).join(" ");
  const outline = `M${CORNERS.map((_, i) => at(i)).join("L")}Z`;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="40" cy="38" r="58">
          <stop offset="0" stopColor="#fffbe0" stopOpacity=".65" /><stop offset=".45" stopColor="#ffe28a" stopOpacity=".12" /><stop offset="1" stopColor="#5a3606" stopOpacity=".3" />
        </radialGradient>
      </defs>
      <path d={outline} fill="#8a5a12" stroke="#6d450c" strokeWidth="1.6" strokeLinejoin="round" />
      {TONES.map((tone, i) => <path key={i} d={`M50 53L${at(i)}L${at(i + 1)}Z`} fill={tone} stroke={tone} strokeWidth=".4" />)}
      <path d={outline} fill={`url(#${id})`} />
      {/* the ridges that catch the light */}
      <path d={`M50 53L${at(0)}M50 53L${at(8)}M50 53L${at(2)}`} stroke="#fffdf0" strokeWidth=".9" strokeLinecap="round" opacity=".8" />
      <path d={`M50 53L${at(4)}M50 53L${at(6)}`} stroke="#fff0b4" strokeWidth=".7" strokeLinecap="round" opacity=".45" />
    </svg>
  );
}
