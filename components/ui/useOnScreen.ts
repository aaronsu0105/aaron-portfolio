"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Marks an element with data-offscreen while it is out of view, which pauses
 * its CSS animations (see globals.css). `seen` turns true the first time it
 * shows and stays true, for things that should play once on arrival.
 */
export function useOnScreen<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        el.toggleAttribute("data-offscreen", !entry.isIntersecting);
        if (entry.intersectionRatio >= threshold) setSeen(true);
      },
      { threshold: [0, threshold] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, seen };
}
