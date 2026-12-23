/**
 * What can hang on the tree: ten pictures, three materials each. Whoever picks one sees only the picture; whoever hangs it reads
 * the words; the room reads them when it brings the tree down. `weight` is 1 (nothing at all) to 10, by eye, not by any scale.
 * A weight changes how the tree leans, so keep each picture's three well apart.
 */
export const KINDS = ["bell", "star", "lantern", "soldier", "satsuma", "robin", "cane", "ball", "snowman", "stocking"] as const;
export type Kind = (typeof KINDS)[number];

export interface Material { words: string; weight: number }

export const THINGS: Record<Kind, readonly Material[]> = {
  bell: [{ words: "A papier-mâché bell, painted gold", weight: 1 }, { words: "A chocolate bell in gold foil", weight: 4 }, { words: "A brass bell", weight: 9 }],
  star: [{ words: "A paper star", weight: 1 }, { words: "A gingerbread star, iced white", weight: 4 }, { words: "A marble star", weight: 9 }],
  lantern: [{ words: "A paper lantern", weight: 1 }, { words: "A glass lantern", weight: 5 }, { words: "A cast-iron lantern, painted red", weight: 10 }],
  soldier: [{ words: "A felt soldier", weight: 1 }, { words: "A wooden soldier", weight: 3 }, { words: "A lead soldier", weight: 8 }],
  satsuma: [{ words: "A knitted satsuma", weight: 1 }, { words: "An actual satsuma", weight: 4 }, { words: "A bronze satsuma", weight: 9 }],
  robin: [{ words: "A robin made of feathers", weight: 1 }, { words: "A pottery robin", weight: 4 }, { words: "A robin full of sand", weight: 7 }],
  cane: [{ words: "An inflatable candy cane", weight: 1 }, { words: "A candy cane", weight: 3 }, { words: "A candy cane, solid iron", weight: 9 }],
  ball: [{ words: "A glass bauble", weight: 2 }, { words: "A bauble full of water", weight: 6 }, { words: "A bowling ball, painted blue", weight: 10 }],
  snowman: [{ words: "A cotton wool snowman", weight: 1 }, { words: "A snowman made of snow", weight: 5 }, { words: "A stone snowman", weight: 9 }],
  stocking: [{ words: "An empty stocking", weight: 1 }, { words: "A stocking full of walnuts", weight: 4 }, { words: "A stocking full of coal", weight: 8 }],
};
