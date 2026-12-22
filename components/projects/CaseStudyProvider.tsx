"use client";

import { AnimatePresence, MotionConfig, useReducedMotion } from "motion/react";
import Lenis from "lenis";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { projects } from "@/content/projects";
import { CaseStudy } from "@/components/projects/CaseStudy";

type Shell = {
  openId: string | null;
  /** The project opened most recently. Its tile stays on top while it shrinks back. */
  lastId: string | null;
  open: (id: string) => void;
  close: () => void;
  scrollTo: (id: string) => void;
};

const ShellContext = createContext<Shell | null>(null);

export function useShell() {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error("useShell needs CaseStudyProvider above it");
  return shell;
}

/** The art flies home from wherever it is, so bring it back into view first. */
const rewind = () => document.querySelector("[data-case-scroll]")?.scrollTo(0, 0);

/** Lenis is for a mouse on a big screen. Phones and tablets keep their own scrolling. */
const SMOOTH = "(hover: hover) and (pointer: fine) and (min-width: 1024px)";

const tileOf = (id: string | null) => document.querySelector<HTMLElement>(`[data-project="${id}"]`);

const projectFromHash = () => {
  const id = window.location.hash.slice(1);
  return projects.some((p) => p.id === id) ? id : null;
};

/**
 * Owns the two things the whole page shares: smooth scrolling and which case
 * study is open. The open case study lives in the URL hash, so the back button
 * closes it and /#nota can be sent to someone directly.
 */
export function CaseStudyProvider({ children }: { children: React.ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [lastId, setLastId] = useState<string | null>(null);
  const lenis = useRef<Lenis | null>(null);
  /** What to focus after closing. Falls back to the project's own tile. */
  const returnFocus = useRef<HTMLElement | null>(null);
  const pushed = useRef(false);
  /** Set when the page was opened straight on a case study, so its tile was never on screen. */
  const landedOn = useRef<string | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const wide = window.matchMedia(SMOOTH);
    const stop = () => {
      lenis.current?.destroy();
      lenis.current = null;
    };
    const match = () => {
      stop();
      if (!wide.matches) return;
      lenis.current = new Lenis({ autoRaf: true, lerp: 0.14 });
      // The screen can change size while a case study is open.
      if (document.querySelector("[data-case-scroll]")) lenis.current.stop();
    };
    match();
    wide.addEventListener("change", match);
    return () => {
      wide.removeEventListener("change", match);
      stop();
    };
  }, [reduced]);

  /** While the case study still covers the page, so the card has somewhere on screen to shrink to. */
  const showTile = useCallback(() => {
    if (landedOn.current) tileOf(landedOn.current)?.scrollIntoView({ block: "center", behavior: "instant" });
    landedOn.current = null;
  }, []);

  useEffect(() => {
    const sync = () => {
      const id = projectFromHash();
      if (id) setLastId(id);
      else {
        pushed.current = false;
        rewind();
        showTile();
        // Going back can move focus to an older #hash, so settle it again after.
        setTimeout(() => returnFocus.current?.focus({ preventScroll: true }), 0);
      }
      setOpenId(id);
    };
    landedOn.current = projectFromHash();
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, [showTile]);

  useEffect(() => {
    const timer = setTimeout(() => (document.documentElement.dataset.arrived = ""), 1500);
    return () => clearTimeout(timer);
  }, []);

  // Freeze the page behind an open case study.
  useEffect(() => {
    if (!openId) return;
    lenis.current?.stop();
    const root = document.documentElement;
    root.style.setProperty("--scrollbar", `${window.innerWidth - root.clientWidth}px`);
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
      root.style.removeProperty("--scrollbar");
      lenis.current?.start();
      returnFocus.current ??= tileOf(openId);
      returnFocus.current?.focus({ preventScroll: true });
      const returned = returnFocus.current;
      setTimeout(() => {
        if (returnFocus.current === returned) returnFocus.current = null;
      }, 200);
    };
  }, [openId]);

  const open = useCallback((id: string) => {
    // Safari doesn't focus a button when it is clicked, which leaves the body here.
    const focused = document.activeElement as HTMLElement | null;
    returnFocus.current = focused === document.body ? null : focused;
    window.history.pushState(null, "", `#${id}`);
    pushed.current = true;
    setLastId(id);
    setOpenId(id);
  }, []);

  const close = useCallback(() => {
    rewind();
    showTile();
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    setOpenId(null);
  }, [showTile]);

  const scrollTo = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenis.current) lenis.current.scrollTo(id === "home" ? 0 : target, { duration: 0.5 });
    else {
      const behavior = reduced ? "instant" : "smooth";
      if (id === "home") window.scrollTo({ top: 0, behavior });
      else target.scrollIntoView({ behavior });
    }
    target.focus({ preventScroll: true });
  }, [reduced]);

  const shell = useMemo(
    () => ({ openId, lastId, open, close, scrollTo }),
    [openId, lastId, open, close, scrollTo],
  );
  const project = projects.find((p) => p.id === openId);

  return (
    <ShellContext.Provider value={shell}>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <div inert={openId !== null}>{children}</div>
        <AnimatePresence>{project && <CaseStudy key={project.id} project={project} />}</AnimatePresence>
      </MotionConfig>
    </ShellContext.Provider>
  );
}
