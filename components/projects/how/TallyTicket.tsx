"use client";

import { useId, useState } from "react";
import { hasPlus, plusCases, tallyWords as words } from "@/content/how/tally";
import s from "./TallyHow.module.css";

/** A ticket only the server can stamp. */
export function TallyTicket() {
  const group = useId();
  const [now, setNow] = useState(plusCases[0]);
  const on = hasPlus(now);
  return (
    <div className={s.booth}>
      <div className={s.ticket} aria-hidden="true">
        <div className={s.ticketMain}>
          <p className={s.ticketName}>Tally Plus</p>
          <dl>
            <div>
              <dt>Google Play</dt>
              <dd>{now.play ? now.play.state.replace("_", " ") : "NONE"}</dd>
            </div>
            <div>
              <dt>Paid until</dt>
              <dd>{now.play?.until ?? "Never"}</dd>
            </div>
          </dl>
        </div>
        <div className={s.stub}>
          <span />
        </div>
        <span className={s.stampHere}>{!on && "Server stamps here"}</span>
        {on && (
          <span key={now.id} className={s.stamp}>
            Plus on
          </span>
        )}
      </div>
      <div className={s.boothWords}>
        <h4 className={s.boothTitle}>{words.plusTitle}</h4>
        <p className={s.boothBody}>{words.plusBody}</p>
        <fieldset>
          <legend className="sr-only">Try a subscription</legend>
          <div className={s.cases}>
            {plusCases.map((item) => (
              <label key={item.id} className={s.choice}>
                <input
                  type="radio"
                  name={group}
                  className="sr-only"
                  checked={item === now}
                  onChange={() => setNow(item)}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className={s.why} aria-live="polite">
          <strong>{on ? "Stamped." : "No stamp."}</strong> {now.why}
        </p>
      </div>
    </div>
  );
}
