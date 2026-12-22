import { H, NOSE_R, PIN_R, W, noseSvg, posterSvg, type Spot } from "./poster";

const html = (svg: string) => ({ __html: svg });

/** The round's herd on their paper poster, Rudolph's nose missing or `lit`. `dark`: only the guest's own nose shows, on black. */
export function RudolphPoster({ seed = 0, lit = false, dark, nose }: { seed?: number; lit?: boolean; dark?: boolean; nose?: Spot }) {
  return (
    <svg className="rn-poster" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={dark ? "Your nose, in the dark" : lit ? "Nine reindeer, Rudolph's nose lit" : "Nine reindeer, one without a nose"}>
      {dark ? <rect width={W} height={H} fill="#000" /> : <g dangerouslySetInnerHTML={html(posterSvg(seed, lit))} />}
      {nose && <PinnedNose spot={nose} r={dark ? NOSE_R * 1.6 : PIN_R} />}
    </svg>
  );
}

/** A red nose, inside any SVG in the poster's units. */
export const PinnedNose = ({ spot, r = PIN_R, lit = false }: { spot: Spot; r?: number; lit?: boolean }) =>
  <g dangerouslySetInnerHTML={html(noseSvg(spot, r, lit))} />;
