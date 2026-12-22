/** Renders text, with any [PLACEHOLDER: ...] parts marked so they stand out. */
export function Copy({ children }: { children: string }) {
  return children.split(/(\[PLACEHOLDER[^\]]*\])/g).map((part, i) =>
    part.startsWith("[PLACEHOLDER") ? (
      <mark
        key={i}
        className="rounded-md bg-accent-soft box-decoration-clone px-1.5 py-0.5 font-mono text-[0.86em] text-accent-text"
      >
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
