/**
 * Small helpers that lay out the pieces of a morph. No React in here, so both
 * server and client files can use them.
 */
import type { MorphPiece, MorphShape } from "./Morph";

/** A round piece from its centre and diameter: circle(50, 50, 8). */
export const circle = (cx: number, cy: number, d: number): MorphShape => ({
  x: cx - d / 2,
  y: cy - d / 2,
  w: d,
  h: d,
  r: d / 2,
});

const cx = (s: MorphShape) => s.x + s.w / 2;
const cy = (s: MorphShape) => s.y + s.h / 2;
const spread = (list: MorphShape[], at: (s: MorphShape) => number) => {
  let lo = Infinity;
  let hi = -Infinity;
  for (const s of list) {
    lo = Math.min(lo, at(s));
    hi = Math.max(hi, at(s));
  }
  return hi - lo;
};

/**
 * Pairs two sets of shapes so neighbours stay neighbours: left goes to left,
 * top goes to top. When the counts differ, copies on the short side wait stacked
 * exactly on top of each other, so nothing appears or disappears on the way.
 * `fill` and `delay` can be a function of the pair.
 */
export function matchPieces(
  from: MorphShape[],
  to: MorphShape[],
  fill: MorphPiece["fill"] | ((from: MorphShape, to: MorphShape) => MorphPiece["fill"]),
  options: { delay?: (from: MorphShape, to: MorphShape) => number } = {},
): MorphPiece[] {
  const pieces: MorphPiece[] = [];

  const pair = (a: MorphShape[], b: MorphShape[]) => {
    if (!a.length || !b.length) return;
    if (a.length === 1 || b.length === 1) {
      for (const f of a)
        for (const t of b)
          pieces.push({ from: f, to: t, fill: typeof fill === "function" ? fill(f, t) : fill, delay: options.delay?.(f, t) });
      return;
    }
    const at = spread(a, cy) + spread(b, cy) > spread(a, cx) + spread(b, cx) ? cy : cx;
    const other = at === cx ? cy : cx;
    const byPlace = (p: MorphShape, q: MorphShape) => at(p) - at(q) || other(p) - other(q);
    const sa = [...a].sort(byPlace);
    const sb = [...b].sort(byPlace);
    const ha = sa.length >> 1;
    const hb = sb.length >> 1;
    pair(sa.slice(0, ha), sb.slice(0, hb));
    pair(sa.slice(ha), sb.slice(hb));
  };

  pair(from, to);
  return pieces;
}
