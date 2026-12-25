"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, useId, useState } from "react";
import {
  bestCard,
  bonusFor,
  budgetWith,
  categorize,
  dollars,
  merchantName,
  people,
  percent,
  plain,
  type Purchase,
  purchases,
  readLine,
  splitEvenly,
  tallyWords as words,
  totalOf,
} from "@/content/how/tally";
import { TallyTicket } from "./TallyTicket";
import s from "./TallyHow.module.css";

/** One purchase, followed from the bank line to the last cent. */
export function TallyHow() {
  const group = useId();
  const [picked, setPicked] = useState(purchases[0]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const count = counts[picked.id] ?? picked.people;

  const total = totalOf(picked);
  const category = categorize(picked.bankLine)?.category ?? "Food";
  const bonus = bonusFor(picked.bankLine, category);
  const { best, offers } = bestCard(bonus, total);
  const shares = splitEvenly(total, count);
  const extra = shares.filter((share) => share.extra).length;

  return (
    <div className={`${s.root} flex flex-col gap-4 md:gap-6`}>
      <div className={s.desk}>
        <fieldset className={s.picker}>
          <legend className={s.pickerTitle}>{words.pick}</legend>
          <div className={s.choices}>
            {purchases.map((purchase) => (
              <label key={purchase.id} className={s.choice}>
                <input
                  type="radio"
                  name={group}
                  className="sr-only"
                  checked={purchase === picked}
                  onChange={() => setPicked(purchase)}
                />
                <span>{purchase.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={s.stage}>
          <Receipt
            purchase={picked}
            total={total}
            shares={shares}
            onCount={(next) => {
              if (next >= 1 && next <= people.length) setCounts({ ...counts, [picked.id]: next });
            }}
          />
          <div className={s.ledger}>
            <BankLine purchase={picked} category={category} />
            <Budget category={category} cents={total} />
            <Wallet offers={offers} best={best} cents={total} />
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {`${merchantName(picked.bankLine)}, ${category}, ${dollars(total)}. ${best.card.name} pays ${dollars(best.backCents)} back. ${splitLine(total, count, extra)}`}
      </p>
      <TallyTicket />
    </div>
  );
}

function splitLine(total: number, count: number, extra: number) {
  if (count === 1) return "Just you, so there's nothing to split.";
  if (extra === 0) return `${dollars(total)} splits evenly between ${count}.`;
  const who = people.slice(0, extra);
  const names =
    extra === 1
      ? "you, first on the list"
      : `${["you", ...who.slice(1)].join(", ").replace(/, ([^,]*)$/, " and $1")}`;
  return `${dollars(total)} doesn't split evenly between ${count}. The last ${extra === 1 ? "cent goes" : `${extra} cents go`} to ${names}.`;
}

/** Paper, down to the strips people tear off. */
function Receipt({
  purchase,
  total,
  shares,
  onCount,
}: {
  purchase: Purchase;
  total: number;
  shares: ReturnType<typeof splitEvenly>;
  onCount: (count: number) => void;
}) {
  const count = shares.length;
  const extra = shares.filter((share) => share.extra).length;
  return (
    <div className={s.receipt}>
      <div className={s.lifted}>
        <div className={s.paper}>
          <div key={purchase.id} className={s.printed}>
            <p className={s.shop}>{merchantName(purchase.bankLine)}</p>
            <p className={s.meta}>
              <span>{words.example}</span>
              <span>{purchase.date}</span>
            </p>
            <ul className={s.items}>
              {purchase.items.map((item) => (
                <li key={item.name}>
                  <span>{item.name}</span>
                  <span>{plain(item.cents)}</span>
                </li>
              ))}
              {purchase.notes?.map((note) => (
                <li key={note} className={s.small}>
                  {note}
                </li>
              ))}
              <li className={s.tax}>
                <span>Tax</span>
                <span>{plain(purchase.taxCents)}</span>
              </li>
            </ul>
            <p className={s.total}>
              <span>Total</span>
              <span>{dollars(total)}</span>
            </p>
          </div>
          <div className={s.split}>
            <button
              type="button"
              aria-label="One person fewer"
              aria-disabled={count === 1}
              onClick={() => onCount(count - 1)}
            >
              <Minus aria-hidden="true" />
            </button>
            <p>{count === 1 ? "Just you" : <>Split {count} ways</>}</p>
            <button
              type="button"
              aria-label="One more person"
              aria-disabled={count === people.length}
              onClick={() => onCount(count + 1)}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
        </div>
        <ul className={s.strips} data-full={count === people.length} aria-label="What each person pays">
          {shares.map((share, i) => (
            <li key={people[i]} className={s.strip} style={{ "--i": i } as CSSProperties}>
              <div className={s.stripPaper}>
                <span className={s.who}>{people[i]}</span>
                <span className={s.owes}>{plain(share.cents)}</span>
              </div>
              {share.extra && (
                <span key={`${purchase.id}${count}`} className={s.coin} aria-hidden="true">
                  1¢
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <p className={s.splitNote}>{splitLine(total, count, extra)}</p>
    </div>
  );
}

function BankLine({ purchase, category }: { purchase: Purchase; category: string }) {
  return (
    <section className={s.entry}>
      <h4 className={s.label}>{words.bank}</h4>
      <p className={s.tape}>
        {readLine(purchase.bankLine).map(({ text, role }) => {
          const Piece = role === "drop" ? "s" : role === "decides" ? "mark" : "span";
          return (
            <span key={text}>
              <Piece className={s[role]}>{text}</Piece>{" "}
            </span>
          );
        })}
      </p>
      <h4 className={`${s.label} mt-5`}>{words.reads}</h4>
      <p className={s.clean}>
        {merchantName(purchase.bankLine)}
        <span className={s.category}>{category}</span>
      </p>
      <p className={s.note}>{words.drops}</p>
    </section>
  );
}

function Budget({ category, cents }: { category: "Food" | "Transport"; cents: number }) {
  const { limitCents, beforeCents, leftCents } = budgetWith(category, cents);
  const at = (part: number) => `${(part / limitCents) * 100}%`;
  return (
    <section className={s.entry}>
      <h4 className={s.label}>{category} this month</h4>
      <div className={s.ruler} aria-hidden="true">
        <span className={s.before} style={{ width: at(beforeCents) }} />
        <span className={s.added} style={{ left: at(beforeCents), width: at(cents) }}>
          <b>+{plain(cents)}</b>
        </span>
      </div>
      <p className={s.sum}>
        <span>
          {dollars(beforeCents)} + {dollars(cents)}
        </span>
        <span>
          <strong>{dollars(leftCents)}</strong> left of {dollars(limitCents)}
        </span>
      </p>
    </section>
  );
}

type Offers = ReturnType<typeof bestCard>;

/** The best card comes to the front of the wallet. */
function Wallet({ offers, best, cents }: Offers & { cents: number }) {
  const rest = offers.filter((offer) => offer !== best);
  const order = [...rest, best];
  return (
    <section className={`${s.entry} ${s.walletRow}`}>
      <div className={s.wallet} aria-hidden="true">
        {offers.map((offer) => (
          <div
            key={offer.card.id}
            className={`${s.card} ${s[offer.card.id]}`}
            data-best={offer === best}
            style={{ "--slot": order.indexOf(offer), zIndex: order.indexOf(offer) } as CSSProperties}
          >
            <span className={s.cardTop}>
              <span>{offer.card.name}</span>
              <span>{dollars(offer.backCents)}</span>
            </span>
            <span className={s.chip} />
          </div>
        ))}
        <div className={s.pocket} />
      </div>
      <div className={s.pick}>
        <h4 className={s.label}>{words.card}</h4>
        <p className={s.winner}>{best.card.name}</p>
        <p className={s.pays}>
          {percent(best.rate)} of {dollars(cents)} is <strong>{dollars(best.backCents)}</strong> back.
        </p>
        <p className="sr-only">
          {rest.map((offer) => `${offer.card.name} would pay ${dollars(offer.backCents)}.`).join(" ")}
        </p>
        <p className={s.note}>{words.cardNote}</p>
      </div>
    </section>
  );
}
