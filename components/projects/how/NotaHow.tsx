"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { lecture, questions, words, type Question } from "@/content/how/nota";
import { NotaCard } from "./NotaCard";
import { NotaDates } from "./NotaDates";
import css from "./NotaHow.module.css";

/** Nota's logo, a bookmark that is also an n. It takes the text colour. */
function NotaMark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M15 19a9 9 0 0 1 9-9H49a32 32 0 0 1 32 32V82.5a3.5 3.5 0 0 1-3.5 3.5H66.2a5 5 0 0 1-4.5-2.8L50.2 60a2.5 2.5 0 0 0-4.4 0L34.3 83.2a5 5 0 0 1-4.5 2.8H18.5a3.5 3.5 0 0 1-3.5-3.5Z"
      />
    </svg>
  );
}

type Flag = { rank: number; used: boolean; top: number };
type Thread = { rank: number; d: string };
type Lines = { flags: Flag[]; threads: Thread[]; shift: number };

/** One question, traced back to the page it was answered from. */
export function NotaHow() {
  const [index, setIndex] = useState(0);
  const [focus, setFocus] = useState<number | null>(null);
  const [seen, setSeen] = useState(false);
  const question = questions[index];
  const desk = useRef<HTMLDivElement>(null);

  // The pen makes its first strokes once, when the page comes into view.
  useEffect(() => {
    const node = desk.current;
    if (!node) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        watch.disconnect();
      },
      { threshold: 0.3 },
    );
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  return (
    <div className={css.root}>
      <div ref={desk} className={css.desk} data-seen={seen || undefined}>
        <fieldset className={css.pick}>
          <legend className={css.label}>{words.pick}</legend>
          {questions.map((q, i) => (
            <label key={q.id} className={css.question}>
              <input
                type="radio"
                name="nota-question"
                value={q.id}
                checked={i === index}
                onChange={() => {
                  setIndex(i);
                  setFocus(null);
                  setSeen(true);
                }}
              />
              <span>{q.ask}</span>
            </label>
          ))}
        </fieldset>
        <Trace question={question} focus={focus} onFocus={setFocus} />
      </div>

      <div className={css.after}>
        <NotaCard key={question.id} card={question.card} />
        <NotaDates />
      </div>
      <p className={css.note}>{words.note}</p>
    </div>
  );
}

function Trace({
  question,
  focus,
  onFocus,
}: {
  question: Question;
  focus: number | null;
  onFocus: (rank: number | null) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const marks = useRef(new Map<string, HTMLElement>());
  const badges = useRef(new Map<number, HTMLElement>());
  const [lines, setLines] = useState<Lines>({ flags: [], threads: [], shift: 0 });

  const measure = useCallback(() => {
    const around = svg.current?.getBoundingClientRect();
    const sheet = page.current?.getBoundingClientRect();
    if (!around || !sheet || !page.current) return;
    const flags: Flag[] = [];
    const threads: Thread[] = [];
    let shift = 0;
    for (const { rank, used, marks: ids } of question.found) {
      const first = marks.current.get(ids[0])?.getBoundingClientRect();
      if (!first) continue;
      const top = first.top - sheet.top + first.height / 2;
      flags.push({ rank, used, top });
      if (rank === (focus ?? 1)) {
        const room = page.current.offsetHeight - (page.current.parentElement?.offsetHeight ?? 0);
        shift = Math.max(0, Math.min(room, first.top - sheet.top - 64));
      }
      const badge = badges.current.get(rank)?.getBoundingClientRect();
      if (!used || !badge) continue;
      const x1 = sheet.right - around.left + 13;
      const y1 = sheet.top - around.top + top;
      const x2 = badge.left - around.left - 3;
      const y2 = badge.top - around.top + badge.height / 2;
      const pull = Math.max(24, (x2 - x1) * 0.55);
      threads.push({ rank, d: `M${x1} ${y1}C${x1 + pull} ${y1} ${x2 - pull} ${y2} ${x2} ${y2}` });
    }
    setLines({ flags, threads, shift });
  }, [question, focus]);

  useEffect(() => {
    // Fires once straight away, then whenever the words wrap differently.
    const watch = new ResizeObserver(measure);
    for (const node of [page.current, answer.current]) if (node) watch.observe(node);
    return () => watch.disconnect();
  }, [measure]);

  const state = (id: string) => {
    const found = question.found.find((f) => f.marks.includes(id));
    if (!found) return undefined;
    if (!found.used) return "read";
    return focus === null || focus === found.rank ? "on" : "soft";
  };

  return (
    <div className={css.trace}>
      <div className={css.answerSide}>
        <div className={css.search}>
          <p>{words.local}</p>
          <NotaMark className={css.mark} />
        </div>
        <div ref={answer} className={css.answer}>
          <h4 className={css.label}>{words.answer}</h4>
          <p aria-live="polite" className={css.reply}>
            {question.answer.map((part) => (
              <span key={part.cite} data-soft={(focus !== null && focus !== part.cite) || undefined}>
                {part.text}
                <sup className={css.cite}>
                  <span className="sr-only">source </span>
                  {part.cite}
                </sup>{" "}
              </span>
            ))}
          </p>
          <ul className={css.sources}>
            {question.found.map(({ rank, section, used }) => {
              const title = lecture.sections.find((s) => s.id === section)?.title;
              return (
                <li key={rank}>
                  {used ? (
                    <button
                      type="button"
                      aria-pressed={focus === rank}
                      aria-label={`Show source ${rank} on the page, ${title}`}
                      onClick={() => onFocus(focus === rank ? null : rank)}
                      className={css.source}
                    >
                      <span
                        ref={(node) => {
                          if (node) badges.current.set(rank, node);
                          else badges.current.delete(rank);
                        }}
                        className={css.badge}
                      >
                        {rank}
                      </span>
                      <span>{title}</span>
                    </button>
                  ) : (
                    <p className={css.source} data-unused>
                      <span className={css.badge} data-unused>
                        {rank}
                      </span>
                      <span>{title}</span>
                      <span className={css.unused}>{words.unused}</span>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <div className={css.foot}>
            <p>{words.sent}</p>
            <p>{words.backup}</p>
          </div>
        </div>
      </div>

      <div className={css.paper}>
        <div className={css.window}>
          <div ref={page} className={css.page} style={{ "--shift": `${-lines.shift}px` } as React.CSSProperties}>
            <p className={css.stamp}>{lecture.label}</p>
            <h4 className={css.title}>{lecture.title}</h4>
            {lecture.sections.map((section) => (
              <section key={section.id}>
                <h5>{section.title}</h5>
                <p>
                  {section.sentences.map((sentence, i) =>
                    sentence === "…" ? (
                      <span key={i}>{"… "}</span>
                    ) : (
                      <span key={sentence.id}>
                        <mark
                          ref={(node) => {
                            if (node) marks.current.set(sentence.id, node);
                            else marks.current.delete(sentence.id);
                          }}
                          data-state={state(sentence.id)}
                        >
                          {sentence.text}
                        </mark>{" "}
                      </span>
                    ),
                  )}
                </p>
              </section>
            ))}
            {lines.flags.map((flag) => (
              <span
                key={`${question.id}-${flag.rank}`}
                aria-hidden="true"
                className={`${css.badge} ${css.flag}`}
                data-unused={!flag.used || undefined}
                data-soft={(flag.used && focus !== null && focus !== flag.rank) || undefined}
                style={{ top: flag.top }}
              >
                {flag.rank}
              </span>
            ))}
          </div>
        </div>
      </div>

      <svg ref={svg} aria-hidden="true" className={css.threads}>
        {lines.threads.map((thread) => (
          <path
            key={`${question.id}-${thread.rank}`}
            d={thread.d}
            pathLength={1}
            data-soft={(focus !== null && focus !== thread.rank) || undefined}
          />
        ))}
      </svg>
    </div>
  );
}
