"use client";

import Image from "next/image";
import { motion, useIsPresent } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Project, ProjectLink } from "@/content/projects";
import { Copy } from "@/components/ui/Copy";
import { FlowDiagram } from "@/components/projects/FlowDiagram";
import { icons } from "@/components/ui/icons";
import { Badge, ProjectArt, Tags } from "@/components/projects/ProjectArt";
import { useShell } from "@/components/projects/CaseStudyProvider";

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-line pt-7 md:grid-cols-[200px_1fr] md:gap-8">
      <h3 className="text-xl font-medium tracking-tight">{title}</h3>
      <div className="flex max-w-[62ch] flex-col gap-4 text-[17px] leading-relaxed text-pretty text-muted">
        {children}
      </div>
    </section>
  );
}

/** Words wait until the art has nearly landed, so the two never cross. */
const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2, delay: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
};

const PHONE = "(max-width: 767px)";
const watchPhone = (notify: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
/** On a phone the sheet fills the screen, so its corners are square. */
const usePhone = () =>
  useSyncExternalStore(
    watchPhone,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );

/** How far each scroll key goes, in pixels, for a scroller this tall. */
const keySteps: Record<string, (height: number) => number> = {
  ArrowDown: () => 60,
  ArrowUp: () => -60,
  PageDown: (h) => h * 0.875,
  PageUp: (h) => -h * 0.875,
  " ": (h) => h * 0.875,
  End: () => 1e6,
  Home: () => -1e6,
};

export function CaseStudy({ project }: { project: Project }) {
  const { close } = useShell();
  const scroller = useRef<HTMLDivElement>(null);
  const { caseStudy: study } = project;
  const [settled, setSettled] = useState(false);
  const leaving = !useIsPresent();
  const phone = usePhone();
  const lead = useRef<HTMLParagraphElement>(null);
  /** Scroll keys pressed while the card is still flying in. */
  const early = useRef(0);

  useEffect(() => {
    // Inside the scroll area, so Page Down and the arrow keys work straight away.
    lead.current?.focus({ preventScroll: true });
    // Opened from a link there is no tile to fly in from, so don't wait for one.
    const timer = setTimeout(() => setSettled(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") return close();
      const step = keySteps[event.key];
      if (settled || !step || event.ctrlKey || event.metaKey || event.altKey) return;
      const onButton = event.target instanceof Element && event.target.closest("a, button");
      if (event.key === " " && onButton) return;
      event.preventDefault();
      const distance = step(scroller.current?.clientHeight ?? 0);
      early.current = Math.max(0, early.current + (event.key === " " && event.shiftKey ? -distance : distance));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, settled]);

  useLayoutEffect(() => {
    if (!settled || !early.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.current?.scrollTo({ top: early.current, behavior: still ? "instant" : "smooth" });
  }, [settled]);

  return (
    // On the way out this slips under the project tile (z 10), so the card shrinks home at full brightness.
    <div className={`fixed inset-0 ${leaving ? "pointer-events-none z-[5]" : "z-50"}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.25 } }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
        onClick={close}
        className="absolute inset-0 bg-[#131017]/55"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        className="absolute inset-0 mx-auto max-w-[1080px] md:inset-y-5 md:w-[calc(100%-40px)]"
      >
        <motion.div
          layoutCrossfade={false}
          layoutId={`card-${project.id}`}
          className="absolute inset-0 bg-tile shadow-lift"
          style={{ borderRadius: phone ? 0 : 28 }}
          onLayoutAnimationComplete={() => setSettled(true)}
        />
        <div className="relative flex h-full flex-col pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)] md:p-0">
          <motion.header
            {...fade}
            className="flex h-[68px] shrink-0 items-center justify-between gap-4 px-[22px] md:h-[76px] md:px-[50px]"
          >
            <div className="flex items-center gap-3">
              <Image
                src={project.icon}
                alt=""
                width={44}
                height={44}
                className="size-11 rounded-[13px] border border-line"
              />
              <div>
                <h2 id="case-title" className="text-xl font-medium leading-tight tracking-tight">
                  {project.name}
                </h2>
                <p className="text-[15px] text-muted">{project.kind}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close the case study"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-well text-ink transition-colors duration-200 hover:bg-inverse hover:text-inverse-ink"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </motion.header>
          <motion.div
            ref={scroller}
            layoutScroll
            data-lenis-prevent
            data-case-scroll
            tabIndex={0}
            role="group"
            aria-label={`${project.name} case study`}
            // While the art flies in from its tile only the bottom edge may clip it.
            className={`min-h-0 flex-1 overscroll-contain px-2.5 focus-visible:-outline-offset-3 md:pb-2.5 ${
              settled ? "overflow-y-auto md:rounded-b-tile" : "[clip-path:inset(-100vh_-100vw_0)]"
            }`}
          >
            <ProjectArt project={project} eager className="h-60 sm:h-80 md:h-[400px]" />

            <motion.div
              {...fade}
              className="flex flex-col gap-9 px-3 pb-[calc(56px+env(safe-area-inset-bottom))] pt-7 md:px-10 md:pt-9"
            >
              <div className="flex flex-col gap-6">
                {/* Takes focus when the sheet opens. It can't be tabbed to, so it needs no ring. */}
                <p
                  ref={lead}
                  tabIndex={-1}
                  className="max-w-[24ch] text-3xl font-medium leading-tight tracking-tight text-balance outline-none md:text-4xl"
                >
                  {study.lead}
                </p>
                {project.badge && (
                  <p>
                    <Badge>{project.badge}</Badge>
                  </p>
                )}
                <Tags tags={project.tags} />
              </div>
              <Part title="The problem">
                <p>{study.problem}</p>
              </Part>
              <Part title="What I built">
                {study.built.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {study.shot && <Screenshot {...study.shot} />}
              </Part>
              <section className="flex flex-col gap-5 border-t border-line pt-7">
                <h3 className="text-xl font-medium tracking-tight">How it works</h3>
                {study.flows.map((flow) => (
                  <FlowDiagram key={flow.label} flow={flow} />
                ))}
              </section>
              <Part title="Hard parts">
                {study.hardParts.map((part) => (
                  <div key={part.body}>
                    {part.title && <h4 className="font-medium text-ink">{part.title}</h4>}
                    <p>
                      <Copy>{part.body}</Copy>
                    </p>
                  </div>
                ))}
              </Part>
              <Part title="Where it is now">
                <p>{study.status}</p>
              </Part>
              {study.next.length > 0 && (
                <Part title="What's next">
                  <ul className="flex flex-col gap-2">
                    {study.next.map((item) => (
                      <li key={item}>
                        <Copy>{item}</Copy>
                      </li>
                    ))}
                  </ul>
                </Part>
              )}
              {study.links.length > 0 && (
                <Part title="Links">
                  <ul className="flex flex-wrap gap-2.5">
                    {study.links.map((link) => {
                      const Icon = icons[link.icon];
                      return (
                        <li key={link.label}>
                          {link.href ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noreferrer"
                              className={`pill ${linkLook(link, study.links)}`}
                            >
                              <Icon aria-hidden="true" className="size-[18px]" />
                              {link.label}
                              {!link.primary && <ArrowUpRight aria-hidden="true" className="size-4 opacity-70" />}
                            </a>
                          ) : (
                            <Copy>{link.label}</Copy>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </Part>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** A Windows download is no use on a phone, so there the other links lead. */
function linkLook(link: ProjectLink, all: ProjectLink[]) {
  if (link.primary === "desktop") return "max-md:pill-light md:pill-dark";
  if (link.primary) return "pill-dark";
  return all.some((l) => l.primary === "desktop") ? "max-md:pill-dark md:pill-light" : "pill-light";
}

function Screenshot({ phone, ...wide }: NonNullable<Project["caseStudy"]["shot"]>) {
  const look = "mt-1 h-auto w-full rounded-2xl border border-line";
  return (
    <>
      <Image {...wide} alt={wide.alt} sizes="620px" className={`${look} ${phone ? "max-md:hidden" : ""}`} />
      {phone && <Image {...phone} alt={phone.alt} sizes="90vw" className={`${look} md:hidden`} />}
    </>
  );
}
