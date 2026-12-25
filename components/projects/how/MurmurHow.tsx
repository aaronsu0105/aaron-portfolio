"use client";

import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { memo, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useOnScreen } from "@/components/ui/useOnScreen";
import {
  attention,
  closes,
  dateOf,
  DAYS,
  evening,
  evenings,
  moods,
  news,
  START,
  words,
} from "@/content/how/murmur";
import { MurmurJar } from "./MurmurJar";
import { laneAt, PITCH, ribbonOn, TALL, WORLD } from "./murmurRibbon";
import styles from "./MurmurHow.module.css";

const LAST = evenings.length - 1;
/** The line stands at the end of the day, just after its last mark. */
const NINE = 0.98;

/**
 * The glass wall. Left of the line is what Murmur could know on that evening,
 * right of it nothing is drawn at all: the smudge behind the glass is the same
 * for every day, so not even the blur gives anything away.
 */
export function MurmurHow() {
  const { ref } = useOnScreen<HTMLDivElement>(0.1);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [index, setIndex] = useState(START);
  const [dragging, setDragging] = useState(false);
  const [knocks, setKnocks] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const pull = useRef<{ x: number; y: number; on: boolean; past: boolean } | null>(null);
  const now = evening(index);
  const ribbon = useMemo(() => ribbonOn(now.day), [now.day]);
  const said = useSettled(
    `${words.knows}: ${now.knows.join(". ")}. ${words.waits}: ${now.waits.join(" ")}`,
    `${index}`,
  );

  const go = (next: number) => {
    setIndex(next);
    setKnocks(0);
  };

  /** Follows the finger. On a narrow screen the days slide the other way, so the line keeps up with it. */
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    const perDay = PITCH - (WORLD - box.width) / evenings[LAST];
    const day = (x - NINE * PITCH) / perDay;
    const nearest = evenings.reduce(
      (best, d, i) => (Math.abs(d - day) < Math.abs(evenings[best] - day) ? i : best),
      0,
    );
    if (nearest !== index) go(nearest);
    // Pulled on past the last evening: that is the locked year, and it does not give.
    const past = x > box.width + 14;
    if (past && pull.current && !pull.current.past) setKnocks((n) => n + 1);
    if (pull.current) pull.current.past = past;
  };

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    pull.current = { x: event.clientX, y: event.clientY, on: event.pointerType === "mouse", past: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (pull.current.on) follow(event);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const from = pull.current;
    if (!from) return;
    const across = Math.abs(event.clientX - from.x);
    // A finger going up or down is scrolling the page, so wait until it clearly goes sideways.
    if (!from.on && across > 5 && across > Math.abs(event.clientY - from.y)) from.on = true;
    if (!from.on) return;
    if (across > 3) setDragging(true);
    follow(event);
  };
  const up = (event: PointerEvent<HTMLDivElement>) => {
    if (pull.current && !pull.current.on) follow(event);
    input.current?.focus({ preventScroll: true });
    stop();
  };
  const stop = () => {
    pull.current = null;
    setDragging(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-[62ch] text-[17px] leading-relaxed text-pretty text-muted">
        {words.intro} <span className="text-ink">{words.ask}</span>
      </p>
      <div
        ref={ref}
        className={styles.panel}
        data-mood={now.mood}
        style={{ "--d": now.day, "--f": now.day / evenings[LAST] } as CSSProperties}
      >
        <div className={styles.tile}>
          <span aria-hidden="true" className={styles.wash} />
          <div className={styles.head}>
            <p>
              <span className={styles.small}>{words.mood}</span>
              <span className={styles.mood}>{now.moodName}</span>
            </p>
            <p className={styles.when}>
              <span className="font-medium text-ink">{now.long}</span>
              <span>{words.at}</span>
            </p>
            <span className={styles.sample}>{words.sample}</span>
          </div>

          <div className={styles.stage} data-dragging={dragging || undefined}>
            <input
              ref={input}
              type="range"
              min={0}
              max={LAST}
              value={index}
              aria-label={words.slider}
              aria-valuetext={`${now.long}. ${words.mood}: ${now.moodName}`}
              onChange={(event) => go(Number(event.target.value))}
              onKeyDown={(event) => {
                if (index === LAST && (event.key === "ArrowRight" || event.key === "ArrowUp"))
                  setKnocks((n) => n + 1);
              }}
              className={styles.input}
            />

            <ul className={styles.lanes} aria-hidden="true">
              {moods.map((mood, i) => (
                <li key={mood.id} data-on={mood.id === now.mood || undefined} style={{ top: `${laneAt(i) * 100}%` }}>
                  {mood.name}
                </li>
              ))}
            </ul>
            <ul className={styles.names} aria-hidden="true">
              {now.rows.map((row) => (
                <li key={row.id}>
                  <span className={styles.name}>{row.name}</span>
                  <span className={styles.upTo}>{row.upTo}</span>
                </li>
              ))}
            </ul>

            <div
              className={styles.view}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={stop}
              aria-hidden="true"
            >
              <div className={styles.rules}>
                {moods.map((mood, i) => (
                  <i key={mood.id} style={{ top: `calc(var(--ribbon) * ${laneAt(i)})` }} />
                ))}
              </div>
              <div className={styles.lens}>
                <div className={styles.world} style={{ width: WORLD }}>
                  <Ribbon id={id} ribbon={ribbon} />
                  <Marks />
                </div>
              </div>
              <div className={styles.months}>
                <span className={styles.newest}>
                  <ChevronLeft className="size-3" />
                  {now.months[0]}
                </span>
                <span>{now.months[1]}</span>
                <span>{now.months[2]}</span>
              </div>
              <div className={`${styles.lens} ${styles.days}`}>
                <div className={styles.world} style={{ width: WORLD }}>
                  <Ruler />
                </div>
              </div>

              <div className={styles.glass}>
                <span className={styles.smudge} />
                <span className={styles.sheet} />
                <span className={styles.sheet} />
                <span className={styles.sheet} />
                <span className={styles.etched}>
                  <Lock className="size-3.5" />
                  {words.glass}
                </span>
                <ul className={styles.nexts}>
                  {now.rows.map((row) => (
                    <li key={row.id}>
                      <span>{row.next}</span>
                      <span>{row.late}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <span className={styles.line} />
              <span
                className={styles.bead}
                style={{ "--y": ribbon.now.toFixed(3) } as CSSProperties}
              />
              <span className={styles.pill}>
                <ChevronLeft className="size-3.5" />
                {now.pill}
                <ChevronRight className="size-3.5" />
              </span>
            </div>

            <button
              type="button"
              aria-label={words.vault.label}
              onClick={() => setKnocks((n) => n + 1)}
              className={styles.vault}
            >
              <span key={knocks} className={knocks ? styles.knocked : undefined}>
                <MurmurJar id={id} />
              </span>
              <span className={styles.vaultWords}>
                <span className="block text-[15px] font-medium leading-tight text-ink">{words.vault.title}</span>
                <span className="mt-1 block text-[13px] leading-snug text-muted">
                  {words.vault.dates.map((part) => (
                    <span key={part} className="block">
                      {part}
                    </span>
                  ))}
                </span>
                <span className={styles.shut}>{knocks ? words.vault.knocked : words.vault.shut}</span>
              </span>
            </button>
          </div>
        </div>

        <div className={styles.readout}>
          <div>
            <h4>{words.knows}</h4>
            <ul>
              {now.knows.map((item) => (
                <li key={item}>
                  <i aria-hidden="true" className={styles.lit} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>{words.waits}</h4>
            <ul>
              {now.waits.map((item) => (
                <li key={item}>
                  <i aria-hidden="true" className={styles.hollow} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {knocks ? words.vault.said : said}
        </p>
      </div>
      <p className="text-xl font-medium leading-snug tracking-tight text-balance md:text-2xl">
        <span className="block text-muted">{words.result}</span> {words.resultBody}
      </p>
    </div>
  );
}

/** Holds a sentence back until the evening has stood still for a moment, so a drag is not read out day by day. */
function useSettled(text: string, key: string) {
  const [settled, setSettled] = useState("");
  const first = useRef(key);
  useEffect(() => {
    if (first.current === key) return;
    first.current = "";
    const timer = setTimeout(() => setSettled(text), 700);
    return () => clearTimeout(timer);
  }, [text, key]);
  return settled;
}

const Ribbon = memo(function Ribbon({ id, ribbon }: { id: string; ribbon: ReturnType<typeof ribbonOn> }) {
  return (
    <svg
      viewBox={`0 0 ${WORLD} ${TALL}`}
      preserveAspectRatio="none"
      width={WORLD}
      className={styles.ribbon}
    >
      <defs>
        <clipPath id={`${id}cut`}>
          <path d={ribbon.body} />
        </clipPath>
        {moods.map((mood, i) => (
          <linearGradient key={mood.id} id={`${id}${mood.id}`} gradientUnits="userSpaceOnUse" x1="0" x2={WORLD}>
            {ribbon.colour[i].map((stop, k) => (
              <stop key={k} offset={stop.at.toFixed(4)} stopColor="#fff" stopOpacity={stop.opacity} />
            ))}
          </linearGradient>
        ))}
        {moods.map((mood) => (
          <mask key={mood.id} id={`${id}${mood.id}mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={WORLD} height={TALL}>
            <rect width={WORLD} height={TALL} fill={`url(#${id}${mood.id})`} />
          </mask>
        ))}
      </defs>
      <path d={ribbon.body} className={styles.shadow} />
      <g clipPath={`url(#${id}cut)`}>
        <path d={ribbon.body} className={styles.river} />
        <path d={ribbon.under} className={styles.riverDeep} />
        {moods.map((mood) => (
          <g key={mood.id} mask={`url(#${id}${mood.id}mask)`} data-tint={mood.id} className={styles.tint}>
            <path d={ribbon.body} className={styles.tintFace} />
            <path d={ribbon.under} className={styles.tintDeep} />
          </g>
        ))}
        <path d={ribbon.light} className={styles.ribbonLight} />
        {ribbon.threads.map((d, i) => (
          <path key={i} d={d} className={styles.thread} />
        ))}
      </g>
      <path d={ribbon.shine} className={styles.shine} />
    </svg>
  );
});

const centre = (day: number) => (day + 0.5) * PITCH;

const Candles = () =>
  closes.map((close, i) => {
    const before = closes[i - 1] ?? 40;
    const top = 29 - (Math.max(close, before) - 40) * 1.02;
    const tall = Math.max(4, Math.abs(close - before) * 2.7);
    const x = centre(evenings[i]);
    return (
      <g key={i}>
        <path d={`M${x} ${(top - 3.5).toFixed(1)}V${(top + tall + 3.5).toFixed(1)}`} />
        <rect x={x - 3} y={top.toFixed(1)} width="6" height={tall.toFixed(1)} rx="1.6" />
      </g>
    );
  });
const Sheets = () =>
  news.map((count, day) =>
    Array.from({ length: count }, (_, k) => (
      <rect key={`${day}${k}`} x={centre(day) - 5} y={24.5 - k * 7.5} width="10" height="5" rx="1.6" />
    )),
  );
const Looks = () =>
  attention.map((count, day) => <circle key={day} cx={centre(day)} cy="16" r={1.6 + count * 0.84} />);

/** Every mark is drawn twice, hollow and filled. Two clips decide how much of each you see. */
const Marks = memo(function Marks() {
  return (
    <div className={styles.marks}>
      {[
        { late: 0, draw: <Candles /> },
        { late: 1, draw: <Sheets /> },
        { late: 2, draw: <Looks /> },
      ].map(({ late, draw }) => (
        <div key={late} className={styles.track} style={{ "--late": late } as CSSProperties}>
          {[styles.hollowMarks, styles.litMarks, styles.newMarks].map((look) => (
            <svg key={look} width={WORLD} height="34" className={look}>
              {draw}
            </svg>
          ))}
        </div>
      ))}
    </div>
  );
});

const Ruler = memo(function Ruler() {
  return (
    <>
      <svg width={WORLD} height="12" className={styles.ticks}>
        {Array.from({ length: DAYS }, (_, day) => (
          <path key={day} d={`M${centre(day)} 0V${day % 7 === 0 ? 11 : 6}`} />
        ))}
      </svg>
      {Array.from({ length: DAYS / 7 }, (_, week) => {
        const { short, date } = dateOf(week * 7);
        return (
          <span key={week} style={{ left: centre(week * 7) }}>
            {short} {date}
          </span>
        );
      })}
    </>
  );
});
