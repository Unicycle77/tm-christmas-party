import type { Stroke } from "../drawing/strokes";
import { Star } from "../games/advent/Star";
import { HangingBells } from "../games/bells/HangingBells";
import { FairyLights } from "../games/deckTree/FairyLights";
import { Biscuit } from "../games/gingerbread/Biscuit";
import { SnowflakeArt } from "../games/snowflake/Wedge";
import { Partridge } from "../games/twelveDays/Partridge";
import type { Flair } from "./flair";

const line = (...p: number[]): Stroke => ({ c: 0, p });
/** Gingerbread's piece, iced the classic way whoever won: the winner's own is iced all over, a plain white shape this small. */
const ICED: Stroke[] = [
  line(318, 470, 300, 530), line(682, 470, 700, 530), line(352, 760, 408, 780), line(648, 760, 592, 780),
  line(455, 320, 475, 335, 500, 340, 525, 335, 545, 320),
  line(470, 385, 530, 405), line(470, 405, 530, 385),
  ...[430, 500, 570].map((y) => line(478, y, 490, y - 18, 510, y - 18, 522, y, 510, y + 18, 490, y + 18, 478, y)),
];

/**
 * A winner's flair on their frame. `under`: what goes on before the jumper (the lights round the moulding, the star behind the
 * hats); without it, what hangs or perches at the sides, over the jumper's sleeves and under the hats.
 */
export function FlairPieces({ flair, under = false }: { flair?: Flair; under?: boolean }) {
  if (!flair) return null;
  const has = (game: Flair["games"][number]) => flair.games.includes(game);
  if (under) return <>
    {has("deckTree") && <FairyLights className="sb-lights" />}
    {has("advent") && <Star className="sb-star" />}
  </>;
  return <>
    {has("snowflake") && flair.snowflake && (
      <div className="sb-snowflake">
        <span className="sb-thread" />
        <SnowflakeArt cuts={flair.snowflake.cuts} paper={flair.snowflake.paper} />
      </div>
    )}
    {has("bells") && <HangingBells className="sb-bells" />}
    {has("twelveDays") && <Partridge className="sb-partridge" />}
    {has("gingerbread") && <div className="sb-biscuit"><Biscuit strokes={ICED} /></div>}
  </>;
}
