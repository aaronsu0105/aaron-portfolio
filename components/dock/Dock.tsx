"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { House, Mail, Moon, Route, Sun, UserRound, WalletCards } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { GitHubMark, LinkedInMark } from "@/components/ui/icons";
import { useShell } from "@/components/projects/CaseStudyProvider";

const BASE = 44;
const PEAK = 62;
const REACH = 130;

type ItemProps = {
  label: string;
  mouseX: MotionValue<number>;
  current?: boolean;
  pressed?: boolean;
  href?: string;
  external?: boolean;
  onPress?: () => void;
  bare?: boolean;
  /** Last in the row. Its label lines up with the edge so small phones don't cut it off. */
  last?: boolean;
  className?: string;
  children: React.ReactNode;
};

function Item({
  label,
  mouseX,
  current,
  pressed,
  href,
  external,
  onPress,
  bare,
  last,
  className = "",
  children,
}: ItemProps) {
  const ref = useRef<HTMLLIElement>(null);
  const reduced = useReducedMotion();
  const [tapped, setTapped] = useState(false);

  const target = useTransform(mouseX, (x) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || reduced || !Number.isFinite(x)) return BASE;
    const distance = Math.min(Math.abs(x - (box.left + box.width / 2)), REACH);
    return BASE + (PEAK - BASE) * Math.cos((distance / REACH) * (Math.PI / 2)) ** 2;
  });
  const size = useSpring(target, { stiffness: 420, damping: 32, mass: 0.35 });

  useEffect(() => {
    if (!tapped) return;
    const timer = setTimeout(() => setTapped(false), 1100);
    return () => clearTimeout(timer);
  }, [tapped]);

  const shared = {
    "aria-label": label,
    className: `grid size-full place-items-center overflow-hidden rounded-[30%] transition-colors duration-200 [&_svg]:size-[46%] ${
      bare ? "border border-line" : "bg-well text-ink hover:bg-inverse hover:text-inverse-ink"
    }`,
    onPointerUp: (event: React.PointerEvent) => event.pointerType !== "mouse" && setTapped(true),
  };

  return (
    <motion.li ref={ref} style={{ width: size, height: size }} className={`group relative shrink-0 ${className}`}>
      {href ? (
        <a
          {...shared}
          href={href}
          aria-current={current && !bare ? "location" : undefined}
          {...(external && { target: "_blank", rel: "noreferrer" })}
          onClick={(event) => {
            if (!onPress || event.metaKey || event.ctrlKey) return;
            event.preventDefault();
            onPress();
          }}
        >
          {children}
        </a>
      ) : (
        <button {...shared} type="button" aria-pressed={pressed} onClick={onPress}>
          {children}
        </button>
      )}
      <span
        aria-hidden="true"
        data-show={tapped}
        className={`pointer-events-none absolute bottom-full mb-3.5 translate-y-1 ${last ? "right-0 md:right-auto md:left-1/2 md:-translate-x-1/2" : "left-1/2 -translate-x-1/2"} whitespace-nowrap rounded-full bg-inverse px-3 py-1.5 text-[13px] text-inverse-ink opacity-0 transition duration-200 group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100 data-[show=true]:translate-y-0 data-[show=true]:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100`}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`absolute -bottom-[6px] left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent-text transition-opacity duration-200 ${current ? "opacity-100" : "opacity-0"}`}
      />
    </motion.li>
  );
}

const Divider = ({ className = "" }: { className?: string }) => (
  <li aria-hidden="true" className={`mx-1 h-8 w-px shrink-0 self-center bg-line ${className}`} />
);

/** Everything that crosses the middle of the screen right now: section ids, and project ids for the cards. */
function useCurrent() {
  const [current, setCurrent] = useState(["home"]);
  useEffect(() => {
    const here = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const id = (target as HTMLElement).dataset.project ?? target.id;
          if (isIntersecting) here.add(id);
          else here.delete(id);
        }
        // In the gap between two sections the last one stays marked.
        if (here.size) setCurrent([...here]);
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const el of document.querySelectorAll("main > section:not(#projects), [data-project]")) observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return current;
}

/** Tints the browser's own bars to match the page. */
function paintBrowser() {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark() ? "#131017" : "#f4f1ec");
}

function toggleTheme() {
  const next = isDark() ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private windows can refuse storage. The toggle still works for this visit.
  }
}

const watchTheme = (notify: () => void) => {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
};
const isDark = () => document.documentElement.dataset.theme === "dark";

export function Dock() {
  const dark = useSyncExternalStore(watchTheme, isDark, () => false);
  useEffect(paintBrowser, [dark]);
  const mouseX = useMotionValue(Infinity);
  const current = useCurrent();
  const { open, scrollTo } = useShell();
  const section = (id: string) => ({
    href: `#${id}`,
    current: current.includes(id),
    onPress: () => scrollTo(id),
    mouseX,
  });

  return (
    <>
      {/* On phones, turned sideways too, the page ends above the dock, so words never run underneath it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-(--dock-space) bg-linear-to-b from-transparent to-page to-[16px] md:[@media(min-height:481px)]:hidden"
      />
      <nav
        aria-label="Main"
        className="pointer-events-none fixed bottom-[max(10px,env(safe-area-inset-bottom))] left-0 right-[var(--scrollbar,0px)] z-40 flex justify-center md:bottom-[max(16px,env(safe-area-inset-bottom))]"
      >
        <ul
          onPointerMove={(event) => event.pointerType === "mouse" && mouseX.set(event.clientX)}
          onPointerLeave={() => mouseX.set(Infinity)}
          className="pointer-events-auto flex h-[62px] items-end gap-1 rounded-[24px] border border-line bg-tile p-2 shadow-dock sm:gap-1.5 md:bg-tile/92 md:backdrop-blur-xl"
        >
          {/* The smallest phones have no room for every tile, and the top is only a flick away. */}
          <Item label="Home" {...section("home")} className="max-[359px]:hidden">
            <House />
          </Item>
          {projects.map((project) => (
            <Item
              key={project.id}
              label={project.name}
              mouseX={mouseX}
              href={`#${project.id}`}
              onPress={() => open(project.id)}
              current={current.includes(project.id)}
              bare
            >
              <Image src={project.icon} alt="" width={62} height={62} className="size-full" />
            </Item>
          ))}
          <Item label="Now" {...section("now")} className="max-md:hidden">
            <Route />
          </Item>
          <Item label="Credentials" {...section("credentials")}>
            <WalletCards />
          </Item>
          <Item label="About" {...section("about")} className="max-md:hidden">
            <UserRound />
          </Item>
          <Item label="Contact" {...section("contact")}>
            <Mail />
          </Item>
          <Divider className="max-md:hidden" />
          <Item label="GitHub" mouseX={mouseX} href={site.github} external className="max-md:hidden">
            <GitHubMark />
          </Item>
          <Item label="LinkedIn" mouseX={mouseX} href={site.linkedin} external className="max-md:hidden">
            <LinkedInMark />
          </Item>
          <Divider className="max-md:hidden" />
          <Item label="Dark mode" mouseX={mouseX} pressed={dark} onPress={toggleTheme} last>
            <Moon className="dark:hidden" />
            <Sun className="hidden dark:block" />
          </Item>
        </ul>
      </nav>
    </>
  );
}
