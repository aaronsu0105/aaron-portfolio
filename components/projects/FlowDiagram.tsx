"use client";

import { useInView } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import type { Flow, FlowStep } from "@/content/projects";
import { icons } from "@/components/ui/icons";

const NODE = 56;
const GAP = 12;
const WIDTH = 84;
const height = (n: number) => n * NODE + (n - 1) * GAP;
const centre = (i: number) => i * (NODE + GAP) + NODE / 2;

function Step({
  step,
  delay,
  core = false,
  stacked = false,
}: {
  step: FlowStep;
  delay: number;
  core?: boolean;
  /** Icon over the words while it is narrow. */
  stacked?: boolean;
}) {
  const Icon = icons[step.icon];
  return (
    <div
      style={{ "--signal-delay": `${delay}ms`, minHeight: NODE } as React.CSSProperties}
      className={`arrive flex items-center gap-3 rounded-2xl px-4 py-2 text-[15px] ${
        core
          ? "justify-center bg-accent font-medium text-white md:flex-col md:px-6 md:py-4 md:text-center"
          : "border border-line bg-tile"
      } ${stacked ? "max-md:flex-col max-md:items-start max-md:justify-between max-md:gap-2 max-md:px-3.5 max-md:py-3" : ""}`}
    >
      <Icon aria-hidden="true" className={`shrink-0 ${core ? "size-6" : "size-5 text-accent-text"}`} />
      {step.label}
    </div>
  );
}

/**
 * Curves that fan several steps into the core, or out of it. `fromCore` draws
 * them outwards on both sides, for parts that have no before and after.
 */
function Fan({
  count,
  direction,
  delay,
  fromCore = false,
}: {
  count: number;
  direction: "in" | "out";
  delay: number;
  fromCore?: boolean;
}) {
  const h = height(count);
  const mid = h / 2;
  const paths = Array.from({ length: count }, (_, i) => {
    const y = centre(i);
    if (direction === "in" && fromCore) return `M${WIDTH} ${mid} C${WIDTH / 2} ${mid} ${WIDTH / 2} ${y} 0 ${y}`;
    const [from, to] = direction === "in" ? [y, mid] : [mid, y];
    return `M0 ${from} C${WIDTH / 2} ${from} ${WIDTH / 2} ${to} ${WIDTH} ${to}`;
  });
  return (
    <>
      <svg
        aria-hidden="true"
        width={WIDTH}
        height={h}
        viewBox={`0 0 ${WIDTH} ${h}`}
        className="hidden shrink-0 self-center md:block"
        fill="none"
      >
        {paths.map((d) => (
          <g key={d}>
            <path d={d} stroke="var(--edge)" strokeWidth="1.5" />
            <path
              d={d}
              pathLength={1}
              className="signal"
              stroke="var(--accent-text)"
              strokeWidth="2"
              style={{ "--signal-delay": `${delay}ms` } as React.CSSProperties}
            />
          </g>
        ))}
      </svg>
      {fromCore ? null : (
        <svg aria-hidden="true" width="2" height="28" className="mx-auto md:hidden">
          <path d="M1 0V28" stroke="var(--edge)" strokeWidth="2" />
          <path
            d="M1 0V28"
            pathLength={1}
            className="signal"
            stroke="var(--accent-text)"
            strokeWidth="2"
            style={{ "--signal-delay": `${delay}ms` } as React.CSSProperties}
          />
        </svg>
      )}
    </>
  );
}

/** On phones the parts sit in pairs above and below, each on its own short thread. */
function Pair({ parts, side }: { parts: FlowStep[]; side: "above" | "below" }) {
  const threads = (
    <div aria-hidden="true" className="flex justify-around md:hidden">
      {parts.map((part) => (
        <svg key={part.label} width="2" height="20">
          <path d="M1 0V20" stroke="var(--edge)" strokeWidth="2" />
          <path
            d={side === "above" ? "M1 20V0" : "M1 0V20"}
            pathLength={1}
            className="signal"
            stroke="var(--accent-text)"
            strokeWidth="2"
            style={{ "--signal-delay": "260ms" } as React.CSSProperties}
          />
        </svg>
      ))}
    </div>
  );
  return (
    <>
      {side === "below" && threads}
      <div className="grid grid-cols-2 gap-3 md:flex md:flex-1 md:flex-col md:justify-center">
        {parts.map((part) => (
          <Step key={part.label} step={part} delay={520} stacked />
        ))}
      </div>
      {side === "above" && threads}
    </>
  );
}

export function FlowDiagram({ flow }: { flow: Flow }) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const [run, setRun] = useState(0);

  return (
    <figure ref={ref} className="rounded-3xl bg-well p-4 md:p-6">
      <figcaption className="mb-4 flex min-h-11 items-center justify-between gap-4">
        <span className="font-medium">{flow.label}</span>
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          aria-label={`Replay: ${flow.label}`}
          className="-mr-4 flex h-11 items-center gap-2 rounded-full px-4 text-[15px] text-muted transition-colors duration-200 hover:bg-tile hover:text-ink motion-reduce:hidden"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Replay
        </button>
      </figcaption>
      <div
        key={run}
        className={`flex flex-col md:flex-row md:items-stretch md:justify-center ${seen ? "" : "[&_*]:[animation-play-state:paused]"}`}
      >
        {"parts" in flow ? (
          <>
            <Pair parts={flow.parts.slice(0, 2)} side="above" />
            <Fan count={2} direction="in" delay={260} fromCore />
            <Step step={flow.core} delay={0} core />
            <Fan count={2} direction="out" delay={260} fromCore />
            <Pair parts={flow.parts.slice(2)} side="below" />
          </>
        ) : (
          <>
            <div className="flex flex-col justify-center gap-3 md:flex-1">
              {flow.inputs.map((step, i) => (
                <Step key={step.label} step={step} delay={i * 70} />
              ))}
            </div>
            <Fan count={flow.inputs.length} direction="in" delay={320} />
            <Step step={flow.core} delay={560} core />
            <Fan count={flow.outputs.length} direction="out" delay={820} />
            <div className="flex flex-col justify-center gap-3 md:flex-1">
              {flow.outputs.map((step, i) => (
                <Step key={step.label} step={step} delay={1080 + i * 70} />
              ))}
            </div>
          </>
        )}
      </div>
    </figure>
  );
}
