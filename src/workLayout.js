/**
 * Justified row layout for the Selected Work grid.
 *
 * Each photo's real aspect ratio (read from the file at build time) decides how
 * wide its block is: within a row, widths are proportional to ratios, so every
 * block in that row lands at the same height and the row fills the full width
 * exactly. A panorama takes a wide block, a portrait takes a narrow one, and
 * every block matches its image — nothing is cropped and nothing is padded.
 *
 * This is the same idea behind Flickr/Google Photos' justified galleries.
 */

// Target sum-of-ratios per row. Higher means shorter, wider rows. ~2.8 gives
// rows of two landscape shots, or three-to-four portraits.
export const ROW_TARGET = 2.8;

// A trailing row this close to the target is stretched like any other; below
// it, the row keeps its natural scale and ends with empty space, so one leftover
// photo never balloons to fill the viewport.
const STRETCH_THRESHOLD = 0.85;

const MAX_PER_ROW = 4;

/**
 * @param {number[]} ratios width/height for each image, in display order
 * @param {{target?: number, maxPerRow?: number}} [options]
 * @returns {{items: {index: number, ratio: number}[], spacer: number}[]}
 *   `spacer` is extra flex-grow to park at the end of an under-full last row.
 */
export function buildRows(ratios, options = {}) {
  const target = options.target ?? ROW_TARGET;
  const maxPerRow = options.maxPerRow ?? MAX_PER_ROW;

  const rows = [];
  let current = [];
  let sum = 0;

  ratios.forEach((ratio, index) => {
    current.push({ index, ratio });
    sum += ratio;

    if (sum >= target || current.length >= maxPerRow) {
      rows.push({ items: current, spacer: 0 });
      current = [];
      sum = 0;
    }
  });

  if (current.length) {
    rows.push({
      items: current,
      spacer: sum < target * STRETCH_THRESHOLD ? target - sum : 0,
    });
  }

  return rows;
}

// Past these bounds a block becomes a sliver. Beyond wrecking the row's own
// proportions, a very narrow block rounds badly: a 2px rounding error on a 60px
// block is 3%, and flex stretch then spreads that error to its whole row. 0.5
// (1:2) and 3.5 sit outside anything a camera produces, so real photos are
// always exact and only pathological crops get fitted instead.
const MIN_RATIO = 0.5;
const MAX_RATIO = 3.5;

/**
 * The ratio to lay a block out with, plus whether that ratio had to be clamped
 * (or guessed, when the file's dimensions could not be read).
 *
 * `exact: true` means the block matches the photo, so the image can fill it
 * edge to edge with no cropping. `exact: false` means the block deliberately
 * differs, and the caller should fit the photo inside it instead.
 *
 * @returns {{ratio: number, exact: boolean}}
 */
export function blockRatio(size, fallback = 1.5) {
  if (!size?.width || !size?.height) return { ratio: fallback, exact: false };

  const ratio = size.width / size.height;
  if (!Number.isFinite(ratio) || ratio <= 0) {
    return { ratio: fallback, exact: false };
  }

  const clamped = Math.min(Math.max(ratio, MIN_RATIO), MAX_RATIO);
  return { ratio: clamped, exact: clamped === ratio };
}
