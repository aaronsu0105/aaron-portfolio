"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { outline, week, words } from "@/content/how/nota";
import css from "./NotaHow.module.css";

const START = 10;
const HOURS = 6;
const place = (hour: number) => `${((hour - START) / HOURS) * 100}%`;

/** Lines from a course outline. Adding one drops it on the right day. */
export function NotaDates() {
  const [added, setAdded] = useState<string[]>(["midterm"]);
  const toggle = (id: string) =>
    setAdded((was) => (was.includes(id) ? was.filter((x) => x !== id) : [...was, id]));

  return (
    <section className={css.block}>
      <h4 className={css.blockTitle}>{words.dates.title}</h4>
      <p className={css.blockBody}>{words.dates.body}</p>
      <ul className={css.outline}>
        {outline.map((date) => {
          const on = added.includes(date.id);
          const Icon = on ? Check : Plus;
          return (
            <li key={date.id}>
              <button type="button" aria-pressed={on} onClick={() => toggle(date.id)} data-tone={date.tone}>
                <span>{date.line}</span>
                <span className={css.add}>
                  <Icon aria-hidden="true" className="size-4" />
                  {on ? words.dates.added : words.dates.add}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className={css.week} aria-hidden="true">
        <div className={css.clock}>
          <span>{words.dates.due}</span>
          <div>
            {week.hours.map((hour) => (
              <span key={hour.at} style={{ top: place(hour.at) }}>
                {hour.label}
              </span>
            ))}
          </div>
        </div>
        {week.days.map((day, column) => (
          <div key={day.day} className={css.day}>
            <p>
              {day.day} <b>{day.date}</b>
            </p>
            <div className={css.due}>
              {outline
                .filter((d) => d.column === column && d.from === undefined)
                .map((d) => (
                  <Slot key={d.id} date={d} on={added.includes(d.id)} />
                ))}
            </div>
            <div className={css.hours}>
              {outline
                .filter((d) => d.column === column && d.from !== undefined)
                .map((d) => (
                  <Slot
                    key={d.id}
                    date={d}
                    on={added.includes(d.id)}
                    style={{ top: place(d.from!), height: `${((d.to! - d.from!) / HOURS) * 100}%` }}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Slot({ date, on, style }: { date: (typeof outline)[number]; on: boolean; style?: React.CSSProperties }) {
  return (
    <div className={css.slot} style={style}>
      <div className={css.event} data-on={on || undefined} data-tone={date.tone}>
        <b>{date.name}</b>
        {/* Short ones only have room for a name, as in the app. */}
        {(date.to ?? 0) - (date.from ?? 0) > 1 && <span>{date.when}</span>}
      </div>
    </div>
  );
}
