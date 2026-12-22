"use client";

import { useRef } from "react";

type Props = React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "li" | "article";
  /** Largest tilt in degrees. Bigger tiles want smaller numbers. */
  tilt?: number;
};

/** Rounded tile that tips slightly towards the cursor with a soft glow. */
export function Tile({ as: Tag = "div", tilt = 1.6, className = "", ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  function onPointerMove(event: React.PointerEvent) {
    const el = ref.current;
    if (!el || event.pointerType !== "mouse") return;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--rx", `${(0.5 - y) * tilt}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * tilt}deg`);
  }

  function onPointerLeave() {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  }

  return (
    <Tag
      ref={ref as React.Ref<never>}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`tilt rounded-tile shadow-tile ${className}`}
      {...rest}
    />
  );
}

/** Wraps a tile so the entrance and the tilt don't fight over transform. */
export function Rise({
  order,
  className = "",
  children,
}: {
  order: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`rise ${className}`} style={{ "--i": order } as React.CSSProperties}>
      {children}
    </div>
  );
}
