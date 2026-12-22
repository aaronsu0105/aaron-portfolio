/**
 * Canada in cells, about 220 km each, coarse on purpose because the map is
 * small. Generated once from Natural Earth coastlines (world-atlas, 50m) in a
 * Lambert conformal conic projection, with the Great Lakes and Lake Winnipeg
 * taken out. The grid is lined up so the pin cell is centred on Mississauga.
 */
export const canada = [
  "............#...........",
  "...........##...........",
  "...........##...........",
  "........#..#............",
  "...#..##...#............",
  "..####.##.####..........",
  ".########.#.###.........",
  "#########.###.###.......",
  ".############.##........",
  ".############..##.......",
  ".##########...##........",
  "##########....#####.....",
  "###########....######...",
  "############...#########",
  ".#############.#####.##.",
  "...#################....",
  ".....################...",
  "..........##.#####..#...",
  "..............####......",
  "...............#........",
];

/** [column, row] of the cell Mississauga falls in, then of a few other cities. */
export const home: [number, number] = [15, 19];
export const cities: [number, number][] = [
  [1, 14], // Vancouver
  [9, 16], // Winnipeg
  [20, 17], // Halifax
  [23, 13], // St. John's
];
