"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { Project, Shot } from "@/content/projects";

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
  /** The panel's height. Screens shown whole set their own, see WholeArt. */
  className: string;
  eager?: boolean;
}) {
  if (project.art.whole) return <WholeArt id={project.id} images={project.art.images} eager={eager} />;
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

/**
 * Screens that bring their own background, so there is no panel behind them and nothing is cut off.
 * Each one takes width in step with its shape, which makes them equally tall.
 * Beside another tile (lg) the row keeps that tile's height, so their names line up.
 */
function WholeArt({ id, images, eager }: { id: string; images: Shot[]; eager: boolean }) {
  return (
    <motion.div
      layoutCrossfade={false}
      layoutId={`art-${id}`}
      className={`relative flex items-center gap-3.5 ${eager ? "md:gap-5" : "lg:h-80 lg:gap-5 lg:px-6 lg:pt-2"}`}
    >
      {images.map((image, i) => (
        <motion.div
          key={image.src}
          layoutCrossfade={false}
          layoutId={`art-${image.src}`}
          // A phone only has room for the first. The others keep a one pixel box instead of being
          // hidden, because without a box their flight never ends and the case study never closes.
          className={`overflow-hidden ${i > 0 ? "max-sm:absolute max-sm:w-px" : ""}`}
          style={{
            flex: `${image.width / image.height} 1 0%`,
            aspectRatio: `${image.width} / ${image.height}`,
            borderRadius: eager ? 20 : 16,
          }}
        >
          <Image
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            loading={eager && i === 0 ? "eager" : "lazy"}
            quality={90}
            sizes={i === 0 ? "(max-width: 639px) 96vw, 820px" : "240px"}
            // Hidden and lazy, so a phone doesn't download it either.
            className={`size-full ${i > 0 ? "max-sm:hidden" : ""}`}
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
