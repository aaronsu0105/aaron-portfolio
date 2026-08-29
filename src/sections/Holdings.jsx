import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import holdings from '../portfolio.json';
import site from '../site.json';

const COPY = site.holdings;

/**
 * Scroll-drawn allocation ring. The section is tall; the ring sticks to the
 * viewport while each arc draws in sequence, then the holdings table fades in
 * beneath it.
 */

// Each holding carries its own colour in portfolio.json. Anything without one
// falls back to the accent blue so a new position can never render invisible.
const FALLBACK_COLOR = '#4E85BF';

// portfolio.json holds weights, not balances — no dollar figure ships.
const TOTAL = holdings.reduce((sum, item) => sum + item.weight, 0);

// Largest first so the ring reads clockwise from the biggest position.
const SORTED = [...holdings].sort((a, b) => b.weight - a.weight);

const RADIUS = 78;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP_DEGREES = 1.4;

// Arcs draw across the first 65% of the section's scroll; the table follows.
const DRAW_WINDOW = 0.65;

let cursor = 0;
const SEGMENTS = SORTED.map((item, i) => {
  const share = item.weight / TOTAL;
  const startAngle = cursor * 360;
  cursor += share;

  const length = Math.max(CIRCUMFERENCE * share - (GAP_DEGREES / 360) * CIRCUMFERENCE, 2);
  const from = (i / SORTED.length) * DRAW_WINDOW;
  const to = ((i + 1) / SORTED.length) * DRAW_WINDOW;

  return { ...item, share, startAngle, length, from, to, color: item.color || FALLBACK_COLOR };
});

const percent = (share) => `${(share * 100).toFixed(1)}%`;

function Arc({ segment, progress, active, dimmed }) {
  const dashoffset = useTransform(
    progress,
    [segment.from, segment.to],
    [segment.length, 0],
    { clamp: true }
  );

  return (
    <motion.circle
      cx="100"
      cy="100"
      r={RADIUS}
      fill="none"
      stroke={segment.color}
      strokeWidth={active ? 15 : 11}
      strokeLinecap="butt"
      strokeDasharray={`${segment.length} ${CIRCUMFERENCE - segment.length}`}
      transform={`rotate(${segment.startAngle - 90} 100 100)`}
      opacity={dimmed ? 0.2 : 1}
      style={{
        strokeDashoffset: dashoffset,
        filter: active ? `drop-shadow(0 0 6px ${segment.color})` : 'none',
      }}
      className="transition-[stroke-width,opacity,filter] duration-300"
    />
  );
}

export default function Holdings() {
  const sectionRef = useRef(null);
  const [active, setActive] = useState(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const tableOpacity = useTransform(scrollYProgress, [0.45, 0.7], [0, 1]);
  const tableY = useTransform(scrollYProgress, [0.45, 0.7], [24, 0]);

  const focused = active === null ? null : SEGMENTS[active];

  return (
    <section
      id="holdings"
      ref={sectionRef}
      className="relative min-h-[220vh] bg-bg"
    >
      <div className="sticky top-0 h-screen w-full flex items-center overflow-hidden">
        <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10 lg:px-16 py-16">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-8 h-px bg-text-primary/30" />
            <span className="text-xs text-text-primary/60 uppercase tracking-[0.3em]">
              {COPY.eyebrow}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-10 lg:gap-16 items-center">
            <div className="relative mx-auto w-full max-w-[min(58vh,420px)]">
              <svg viewBox="0 0 200 200" className="w-full h-auto">
                <circle
                  cx="100"
                  cy="100"
                  r={RADIUS}
                  fill="none"
                  stroke="hsl(var(--stroke))"
                  strokeWidth="11"
                />
                {SEGMENTS.map((segment, i) => (
                  <Arc
                    key={segment.id}
                    segment={segment}
                    progress={scrollYProgress}
                    active={active === i}
                    dimmed={active !== null && active !== i}
                  />
                ))}
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-10">
                <span className="text-[10px] uppercase tracking-[0.3em] text-muted">
                  {focused ? focused.name.replace(/\s*\(.*\)$/, '') : 'Allocation'}
                </span>
                <span
                  className="mt-2 text-3xl md:text-4xl font-display italic tabular-nums transition-colors duration-300"
                  style={{ color: focused ? focused.color : 'hsl(var(--text))' }}
                >
                  {focused ? percent(focused.share) : '100%'}
                </span>
                <span className="mt-1 text-xs text-muted tabular-nums">
                  {focused ? 'of portfolio' : `${SEGMENTS.length} positions`}
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl leading-[1.1] tracking-tight text-white">
                {COPY.lead} <span className="font-display italic">{COPY.italic}</span>
              </h2>
              <p className="mt-4 text-sm md:text-base text-text-primary/70 max-w-md">
                {COPY.subtext}
              </p>

              <motion.ul
                style={{ opacity: tableOpacity, y: tableY }}
                className="mt-8 border-t border-stroke"
                onMouseLeave={() => setActive(null)}
              >
                {SEGMENTS.map((segment, i) => (
                  <li
                    key={segment.id}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    tabIndex={0}
                    className={`flex items-center gap-4 border-b border-stroke py-2.5 text-sm outline-none transition-colors duration-200 ${
                      active === i ? 'bg-surface/60' : 'hover:bg-surface/40'
                    }`}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: segment.color }}
                    />
                    <span className="min-w-0 flex-1 truncate text-text-primary">
                      {segment.name}
                    </span>
                    <span className="w-16 shrink-0 text-right tabular-nums text-text-primary">
                      {percent(segment.share)}
                    </span>
                  </li>
                ))}
              </motion.ul>

              <p className="mt-4 text-[11px] text-muted/50">
                {COPY.note}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
