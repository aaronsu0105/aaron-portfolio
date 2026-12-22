"use client";

import { useShell } from "@/components/projects/CaseStudyProvider";

export function SkipLink() {
  const { scrollTo } = useShell();
  return (
    <a
      href="#projects"
      onClick={(event) => {
        event.preventDefault();
        scrollTo("projects");
      }}
      className="pill pill-dark fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0"
    >
      Skip to projects
    </a>
  );
}
