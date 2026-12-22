"use client";

/**
 * One engine for every transforming moment. A morph is a list of pieces, and
 * each piece has a place in state A and a place in state B. The same pieces
 * travel between the two, nothing fades in or out to fake it.
 *
 * How it stays fast: pieces that share a fill are one <path>, and a single
 * animation frame loop rewrites `d` straight in the DOM while something moves.
 * React only renders when `on` or the pieces change. At rest nothing runs.
 *
 * The svg carries `data-on` (absent when off) and `data-settled` (absent while
 * moving), so threads and labels passed as children can wait for the landing:
 *   [data-on][data-settled] .thread { opacity: 1 }
 *
 * Paint order is list order, as long as the list switches fill less than 64
 * times. Past that, all pieces with the same fill are drawn together.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

export { circle, matchPieces } from "./shapes";

/** x and y are the top left corner, in viewBox units. rotate is degrees around the piece's centre. */
export type MorphShape = { x: number; y: number; w: number; h: number; r?: number; rotate?: number };

export type MorphPiece = {
  from: MorphShape;
  to: MorphShape;
  /** One CSS colour, or one per state. Use tokens: "var(--accent)". */
  fill: string | [string, string];
  /** 0 to 1. Share of the stagger this piece waits. Left out, it follows the list order. */
  delay?: number;
};

export type MorphProps = {
  pieces: MorphPiece[];
  viewBox: [width: number, height: number];
  /** false shows `from`, true shows `to`. */
  on: boolean;
  /** Milliseconds for the whole move, stagger included. */
  duration?: number;
  /** How far pieces bow out on the way, as a share of the distance. 0 is a straight line. */
  arc?: number;
  className?: string;
  /** Drawn on top of the pieces, in viewBox units (threads, labels). */
  children?: React.ReactNode;
};

/** Share of the duration that is stagger. The rest is one piece's own flight. */
const STAGGER = 0.36;
const MAX_RUNS = 64;

/** Colours change in the middle of the move, once pieces have left and before they land. */
const FILL_FROM = 0.35;
const FILL_FOR = 0.45;

/** `box` is the outline of both resting places: left, top, right, bottom. */
export type Item = { from: MorphShape; to: MorphShape; delay: number; box: [number, number, number, number] };
type Group = { fill: [string, string]; items: Item[] };

/** Half the room a turned shape takes, sideways and up. */
function reach(w: number, h: number, turn: number): [number, number] {
  if (!turn) return [w / 2, h / 2];
  const cos = Math.abs(Math.cos((turn * Math.PI) / 180));
  const sin = Math.abs(Math.sin((turn * Math.PI) / 180));
  return [(w * cos + h * sin) / 2, (w * sin + h * cos) / 2];
}

export function outline(a: MorphShape, b: MorphShape): Item["box"] {
  const [ax, ay] = reach(a.w, a.h, a.rotate ?? 0);
  const [bx, by] = reach(b.w, b.h, b.rotate ?? 0);
  const acx = a.x + a.w / 2;
  const acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2;
  const bcy = b.y + b.h / 2;
  return [
    Math.min(acx - ax, bcx - bx),
    Math.min(acy - ay, bcy - by),
    Math.max(acx + ax, bcx + bx),
    Math.max(acy + ay, bcy + by),
  ];
}

function toGroups(pieces: MorphPiece[]): Group[] {
  const last = Math.max(1, pieces.length - 1);
  const runs: (Group & { key: string })[] = [];
  pieces.forEach((p, i) => {
    const fill: [string, string] = typeof p.fill === "string" ? [p.fill, p.fill] : p.fill;
    const key = fill.join("|");
    if (runs.at(-1)?.key !== key) runs.push({ key, fill, items: [] });
    runs.at(-1)!.items.push({ from: p.from, to: p.to, delay: p.delay ?? i / last, box: outline(p.from, p.to) });
  });
  if (runs.length <= MAX_RUNS) return runs;
  const merged = new Map<string, Group>();
  for (const run of runs) {
    const group = merged.get(run.key);
    if (group) group.items.push(...run.items);
    else merged.set(run.key, { fill: run.fill, items: run.items });
  }
  return [...merged.values()];
}

/** Slow out, slow in. The same both ways, so turning around mid flight has no jump. */
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

/** Paths are drawn in whole numbers and scaled back down, which is far quicker to write and read than decimals. */
export const unit = (W: number) => (W < 60 ? 200 : 50);
const n = Math.round;

/** The `d` of one group at time t, where 0 is `from` and 1 is `to`. */
export function draw(items: Group["items"], t: number, [W, H]: [number, number], arc: number) {
  const k = unit(W);
  let d = "";
  for (const { from: a, to: b, delay, box } of items) {
    const p = ease(clamp((t - delay * STAGGER) / (1 - STAGGER), 0, 1));
    const w = mix(a.w, b.w, p);
    const h = mix(a.h, b.h, p);
    const r = Math.min(mix(a.r ?? 0, b.r ?? 0, p), w / 2, h / 2);
    let x = mix(a.x, b.x, p);
    let y = mix(a.y, b.y, p);
    let turn = p < 1 ? (a.rotate ?? 0) : (b.rotate ?? 0);
    if (p > 0 && p < 1) {
      // Pieces straighten up early, so big ones don't swing their corners out of the frame.
      const ra = a.rotate ?? 0;
      const rb = b.rotate ?? 0;
      turn = mix(ra, rb, Math.abs(rb) < Math.abs(ra) ? 1 - (1 - p) ** 2.4 : p ** 2.4);
      // Never further out than the frame, or than the piece's own two places.
      const bow = Math.sin(Math.PI * p) * arc;
      const [ex, ey] = reach(w, h, turn);
      const mx = clamp(
        x + w / 2 + (b.y + b.h / 2 - a.y - a.h / 2) * bow,
        Math.min(0, box[0]) + ex,
        Math.max(W, box[2]) - ex,
      );
      const my = clamp(
        y + h / 2 - (b.x + b.w / 2 - a.x - a.w / 2) * bow,
        Math.min(0, box[1]) + ey,
        Math.max(H, box[3]) - ey,
      );
      x = mx - w / 2;
      y = my - h / 2;
    }

    if (turn % 180 === 0) {
      const R = n(r * k);
      const left = n(x * k);
      const top = n(y * k);
      // Edges come from rounded corners, so neighbours that touch keep touching.
      const wide = n((x + w) * k) - left;
      const tall = n((y + h) * k) - top;
      if (!R) d += `M${left} ${top}h${wide}v${tall}h${-wide}z`;
      else {
        const sw = wide - 2 * R;
        const sh = tall - 2 * R;
        const c = `a${R} ${R} 0 0 1 `;
        d += `M${left + R} ${top}h${sw}${c}${R} ${R}v${sh}${c}${-R} ${R}h${-sw}${c}${-R} ${-R}v${-sh}${c}${R} ${-R}z`;
      }
      continue;
    }

    // Turned: walk around the shape in steps, each one the top edge or a corner turned along with it.
    const cos = Math.cos((turn * Math.PI) / 180) * k;
    const sin = Math.sin((turn * Math.PI) / 180) * k;
    const u = r - w / 2;
    const v = -h / 2;
    const ax = n((w - 2 * r) * cos);
    const ay = n((w - 2 * r) * sin);
    const bx = n((2 * r - h) * sin);
    const by = n((h - 2 * r) * cos);
    d += `M${n((x + w / 2) * k + u * cos - v * sin)} ${n((y + h / 2) * k + u * sin + v * cos)}l${ax} ${ay}`;
    const R = n(r * k);
    if (!R) d += `l${bx} ${by}l${-ax} ${-ay}z`;
    else {
      const c = `a${R} ${R} 0 0 1 `;
      const p1 = n(r * (cos - sin));
      const p2 = n(r * (sin + cos));
      d += `${c}${p1} ${p2}l${bx} ${by}${c}${-p2} ${p1}l${-ax} ${-ay}${c}${-p1} ${-p2}l${-bx} ${-by}${c}${p2} ${-p1}z`;
    }
  }
  return d;
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Morph({ pieces, viewBox, on, duration = 800, arc = 0.14, className, children }: MorphProps) {
  const svg = useRef<SVGSVGElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  /** Where the move is, 0 to 1. Lives outside React on purpose. */
  const time = useRef(on ? 1 : 0);
  /** What the server drew. React keeps thinking this is the `d`, so it never fights the loop. */
  const [first] = useState(on ? 1 : 0);

  const [W, H] = viewBox;
  const groups = useMemo(() => toGroups(pieces), [pieces]);
  const start = useMemo(() => groups.map((g) => draw(g.items, first, [W, H], arc)), [groups, first, W, H, arc]);

  useIsoLayoutEffect(() => {
    const paint = () =>
      groups.forEach((g, i) => paths.current[i]?.setAttribute("d", draw(g.items, time.current, [W, H], arc)));
    const wait = on ? FILL_FROM : 1 - FILL_FROM - FILL_FOR;
    const colours = `fill ${duration * FILL_FOR}ms ease-in-out ${duration * wait}ms`;
    const settle = (done: boolean) => {
      svg.current?.toggleAttribute("data-settled", done);
      for (const path of paths.current) if (path) path.style.transition = done ? "" : colours;
    };
    const goal = on ? 1 : 0;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) time.current = goal;
    paint();
    if (time.current === goal) return settle(true);

    settle(false);
    let last = 0;
    let frame = requestAnimationFrame(function tick(now) {
      const step = last ? Math.min(now - last, 50) : 16;
      last = now;
      time.current = clamp(time.current + (goal ? step : -step) / duration, 0, 1);
      paint();
      if (time.current === goal) settle(true);
      else frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [on, groups, W, H, arc, duration]);

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      aria-hidden="true"
      data-on={on ? "" : undefined}
      data-settled=""
    >
      {groups.map((g, i) => (
        <path
          key={i}
          ref={(el) => {
            paths.current[i] = el;
          }}
          d={start[i]}
          transform={`scale(${1 / unit(W)})`}
          style={{ fill: g.fill[on ? 1 : 0] }}
        />
      ))}
      {children}
    </svg>
  );
}
