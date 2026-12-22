"use client";

import { nowTitle, timeline } from "@/content/now";
import { Section } from "@/components/ui/Section";
import { Tile } from "@/components/ui/Tile";

/** The short timeline. Down the side on phones, across on wide screens. */
export function Now() {
  return (
    <Section id="now" title={nowTitle}>
      <Tile tilt={0.5} className="bg-tile p-6 md:p-10">
        <ol className="lg:grid lg:grid-cols-4">
          {timeline.map((stop, i) => (
            <li
              key={stop.when}
              className={`relative pl-8 lg:pl-0 lg:pt-8 ${stop.now ? "pb-9 lg:col-span-3 lg:pb-0" : ""}`}
            >
              {i < timeline.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[6px] top-6 h-[calc(100%-24px)] border-l-2 border-dashed border-edge lg:left-6 lg:top-[6px] lg:h-0 lg:w-[calc(100%-32px)] lg:border-l-0 lg:border-t-2"
                />
              )}
              <span
                aria-hidden="true"
                className={`absolute left-0 top-[3px] size-3.5 rounded-full border-2 lg:top-0 ${
                  stop.now ? "border-accent-text bg-accent-text" : "border-wire bg-tile"
                }`}
              />
              <p className={`font-mono text-[13px] ${stop.now ? "text-accent-text" : "text-muted"}`}>{stop.when}</p>
              <ul className={`mt-3 grid gap-6 ${stop.now ? "sm:grid-cols-3 lg:gap-0" : ""}`}>
                {stop.items.map((item) => (
                  <li key={item.title} className="lg:pr-8">
                    <h3 className="text-xl font-medium tracking-tight">{item.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-pretty text-muted">{item.body}</p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Tile>
    </Section>
  );
}
