import type { ReactNode } from "react";
import { SafeImg } from "../../SafeImg";
import { TREE } from "./doors";
import "./advent.css";

/** What's in a door: a photo and a name label, or `new`, the one that has just been won. Nothing: a shut door with its number. */
export interface InDoor { photo?: string; name: string; fresh?: boolean; empty?: boolean }

/**
 * The advent calendar: six card doors in the shape of a Christmas tree, three, two and one, on wood in gold edges, with a
 * trunk and a star. A shut door is coloured card with its number; an open one holds a photo with a paper name label.
 * `lit`: the star, once the last door is in. `label` is what the tree says to a screen reader.
 */
export function Tree({ inside, lit = false }: { inside: (door: number) => InDoor | undefined; lit?: boolean }) {
  return (
    <div className="tree">
      <svg className={lit ? "tree-star lit" : "tree-star"} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 1l3.2 7.3 7.8.7-5.9 5.2 1.8 7.8L12 17.9 5.1 22l1.8-7.8L1 9l7.8-.7z" />
      </svg>
      {TREE.map((row) => (
        <div key={row[0]} className="tree-row">
          {row.map((n) => <Door key={n} n={n} inside={inside(n)} />)}
        </div>
      ))}
      <div className="tree-trunk" />
    </div>
  );
}

function Door({ n, inside }: { n: number; inside: InDoor | undefined }) {
  if (!inside) return <div className={`door shut card-${n % 4}`} role="img" aria-label={`Door ${n}, shut`}><span>{n}</span></div>;
  let middle: ReactNode = null;
  if (inside.photo) middle = <SafeImg src={inside.photo} alt="" />;
  else if (inside.empty) middle = <span className="door-empty">{inside.name}</span>;
  return (
    // keyed by who's in it, so a door swings open again on somebody new
    <div key={`${inside.name}${inside.photo ?? ""}`} className={`door${inside.fresh ? " fresh" : ""}`} role="img" aria-label={`Door ${n}: ${inside.name}`}>
      {middle}
      <span className="door-n">{n}</span>
      {!inside.empty && <span className="door-who">{inside.name}</span>}
    </div>
  );
}
