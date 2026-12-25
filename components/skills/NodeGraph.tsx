"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HeartPulse } from "lucide-react";
import { projects } from "@/content/projects";
import { graphCopy, heading, hubs as projectHubs, skills, type Skill } from "@/content/skills";
import styles from "./NodeGraph.module.css";

/** Lit when nobody is touching the graphic, so it explains itself at rest. */
const RESTING = "react";

type Hub = {
  id: string;
  name: string;
  x: number;
  y: number;
  skills: string[];
  icon?: string;
  short?: string;
};

const hubs: Hub[] = [
  ...projectHubs.map((hub) => {
    const project = projects.find((p) => p.id === hub.id);
    if (!project) throw new Error(`content/skills.ts has a hub for "${hub.id}", but there is no such project`);
    return { ...hub, name: project.name, icon: project.icon, short: project.short };
  }),
  heading,
];
const edges = hubs.flatMap((hub) =>
  hub.skills.map((id) => {
    const skill = skills.find((s) => s.id === id);
    if (!skill) throw new Error(`"${id}" is listed in ${hub.name} but missing from content/skills.ts`);
    return { hub, skill };
  }),
);

/** Half the icon, where the name under it ends, and half a skill's label. In px. */
const SIDE = 30;
const FOOT = 70;
const CHIP = 16;
/** Labels are a little smaller on the smallest phones. */
const half = (skill: Skill, board: number) => skill.label.length * (board < 280 ? 2.85 : 3.3) + (board < 280 ? 6 : 9);

/**
 * Tools the apps share reach down into the top of each one, always at the same
 * spots, so lines never touch. An app's own skills hang straight under it.
 * Every path starts at the app.
 */
function curve(hub: Hub, skill: Skill, [w, h]: [number, number]) {
  const [hx, hy, sx, sy] = [(hub.x * w) / 100, (hub.y * h) / 100, (skill.x * w) / 100, (skill.y * h) / 100];
  const point = (...n: number[]) => n.map((v) => v.toFixed(1)).join(" ");
  const way = Math.sign(sx - hx);
  if (!hub.icon) {
    // The goal at the bottom: from the side when level with it, from above otherwise.
    if (skill.y === hub.y) return `M${point(hx, hy)}L${point(sx - way * half(skill, w), sy)}`;
    const [x, top, end] = [hx + way * 22, hy - CHIP, sy + CHIP];
    return `M${point(x, top)}C${point(x, (top + end) / 2, sx, (top + end) / 2, sx, end)}`;
  }
  if (skill.y > hub.y) return `M${point(hx, hy + FOOT)}L${point(sx, sy - CHIP)}`;
  const top = hy - SIDE;
  if (Math.abs(sx - hx) < 1) return `M${point(hx, top)}L${point(sx, sy + CHIP)}`;
  // The top row lands in the middle of the icon, a tool shared by two lands beside it.
  const x = hx + (hub.x === 50 || skill.x !== 50 ? way * 11 : 0);
  const end = sx - way * half(skill, w);
  return `M${point(x, top)}C${point(x, sy + (top - sy) * 0.3, x + (end - x) * 0.3, sy, end, sy)}`;
}

const list = new Intl.ListFormat("en-CA", { type: "conjunction" });

function caption(id: string) {
  if (id === heading.id) return graphCopy.heading;
  const hub = hubs.find((h) => h.id === id);
  if (hub) return `${hub.name} uses ${hub.skills.length} of these.`;
  const skill = skills.find((s) => s.id === id)!;
  const usedIn = projectHubs.filter((h) => h.skills.includes(id)).map((h) => hubs.find((x) => x.id === h.id)!.name);
  if (usedIn.length === 0) return skill.note ?? skill.label;
  const heads = heading.skills.includes(id) ? ` ${skill.plural ? "They're" : "It's"} part of ${heading.name} too.` : "";
  const where =
    usedIn.length === projectHubs.length ? `all ${usedIn.length === 3 ? "three" : usedIn.length}` : list.format(usedIn);
  return `${skill.says ?? skill.label} ${skill.plural ? "are" : "is"} in ${where}.${heads}`;
}

/** Starts with the words on the button, so voice control finds it. */
function name(id: string) {
  const hub = hubs.find((h) => h.id === id);
  return hub?.short ? `${hub.name}, ${hub.short}. Uses ${hub.skills.length} of these.` : caption(id);
}

export function NodeGraph() {
  const [active, setActive] = useState(RESTING);
  const board = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number] | null>(null);

  useLayoutEffect(() => {
    const el = board.current;
    if (!el) return;
    const observer = new ResizeObserver(() => el.clientWidth && setSize([el.clientWidth, el.clientHeight]));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Tapping anywhere else lets go of the skill, like moving a mouse away does.
  useEffect(() => {
    if (active === RESTING) return;
    const onDown = (event: PointerEvent) => {
      if (!board.current?.contains(event.target as Node)) setActive(RESTING);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [active]);

  const isLit = (e: (typeof edges)[number]) => e.hub.id === active || e.skill.id === active;
  const lit = new Set([active, ...edges.filter(isLit).flatMap((e) => [e.hub.id, e.skill.id])]);

  const nodeProps = (id: string) => ({
    type: "button" as const,
    "data-lit": lit.has(id),
    "aria-label": name(id),
    onPointerEnter: () => setActive(id),
    onFocus: () => setActive(id),
    onClick: () => setActive(id),
  });

  return (
    <div className="flex h-full flex-col">
      <h2 className="text-lg font-medium">{graphCopy.title}</h2>
      <p className="text-base text-muted">
        <span className="hidden [@media(hover:hover)]:inline">Hover</span>
        <span className="[@media(hover:hover)]:hidden">Tap</span> {graphCopy.hint}
      </p>

      <div
        ref={board}
        className="relative my-3 min-h-[440px] flex-1"
        onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setActive(RESTING)}
        onPointerLeave={(event) => event.pointerType === "mouse" && setActive(RESTING)}
      >
        {/* Lines need the real size of the board, so they wait for it instead of guessing. */}
        {size && (
          <svg
            aria-hidden="true"
            className={`${styles.lines} absolute inset-0 size-full overflow-visible ${active === RESTING ? "" : styles.touched}`}
          >
            {edges.map(({ hub, skill }) => (
              <path
                key={`${hub.id}-${skill.id}`}
                d={curve(hub, skill, size)}
                className={`${styles.wire} ${hub.id === heading.id ? styles.dashed : ""}`}
              />
            ))}
            {edges.map((edge) => {
              const { hub, skill } = edge;
              const outward = hub.id === active;
              const shared = {
                d: curve(hub, skill, size),
                pathLength: 1,
                "data-lit": isLit(edge),
                style: {
                  "--from": outward ? 1 : -1,
                  "--glint-from": outward ? 0.07 : -1,
                  "--glint-to": outward ? -1 : 0.07,
                } as React.CSSProperties,
              };
              return (
                <g key={`${hub.id}-${skill.id}`}>
                  <path {...shared} className={styles.live} />
                  <path {...shared} className={styles.pulse} />
                </g>
              );
            })}
          </svg>
        )}

        {skills.map((skill) => (
          <button
            key={skill.id}
            {...nodeProps(skill.id)}
            style={{ left: `${skill.x}%`, top: `${skill.y}%` }}
            className="absolute flex h-8 min-w-9 justify-center -translate-x-1/2 -translate-y-1/2 items-center whitespace-nowrap rounded-full border border-line bg-tile px-2.5 text-[13px] text-muted transition-colors duration-200 max-[359px]:px-1.5 max-[359px]:text-[12px] before:absolute before:-inset-1.5 before:content-[''] data-[lit=true]:border-accent-text data-[lit=true]:bg-accent-soft data-[lit=true]:text-accent-text"
          >
            {skill.label}
          </button>
        ))}

        {hubs.map((hub) => (
          <button
            key={hub.id}
            {...nodeProps(hub.id)}
            style={{ left: `${hub.x}%`, top: `${hub.y}%` }}
            className={`group/hub absolute flex -translate-x-1/2 -translate-y-1/2 items-center text-[13px] font-medium ${
              hub.icon
                ? "z-[1] size-[60px] justify-center rounded-[19px] bg-tile"
                : "h-9 gap-1.5 before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[''] whitespace-nowrap rounded-full border border-dashed border-wire bg-tile px-3 max-[359px]:px-2 data-[lit=true]:border-accent-text data-[lit=true]:text-accent-text"
            }`}
          >
            {hub.icon ? (
              <>
                <Image
                  src={hub.icon}
                  alt=""
                  width={56}
                  height={56}
                  loading="eager"
                  className="size-14 rounded-[17px] outline-2 outline-offset-2 outline-transparent transition-[outline-color,scale] duration-200 group-data-[lit=true]/hub:scale-105 group-data-[lit=true]/hub:outline-accent-text"
                />
                <span className="absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap px-1 text-center leading-[1.25]">
                  {hub.name} <span className="block font-normal text-muted">{hub.short}</span>
                </span>
              </>
            ) : (
              <>
                <HeartPulse aria-hidden="true" className="size-4" />
                {hub.name}
              </>
            )}
          </button>
        ))}
      </div>

      <p aria-hidden="true" className="min-h-12 font-mono text-[13px] leading-6 text-ink lg:min-h-6">
        {caption(active)}
      </p>
    </div>
  );
}
