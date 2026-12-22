"use client";

import { useEffect, useRef, useState } from "react";
import { location } from "@/content/hero";
import { Morph, circle, matchPieces, type MorphShape } from "@/components/morph/Morph";
import { Tile } from "@/components/ui/Tile";
import { canada, cities, home } from "./canada";
import styles from "./hero.module.css";

const STEP = 10;
const CELL = 7.4;
const W = canada[0].length * STEP;
/** A little room under the pin for its pulse. */
const H = canada.length * STEP + 8;

const centre = ([col, row]: [number, number]) => ({ x: (col + 0.5) * STEP, y: (row + 0.5) * STEP });
const pin = centre(home);

const land: MorphShape[] = canada.flatMap((row, j) =>
  [...row].flatMap((mark, i) => {
    if (mark !== "#" || (i === home[0] && j === home[1])) return [];
    const { x, y } = centre([i, j]);
    return [{ x: x - CELL / 2, y: y - CELL / 2, w: CELL, h: CELL, r: CELL / 4 }];
  }),
);

/** The same cells, loose. A fixed sequence, so server and browser agree. */
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cols = Math.ceil(Math.sqrt((land.length * W) / H));
const rows = Math.ceil(land.length / cols);
const loose: MorphShape[] = land.map((_, i) => {
  const size = 3.4 + random() * 4.6;
  return {
    x: ((i % cols) + random() * 0.94) * ((W - size) / cols),
    y: (Math.floor(i / cols) + random() * 0.94) * ((H - size) / rows),
    w: size,
    h: size,
    r: size / 4,
    rotate: Math.round(random() * 160 - 80),
  };
});

/** Lands around the pin first, then outwards, the way a stain spreads. */
const pieces = [
  ...matchPieces(loose, land, "var(--cell-idle)", {
    delay: (_, to) => Math.min(1, Math.hypot(to.x - pin.x, to.y - pin.y) / 210),
  }),
  { from: circle(pin.x - 45, pin.y - 30, 0), to: circle(pin.x, pin.y, 21), fill: "var(--tile)", delay: 0 },
  {
    from: circle(pin.x - 45, pin.y - 30, 10),
    to: circle(pin.x, pin.y, 15),
    fill: "var(--accent-text)",
    delay: 0,
  },
];

/** A thread from the pin to a city, bowed to the north. */
const threads = cities.map((city) => {
  const { x, y } = centre(city);
  const far = Math.hypot(x - pin.x, y - pin.y);
  const bend = { x: (x + pin.x) / 2, y: (y + pin.y) / 2 - far * 0.3 };
  return { x, y, d: `M${pin.x} ${pin.y}Q${bend.x.toFixed(1)} ${bend.y.toFixed(1)} ${x} ${y}` };
});

/** True once most of the element shows, false again only when all of it is gone. */
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Without movement there is nothing to replay, so the map just stays.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (still || entry.intersectionRatio >= 0.6) setInView(true);
        else if (!entry.isIntersecting) setInView(false);
      },
      { threshold: [0, 0.6] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, inView };
}

/** Small on purpose. The words say it, the map just backs them up. */
export function Location() {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Tile className="flex h-full min-h-44 flex-col justify-between gap-3 bg-tile p-5">
      <div ref={ref} className="m-auto w-full max-w-[112px]">
        <Morph
          pieces={pieces}
          viewBox={[W, H]}
          on={inView}
          duration={900}
          className={`block h-auto w-full overflow-visible ${styles.map}`}
        >
          <circle cx={pin.x} cy={pin.y} r={7.5} className={styles.pulse} />
          {threads.map(({ x, y, d }, i) => (
            <g key={d} style={{ "--n": i } as React.CSSProperties}>
              <path d={d} pathLength={1} className={styles.thread} />
              <rect
                x={x - CELL / 2}
                y={y - CELL / 2}
                width={CELL}
                height={CELL}
                rx={CELL / 4}
                className={styles.city}
              />
            </g>
          ))}
        </Morph>
      </div>
      <div>
        <h2 className="text-[17px] font-medium leading-snug tracking-tight">{location.title}</h2>
        <p className="leading-snug text-muted">{location.detail}</p>
      </div>
    </Tile>
  );
}
