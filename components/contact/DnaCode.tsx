"use client";

import { useEffect, useId, useRef, useState } from "react";
import { encode } from "uqr";
import { clamp, draw, matchPieces, outline, unit, type Item, type MorphShape } from "@/components/morph/Morph";
import { qr } from "@/content/qr";
import { site } from "@/content/site";
import { axis, helixCells, place, type HelixCell } from "./helix";
import styles from "./DnaCode.module.css";

/** Empty modules around the code. Scanners need four. */
const QUIET = 4;
const INK = "#1c1822";
/** Milliseconds from DNA to code, and back. */
const MOVE = 1500;
/** Milliseconds a cell takes to flow from one end to the other. */
const FLOW = 15000;
const ARC = 0.14;
/** How far it slides before the cells are drawn anew, in lengths. About eight times a second. */
const REDRAW = 0.009;

/** Modules along one side, quiet zone included. Known up front so nothing has to be worked out while the page loads. */
const SIZE = 37;
const BOARD: [number, number] = [SIZE, SIZE];

type Piece = Item & { cell: HelixCell };

/** Full squares. Rounding them even a little made two different scanners stumble. */
function codeModules(): MorphShape[] {
  const code = encode(site.linkedin, { ecc: "M", border: 0 });
  // A longer address needs a bigger code, so it shrinks to fit the same board.
  const size = SIZE / (code.size + QUIET * 2);
  return code.data.flatMap((row, y) =>
    row.flatMap((dark, x) => (dark ? [{ x: (x + QUIET) * size, y: (y + QUIET) * size, w: size, h: size }] : [])),
  );
}

/** Pairs every cell with the module nearest to where it is right now. */
function pair(cells: HelixCell[], modules: MorphShape[], flow: number): { front: Piece[]; back: Piece[] } {
  const owner = new Map<MorphShape, HelixCell>();
  const from = cells.map((cell) => {
    const shape = place(cell, flow);
    owner.set(shape, cell);
    return shape;
  });
  const all = matchPieces(from, modules, "").map(({ from, to }) => {
    const cell = owner.get(from)!;
    return { from, to, cell, delay: 1 - place(cell, flow).along, box: outline(from, to) };
  });
  return { front: all.filter((p) => p.cell.front), back: all.filter((p) => !p.cell.front) };
}

/** The white page opens from the middle, behind everything. */
const page: Item[] = [
  {
    from: { x: SIZE / 2, y: SIZE / 2, w: 0, h: 0 },
    to: { x: 0, y: 0, w: SIZE, h: SIZE, r: 2 },
    delay: 0,
    box: [0, 0, SIZE, SIZE],
  },
];

const stops = ["var(--dna-1)", "var(--dna-2)", "var(--dna-3)"];
const scale = `scale(${1 / unit(SIZE)})`;
const address = site.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** DNA that never stops flowing, until a tap turns its cells into a QR code for my LinkedIn. */
export function DnaCode() {
  const id = useId();
  const [landed, setLanded] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const wake = useRef(() => {});
  /** 0 is DNA, 1 is the code. */
  const goal = useRef(0);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const part = (name: string) => el.querySelector<SVGElement>(`[data-part="${name}"]`)!;
    const [sheet, back, halo, front] = ["page", "back", "halo", "front"].map(part);
    const colours = [...el.querySelectorAll("stop")];
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let cells: HelixCell[] = [];
    let modules: MorphShape[] = [];
    let pieces: ReturnType<typeof pair> = { front: [], back: [] };
    let time = 0;
    let flow = 0;
    /** Slid this far since the cells were last drawn. */
    let slid = 0;
    let frame = 0;
    let last = 0;
    let visible = false;

    const slide = () => {
      const x = (axis.x2 - axis.x1) * slid;
      const y = (axis.y2 - axis.y1) * slid;
      for (const strand of [back, halo, front])
        strand.setAttribute("transform", `translate(${x.toFixed(3)} ${y.toFixed(3)}) ${scale}`);
    };
    const paint = () => {
      const front_d = draw(pieces.front, time, BOARD, ARC);
      front.setAttribute("d", front_d);
      halo.setAttribute("d", front_d);
      back.setAttribute("d", draw(pieces.back, time, BOARD, ARC));
      sheet.setAttribute("d", draw(page, time, BOARD, ARC));
      // The strands sit apart while it is DNA. A code has no front or back.
      halo.style.opacity = String(clamp(1 - time * 8, 0, 1));
      back.style.opacity = String(0.62 + 0.38 * clamp(time * 3, 0, 1));
      const ink = (clamp((time - 0.35) / 0.45, 0, 1) * 100).toFixed(1);
      colours.forEach((stop, i) => (stop.style.stopColor = `color-mix(in srgb, ${INK} ${ink}%, ${stops[i]})`));
    };

    const tick = (now: number) => {
      const passed = last ? Math.min(now - last, 50) : 16;
      last = now;

      const before = time;
      const gap = goal.current - time;
      if (still.matches) time = goal.current < 0.5 ? 0 : 1;
      // Eases out as it catches up.
      else if (Math.abs(gap) < 0.002) time = goal.current;
      else time += Math.sign(gap) * Math.min(Math.abs(gap) * (passed / 140), passed / MOVE);

      // Fresh pairs each time it sets off, so cells take the short way from wherever they have flowed to.
      if (before === 0 && time > 0) pieces = pair(cells, modules, flow);
      // The flow eases to a stop as the cells let go.
      const speed = still.matches ? 0 : clamp(1 - time / 0.1, 0, 1);
      const ahead = (passed / FLOW) * speed;
      flow = (flow + ahead) % 1;
      slid += ahead;
      // Flowing is only sliding, so most frames move the finished drawing, which costs next to nothing.
      if (time !== before || slid >= REDRAW) {
        if (slid > 0)
          for (const list of [pieces.front, pieces.back]) for (const p of list) p.from = place(p.cell, flow);
        slid = 0;
        paint();
      }
      if (speed > 0 || time !== before) slide();
      if ((time === 1) !== (before === 1)) setLanded(time === 1);

      const busy = time !== before || (speed > 0 && time === 0) || time !== goal.current;
      if (visible && busy) frame = requestAnimationFrame(tick);
      else frame = last = 0;
    };
    const go = () => {
      if (visible && cells.length && !frame) frame = requestAnimationFrame(tick);
    };
    wake.current = go;

    // Built when it is about a screen away, so it never slows the page down while that loads.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        cells = helixCells();
        modules = codeModules();
        pieces = pair(cells, modules, flow);
        paint();
        go();
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(el);
    // Nothing runs while it is off screen.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      go();
    });
    observer.observe(el);
    still.addEventListener("change", go);
    return () => {
      cancelAnimationFrame(frame);
      near.disconnect();
      observer.disconnect();
      still.removeEventListener("change", go);
    };
  }, []);

  function onTap() {
    goal.current = goal.current ? 0 : 1;
    wake.current();
  }

  const u = unit(SIZE);
  const fill = `url(#${id})`;
  return (
    <div className={`${styles.dna} mx-auto flex w-full max-w-[340px] flex-col items-center text-center`}>
      <button
        type="button"
        onClick={onTap}
        aria-label={qr.label[landed ? 1 : 0]}
        className="flex w-full flex-col items-center rounded-2xl"
      >
        {/* On a phone turned sideways the whole code still has to fit above the dock. */}
        <svg
          ref={svg}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          aria-hidden="true"
          className="block h-auto w-full max-w-[calc(100svh-140px)] overflow-visible"
        >
          <linearGradient
            id={id}
            gradientUnits="userSpaceOnUse"
            x1={(axis.x1 * u).toFixed(1)}
            y1={(axis.y1 * u).toFixed(1)}
            x2={(axis.x2 * u).toFixed(1)}
            y2={(axis.y2 * u).toFixed(1)}
          >
            {stops.map((colour, i) => (
              <stop key={colour} offset={i / 2} style={{ stopColor: colour }} />
            ))}
          </linearGradient>
          <path data-part="page" transform={scale} fill="#ffffff" />
          <path data-part="back" transform={scale} fill={fill} style={{ opacity: 0.62 }} />
          <path
            data-part="halo"
            transform={scale}
            fill="none"
            stroke="var(--inverse)"
            strokeWidth={unit(SIZE) * 1.1}
            strokeLinejoin="round"
          />
          <path data-part="front" transform={scale} fill={fill} />
        </svg>
        <span aria-hidden="true" className="mt-3 font-mono text-[13px] leading-4 text-inverse-muted">
          {qr.hint[landed ? 1 : 0]}
        </span>
      </button>
      <p className="mt-1 text-[16px] leading-6 text-inverse-ink">{address}</p>
    </div>
  );
}
