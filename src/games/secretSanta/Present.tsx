import type { ReactNode } from "react";

/** A wrapping paper: its box, lid and edge, its ribbon (dark, light, the bow's back, its line), and its print as a repeating tile. Props, not UI colours. */
interface Paper { name: string; body: string; lid: string; edge: string; ribbon: [string, string, string, string]; turn: number; size: number; print: ReactNode }
const GOLD: Paper["ribbon"] = ["#b8902f", "#f3d37a", "#8a6a1f", "#7a5a14"], CREAM: Paper["ribbon"] = ["#cdbf9f", "#fbf5e6", "#a8987a", "#8a7a63"];
const RED: Paper["ribbon"] = ["#8f1a15", "#d8433a", "#6c0c08", "#580f0d"], GREEN: Paper["ribbon"] = ["#1f5a2b", "#3f9a50", "#17431f", "#0f3a20"];
const flake = [0, 60, 120].map((a) => <path key={a} transform={`rotate(${a} 18 18)`} d="M18 6v24M14.5 9l3.5 3.5L21.5 9M14.5 27l3.5-3.5 3.5 3.5" />);
/** In the order the presents are opened; after six they come round again. */
export const PAPERS: Paper[] = [
  { name: "green stars", body: "#1f6b3a", lid: "#26804a", edge: "#0f3a20", ribbon: GOLD, turn: 12, size: 50, print: <><path d="M12 5l2 5 5 .4-4 3.4 1.3 5L12 16l-4.3 2.8 1.3-5-4-3.4 5-.4z" fill="#f3d37a" opacity=".75" /><circle cx="37" cy="36" r="2.5" fill="#efe6d2" opacity=".7" /></> },
  { name: "blue snowflakes", body: "#2f5f9a", lid: "#3a70b0", edge: "#17335a", ribbon: CREAM, turn: 10, size: 56, print: <><g stroke="#efe6d2" strokeWidth="2" fill="none" opacity=".8">{flake}</g><circle cx="44" cy="44" r="2.5" fill="#efe6d2" opacity=".6" /></> },
  { name: "candy stripe", body: "#efe6d2", lid: "#f8f1e0", edge: "#a8987a", ribbon: GREEN, turn: 45, size: 34, print: <><rect width="13" height="34" fill="#c8302a" /><rect x="20" width="3" height="34" fill="#c8302a" /></> },
  { name: "ducks in Santa hats", body: "#6a3a8a", lid: "#7a489c", edge: "#3c1d52", ribbon: GOLD, turn: -8, size: 92, print: <><g transform="translate(2 4) scale(.72)"><path d="M8 40c2 14 12 18 26 18 16 0 26-9 25-22-6 4-12 5-17 3 3-4 4-8 3-12C43 17 34 12 26 15c-7 3-10 9-9 15 1 4 3 6 4 8-5 0-9 1-13 2z" fill="#f6c431" stroke="#a97a10" strokeWidth="1.5" /><path d="M17 25L6 28c1 5 6 7 11 5z" fill="#e8702a" /><circle cx="25" cy="25" r="2.2" fill="#2b1d12" /><path d="M28 44c5 5 13 5 18-1" fill="none" stroke="#a97a10" strokeWidth="2" strokeLinecap="round" /><path d="M17 17C20 5 32 1 44 8c-4 1-6 4-5 9z" fill="#c8302a" /><path d="M15 19c7-5 17-6 25-1" fill="none" stroke="#fbf5e6" strokeWidth="5" strokeLinecap="round" /><circle cx="45" cy="9" r="4" fill="#fbf5e6" /></g><g transform="translate(48 50) scale(.72)"><path d="M8 40c2 14 12 18 26 18 16 0 26-9 25-22-6 4-12 5-17 3 3-4 4-8 3-12C43 17 34 12 26 15c-7 3-10 9-9 15 1 4 3 6 4 8-5 0-9 1-13 2z" fill="#f6c431" stroke="#a97a10" strokeWidth="1.5" /><path d="M17 25L6 28c1 5 6 7 11 5z" fill="#e8702a" /><circle cx="25" cy="25" r="2.2" fill="#2b1d12" /><path d="M28 44c5 5 13 5 18-1" fill="none" stroke="#a97a10" strokeWidth="2" strokeLinecap="round" /><path d="M17 17C20 5 32 1 44 8c-4 1-6 4-5 9z" fill="#c8302a" /><path d="M15 19c7-5 17-6 25-1" fill="none" stroke="#fbf5e6" strokeWidth="5" strokeLinecap="round" /><circle cx="45" cy="9" r="4" fill="#fbf5e6" /></g></> },
  { name: "gold tartan", body: "#d9a93a", lid: "#e6bb52", edge: "#7a5a14", ribbon: RED, turn: 0, size: 44, print: <g fill="#8f1a15"><rect width="10" height="44" opacity=".4" /><rect width="44" height="10" opacity=".4" /><rect x="26" width="2.5" height="44" opacity=".7" /><rect y="26" width="44" height="2.5" opacity=".7" /></g> },
  { name: "pink spots", body: "#d0608a", lid: "#dd7299", edge: "#7d2f4e", ribbon: CREAM, turn: 15, size: 40, print: <><circle cx="10" cy="10" r="6.5" fill="#fbe9f0" opacity=".85" /><circle cx="30" cy="30" r="6.5" fill="#fbe9f0" opacity=".85" /></> },
];

/** A wrapped present. The lid and the body can be drawn apart, for the moment it opens (`view` crops the drawing to the part). */
export function Present({ paper = 0, part, view = "0 0 400 350" }: { paper?: number; part?: "lid" | "body"; view?: string }) {
  const p = PAPERS[paper % PAPERS.length]!, id = `${paper}-${part ?? "all"}`, [dark, light, back, line] = p.ribbon;
  const print = `url(#print-${id})`, ribbon = `url(#ribbon-${id})`, shade = `url(#shade-${id})`;
  return (
    <svg className="ss-box" viewBox={view} aria-hidden="true">
      <defs>
        <pattern id={`print-${id}`} width={p.size} height={p.size} patternUnits="userSpaceOnUse" patternTransform={`rotate(${p.turn})`}>{p.print}</pattern>
        <linearGradient id={`ribbon-${id}`} x2="1"><stop stopColor={dark} /><stop offset=".45" stopColor={light} /><stop offset="1" stopColor={dark} /></linearGradient>
        <linearGradient id={`shade-${id}`} x2="1"><stop stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".3" /></linearGradient>
      </defs>
      {part !== "lid" && <>
        {[p.body, print, shade].map((f, i) => <rect key={f} x="30" y="140" width="340" height="205" fill={f} stroke={i ? "none" : p.edge} strokeWidth="2" />)}
        <rect x="30" y="140" width="340" height="16" fill="#000" opacity=".25" />
        <rect x="178" y="140" width="44" height="205" fill={ribbon} />
      </>}
      {part !== "body" && <>
        {[p.lid, print, shade].map((f, i) => <rect key={f} x="16" y="86" width="368" height="58" rx="3" fill={f} stroke={i ? "none" : p.edge} strokeWidth="2" />)}
        <rect x="178" y="86" width="44" height="58" fill={ribbon} />
        <g fill={ribbon} stroke={line} strokeWidth="2.5" strokeLinejoin="round">
          <path d="M196 84C150 98 84 84 92 44 100 8 168 30 200 78z" /><path d="M204 84c46 14 112 0 104-40C300 8 232 30 200 78z" />
          <path d="M194 80C160 78 118 72 120 50 124 34 168 50 194 80z" fill={back} /><path d="M206 80c34-2 76-8 74-30-4-16-48 0-74 30z" fill={back} />
          <rect x="181" y="62" width="38" height="30" rx="8" />
        </g>
      </>}
    </svg>
  );
}
