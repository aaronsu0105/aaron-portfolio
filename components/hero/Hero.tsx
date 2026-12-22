"use client";

import Image from "next/image";
import { ArrowDown, ArrowUpRight, FileText, HeartPulse, Hospital, Mail, Microscope } from "lucide-react";
import { hero, nowBuilding, wantInto } from "@/content/hero";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { useShell } from "@/components/projects/CaseStudyProvider";
import { NodeGraph } from "@/components/skills/NodeGraph";
import { Rise, Tile } from "@/components/ui/Tile";
import { useOnScreen } from "@/components/ui/useOnScreen";
import { Location } from "./Location";
import styles from "./hero.module.css";

const photoSize =
  "size-16 shrink-0 rounded-[18px] min-[360px]:size-20 min-[360px]:rounded-[22px] md:size-24 md:rounded-[26px]";
/** At 320px both buttons fit on one line without their icons. */
const buttonIcon = "size-[18px] max-[359px]:hidden";

function Photo() {
  if (!hero.photo) return null;
  return (
    <Image
      src={hero.photo}
      alt={site.name}
      width={192}
      height={192}
      preload
      className={`${photoSize} object-cover shadow-art`}
    />
  );
}

function Headline() {
  const { ref } = useOnScreen<HTMLHeadingElement>();
  return (
    <div className="@container">
      <h1 ref={ref} className={`font-medium leading-[1.04] tracking-[-0.035em] ${styles.headline}`}>
        <span className="block text-balance">{hero.headline} </span>
        <span className="block text-balance">{hero.headlineNext}</span>
      </h1>
    </div>
  );
}

function Intro() {
  const { scrollTo } = useShell();
  return (
    <Tile
      tilt={0.8}
      className="flex h-full flex-col justify-between gap-4 bg-tile p-4 min-[360px]:gap-5 min-[360px]:p-5 md:gap-8 md:p-10 md:[@media(max-height:480px)]:gap-5 md:[@media(max-height:480px)]:p-6"
    >
      <div className="flex items-center gap-4 md:gap-5">
        <Photo />
        <div>
          <p className="text-2xl font-medium leading-tight tracking-tight">{site.name}</p>
          <p className="text-base leading-snug text-balance text-muted md:text-[17px]">{hero.role}</p>
        </div>
      </div>
      <Headline />
      <div className="flex flex-col gap-4 min-[360px]:gap-5 ">
        <p className="max-w-[40ch] text-base leading-snug text-balance text-muted min-[360px]:text-[17px] md:text-xl">
          {hero.focus}
        </p>
        <div className="grid grid-cols-2 gap-2.5 max-sm:[&_.pill]:justify-center sm:flex sm:flex-wrap">
          <a
            href="#projects"
            onClick={(event) => {
              event.preventDefault();
              scrollTo("projects");
            }}
            className={`pill pill-dark ${site.resume ? "max-sm:col-span-2" : ""}`}
          >
            {hero.projectsButton}
            <ArrowDown aria-hidden="true" className={buttonIcon} />
          </a>
          <a href={`mailto:${site.email}`} className="pill pill-light">
            <Mail aria-hidden="true" className={buttonIcon} />
            {hero.emailButton}
          </a>
          {site.resume && (
            <a href={site.resume} target="_blank" className="pill pill-light">
              <FileText aria-hidden="true" className={buttonIcon} />
              {hero.resumeButton}
            </a>
          )}
        </div>
      </div>
    </Tile>
  );
}

function Status() {
  return (
    <Tile
      className="flex h-full items-center gap-3 bg-accent px-4 py-4 text-white min-[360px]:gap-4 min-[360px]:px-6 min-[360px]:py-5 md:px-10 md:py-8 lg:min-h-44 lg:flex-col lg:items-start lg:justify-between lg:p-6"
      style={{ "--tile-glow": "rgb(255 255 255 / 0.12)" } as React.CSSProperties}
    >
      <span aria-hidden="true" className="relative size-3 shrink-0">
        <span className="ping absolute inset-0 rounded-full bg-white" />
        <span className="absolute inset-0 rounded-full bg-white" />
      </span>
      <p className="text-[17px] font-medium leading-[1.12] tracking-tight text-balance min-[372px]:text-xl md:text-[26px]">
        {hero.status}
      </p>
    </Tile>
  );
}

function Graph() {
  return (
    <Tile tilt={0.8} className="h-full bg-tile p-5 md:p-6">
      <NodeGraph />
    </Tile>
  );
}

function NowBuilding() {
  const { open } = useShell();
  const building = projects.find((p) => p.id === nowBuilding.project)!;
  return (
    <Tile className="group flex h-full min-h-44 flex-col justify-between bg-tile p-5 md:p-6">
      <div className="flex items-start justify-between">
        <p className="text-muted">{nowBuilding.heading}</p>
        <Image src={building.icon} alt="" width={44} height={44} className="size-11 rounded-[13px]" />
      </div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-medium leading-tight tracking-tight">{nowBuilding.title}</h2>
          <p className="text-muted">{nowBuilding.detail}</p>
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="mb-1 size-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </div>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${nowBuilding.title}, open the ${building.name} case study`}
        onClick={() => open(building.id)}
        className="absolute inset-0 z-10 rounded-tile"
      />
    </Tile>
  );
}

const wantIcons = { tech: HeartPulse, hospital: Hospital, research: Microscope };

function Want() {
  return (
    <Tile className="flex h-full min-h-44 flex-col justify-between gap-4 bg-tile p-5 md:p-6">
      <h2 className="text-muted">{wantInto.heading}</h2>
      <ul className="flex flex-col gap-2">
        {wantInto.items.map(({ label, icon }) => {
          const Icon = wantIcons[icon];
          return (
            <li key={label} className="flex items-center gap-2.5 font-medium leading-snug xl:text-[17px]">
              <Icon aria-hidden="true" className="size-[18px] shrink-0 text-accent-text" />
              {label}
            </li>
          );
        })}
      </ul>
    </Tile>
  );
}

/**
 * The dashboard. On phones and tablets it is just the intro and the co-op
 * tile, so the projects come next. The rest follows in MoreTiles.
 */
export function Hero() {
  return (
    <section
      id="home"
      tabIndex={-1}
      aria-label="Introduction"
      className="grid gap-3.5 outline-none lg:min-h-[min(780px,calc(100svh-120px))] lg:grid-cols-12 lg:grid-rows-[1fr_auto]"
    >
      <Rise order={0} className="lg:col-span-7">
        <Intro />
      </Rise>
      <Rise order={1} className="hidden lg:col-span-5 lg:block">
        <Graph />
      </Rise>
      <Rise order={2} className="lg:col-span-3">
        <Status />
      </Rise>
      <Rise order={3} className="hidden lg:col-span-4 lg:block">
        <NowBuilding />
      </Rise>
      <Rise order={4} className="hidden lg:col-span-3 lg:block">
        <Want />
      </Rise>
      <Rise order={5} className="hidden lg:col-span-2 lg:block">
        <Location />
      </Rise>
    </section>
  );
}

/** The rest of the dashboard, below the projects on small screens. */
export function MoreTiles() {
  return (
    <section id="more" aria-label="More about me" className="grid grid-cols-2 gap-3.5 lg:hidden">
      <div className="col-span-2">
        <Graph />
      </div>
      <div className="col-span-2">
        <NowBuilding />
      </div>
      <Want />
      <Location />
    </section>
  );
}
