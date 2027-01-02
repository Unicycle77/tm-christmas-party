/** SVG gradients with their stops on one line, for the scoreboard's shaded props (the bells, the partridge). */
type Stops = [offset: number, colour: string][];
const all = (stops: Stops) => stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />);

export const Linear = ({ id, stops, ...at }: { id: string; stops: Stops; x1?: number; y1?: number; x2?: number; y2?: number }) => <linearGradient id={id} {...at}>{all(stops)}</linearGradient>;
export const Radial = ({ id, stops, ...at }: { id: string; stops: Stops; cx?: number; cy?: number; r?: number; gradientUnits?: "userSpaceOnUse" }) => <radialGradient id={id} {...at}>{all(stops)}</radialGradient>;
