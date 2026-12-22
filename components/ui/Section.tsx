/** A page section with its heading. `id` is what the dock and links scroll to. */
export function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="outline-none">
      <h2 id={`${id}-title`} className="text-3xl font-medium tracking-tight text-balance md:text-4xl">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-[52ch] text-[17px] leading-relaxed text-pretty text-muted">{intro}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}
