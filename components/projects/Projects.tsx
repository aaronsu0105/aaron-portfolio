"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { projects, projectsIntro } from "@/content/projects";
import { Badge, ProjectArt, Tags } from "@/components/projects/ProjectArt";
import { Tile } from "@/components/ui/Tile";
import { useShell } from "@/components/projects/CaseStudyProvider";

/** Wide, narrow, then full width for a third. Repeats from there. */
const spans = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-12"];

export function Projects() {
  const { open, openId, lastId } = useShell();

  return (
    <section id="projects" tabIndex={-1} aria-labelledby="projects-title" className="outline-none">
      <h2 id="projects-title" className="text-3xl font-medium tracking-tight md:text-4xl">
        {projectsIntro.title}
      </h2>
      <p className="mt-2 text-[17px] text-balance text-muted lg:hidden">{projectsIntro.short}</p>
      <div className="mt-5 grid gap-3.5 lg:grid-cols-12">
        {projects.map((project, i) => {
          // A full width tile has room for its words beside the picture.
          const wide = i % spans.length === 2;
          return (
            <div
              key={project.id}
              className={`relative ${spans[i % spans.length]} ${lastId === project.id ? "z-10" : ""}`}
            >
              <Tile as="article" tilt={1.1} className="group h-full">
                <motion.div
                  layoutCrossfade={false}
                  layoutId={`card-${project.id}`}
                  className="absolute inset-0 bg-tile"
                  style={{ borderRadius: 28 }}
                />
                <div
                  className={`relative flex h-full flex-col p-2.5 ${wide ? "lg:grid lg:grid-cols-[1.45fr_1fr]" : ""}`}
                >
                  <ProjectArt project={project} className={`h-60 sm:h-80 ${wide ? "lg:h-[380px]" : ""}`} />
                  {/* Steps aside while the case study is open, and comes back once the card has landed. */}
                  <div
                    className={`flex flex-1 flex-col gap-4 p-4 pt-5 transition-opacity md:p-6 ${
                      openId === project.id ? "opacity-0 duration-100" : "opacity-100 delay-200 duration-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <Image
                          src={project.icon}
                          alt=""
                          width={48}
                          height={48}
                          className="size-12 rounded-[14px] border border-line"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <h3 className="text-2xl font-medium leading-tight tracking-tight">{project.name}</h3>
                            {project.badge && <Badge>{project.badge}</Badge>}
                          </div>
                          <p className="text-muted">{project.kind}</p>
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className="grid size-11 shrink-0 place-items-center rounded-full border border-line transition-colors duration-200 group-hover:border-transparent group-hover:bg-inverse group-hover:text-inverse-ink"
                      >
                        <ArrowUpRight className="size-5" />
                      </span>
                    </div>
                    <p className="max-w-[54ch] text-[17px] leading-relaxed text-pretty text-muted">{project.summary}</p>
                    <div className="mt-auto flex flex-col gap-3 pt-1">
                      <Tags tags={project.tags} />
                      <p className="font-mono text-[13px] text-accent-text">{project.status}</p>
                    </div>
                  </div>
                </div>
                {/* The whole tile is the click target. */}
                <button
                  type="button"
                  data-project={project.id}
                  onClick={() => open(project.id)}
                  aria-haspopup="dialog"
                  aria-label={`${project.name}, ${project.badge ? `${project.badge.toLowerCase()}, ` : ""}open the case study`}
                  className="absolute inset-0 z-10 rounded-tile"
                />
              </Tile>
            </div>
          );
        })}
      </div>
    </section>
  );
}
