"use client";

import { useState } from "react";
import { grades, words, type Question } from "@/content/how/nota";
import css from "./NotaHow.module.css";

/** A flashcard made from the passage above. It turns over, then asks how it went. */
export function NotaCard({ card }: { card: Question["card"] }) {
  const [open, setOpen] = useState(false);
  const [grade, setGrade] = useState<number | null>(null);
  return (
    <section className={css.block}>
      <h4 className={css.blockTitle}>{words.card.title}</h4>
      <p className={css.blockBody}>{words.card.body}</p>
      <button
        type="button"
        className={css.card}
        data-open={open || undefined}
        onClick={() => {
          setOpen((was) => !was);
          setGrade(null);
        }}
      >
        <span className={css.cardTurn}>
          <span className={css.face} aria-hidden={open}>
            <span className={css.cardFrom}>
              {words.card.from} “{card.from}”
            </span>
            <span className={css.cardText}>{card.front}</span>
            <span className={css.cardHint}>{words.card.flip}</span>
          </span>
          <span className={`${css.face} ${css.back}`} aria-hidden={!open}>
            <span className={css.cardFrom}>
              {words.card.from} “{card.from}”
            </span>
            <span className={css.cardText}>{card.back}</span>
          </span>
        </span>
      </button>
      <div className={css.grades}>
        <p aria-live="polite">
          {!open ? words.card.wait : grade === null ? words.card.ask : `${words.card.back} ${grades[grade].said}.`}
        </p>
        <div>
          {grades.map((g, i) => (
            <button key={g.name} type="button" disabled={!open} aria-pressed={grade === i} onClick={() => setGrade(i)}>
              <span>{g.name}</span>
              <span>{g.time}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
