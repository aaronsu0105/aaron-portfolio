/**
 * A strand of DNA drawn with square cells. A turning helix seen from the side
 * looks exactly like a wave sliding along its axis, so that is what it does:
 * every cell travels along the axis, shrinks away at the far end and comes back
 * in at the near one. Units are QR modules, on a board 37 wide.
 */
import type { MorphShape } from "@/components/morph/Morph";

export type HelixCell = {
  /** Where it sits along the axis before anything flows, 0 to 1. */
  at: number;
  /** How far it is from the axis. */
  off: number;
  size: number;
  /** Degrees. */
  rotate: number;
  /** On the strand that passes in front. */
  front: boolean;
};

/** Whole turns only, so the far end always fits the near one. */
const TURNS = 2;
const LONG = 38;
const WIDE = 6.4;
const TILT = (-52 * Math.PI) / 180;
const [COS, SIN] = [Math.cos(TILT), Math.sin(TILT)];
/** Share of the length at each end where cells grow in and shrink away. */
const FADE = 0.09;

/** Both ends of the axis, for the colours that run along it. */
export const axis = {
  x1: 18.5 - (LONG / 2) * COS,
  y1: 18.5 - (LONG / 2) * SIN,
  x2: 18.5 + (LONG / 2) * COS,
  y2: 18.5 + (LONG / 2) * SIN,
};

const wrap = (v: number) => v - Math.floor(v);

/** Where a cell is once everything has flowed on by `flow` lengths. */
export function place(cell: HelixCell, flow: number): MorphShape & { along: number } {
  const along = wrap(cell.at + flow);
  const edge = Math.min(1, Math.min(along, 1 - along) / FADE);
  const size = cell.size * edge * (2 - edge);
  const u = (along - 0.5) * LONG;
  return {
    x: 18.5 + u * COS - cell.off * SIN - size / 2,
    y: 18.5 + u * SIN + cell.off * COS - size / 2,
    w: size,
    h: size,
    r: size * 0.24,
    rotate: cell.rotate,
    along,
  };
}

export function helixCells(): HelixCell[] {
  const cells: HelixCell[] = [];
  const degrees = (turn: number) => ((TILT + turn) * 180) / Math.PI;
  const bend = TURNS * 2 * Math.PI;

  for (const phase of [0, Math.PI]) {
    // Equal steps along the curve itself, so the gaps between cells stay even.
    const fine = 4000;
    const step = (i: number) => Math.hypot(LONG, WIDE * bend * Math.cos((i / fine) * bend + phase)) / fine;
    let total = 0;
    for (let i = 0; i < fine; i++) total += step(i);
    const count = Math.round(total / 1.12);
    let walked = 0;
    let next = 0;
    for (let i = 0; i < fine && next < count; i++) {
      if (walked >= (next * total) / count) {
        const s = i / fine;
        const angle = s * bend + phase;
        const turn = Math.atan((Math.cos(angle) * WIDE * bend) / LONG);
        const depth = Math.cos(angle);
        // Each strand is a ribbon, three cells across.
        for (const lane of [-1.06, 0, 1.06])
          cells.push({
            at: wrap(s - (lane * Math.sin(turn)) / LONG),
            off: Math.sin(angle) * WIDE + lane * Math.cos(turn),
            size: 0.88 + 0.08 * depth,
            rotate: degrees(turn),
            front: depth > 0,
          });
        next++;
      }
      walked += step(i);
    }
  }

  // Base pairs, the rungs between the two strands.
  const pairs = 24;
  for (let i = 0; i < pairs; i++) {
    const at = (i + 0.5) / pairs;
    const half = Math.abs(Math.sin(at * bend)) * WIDE - 2;
    for (let v = 0.5; v <= half; v += 1)
      for (const side of [-1, 1]) cells.push({ at, off: v * side, size: 0.7, rotate: degrees(0), front: false });
  }
  return cells;
}
