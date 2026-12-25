"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { Project } from "@/content/projects";

/**
 * The picture at the top of a project, shared by its tile and its case study.
 * Every image is its own shared element, so each one travels and scales
 * without being stretched by the panel around it.
 */
export function ProjectArt({
  project,
  className,
  eager = false,
}: {
  project: Project;
  className: string;
  eager?: boolean;
}) {
  return (
    <motion.div
      layoutCrossfade={false}
      layoutId={`art-${project.id}`}
      className={`relative overflow-hidden ${className}`}
      // Radius last. Once it has mounted, Motion writes the radius after everything else, so any
      // other order gives the server and the browser different style text and React complains.
      style={{ background: project.art.tint, borderRadius: 20 }}
    >
      {project.art.images.length === 0 && (
        <Image
          src={project.icon}
          alt=""
          width={120}
          height={120}
          className="absolute left-1/2 top-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-[28px] shadow-art"
        />
      )}
      {project.art.images.map((image) => (
        <motion.div
          key={image.src}
          layoutCrossfade={false}
          layoutId={`art-${image.src}`}
          className={`absolute overflow-hidden ${image.className}`}
          style={{ aspectRatio: `${image.width} / ${image.height}` }}
        >
          <Image
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            loading={eager ? "eager" : "lazy"}
            quality={90}
            sizes="(max-width: 768px) 90vw, 900px"
            className="size-full"
          />
        </motion.div>
      ))}
    </motion.div>
  );
}

/** Says a project is not finished yet. */
export function Badge({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-accent-soft px-2.5 py-1 text-[13px] font-medium leading-tight tracking-normal text-accent-text">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function Tags({ tags, className = "" }: { tags: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Built with">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full bg-well px-3 py-1 font-mono text-[13px] text-ink">
          {tag}
        </li>
      ))}
    </ul>
  );
}
