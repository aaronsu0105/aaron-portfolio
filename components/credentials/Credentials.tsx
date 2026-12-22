import { Section } from "@/components/ui/Section";
import { Tile } from "@/components/ui/Tile";
import { credentials, credentialsCopy as copy } from "@/content/credentials";

export function Credentials() {
  return (
    <Section id="credentials" title={copy.title} intro={copy.intro}>
      <ul className="grid gap-3.5 md:grid-cols-2">
        {credentials.map((credential) => (
          <Tile as="li" key={credential.id} tilt={1} className="flex flex-col bg-tile p-6 md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-medium leading-tight tracking-tight text-balance">{credential.name}</h3>
                <p className="mt-1 text-muted">{credential.line}</p>
              </div>
              <Cells perSide={credential.id === "life-insurance" ? 2 : 4} />
            </div>
            <p className="mt-4 max-w-[48ch] leading-relaxed text-pretty text-muted">
              {credential.covers} {credential.helps}
            </p>
            {credential.status && (
              <p className="mt-auto pt-4 font-mono text-[13px] text-accent-text">
                <span className="sr-only">{copy.status}: </span>
                {credential.status}
              </p>
            )}
          </Tile>
        ))}
      </ul>
    </Section>
  );
}

/** Four cells for the four areas of insurance, many small ones for a fund. Never moves. */
function Cells({ perSide }: { perSide: number }) {
  const gap = 12 / perSide / 2;
  const size = (40 - gap * (perSide - 1)) / perSide;
  const fills = ["var(--stain-1)", "var(--stain-2)", "var(--stain-3)"];
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" className="shrink-0" aria-hidden="true">
      {Array.from({ length: perSide ** 2 }, (_, i) => {
        const col = i % perSide;
        const row = Math.floor(i / perSide);
        return (
          <rect
            key={i}
            x={col * (size + gap)}
            y={row * (size + gap)}
            width={size}
            height={size}
            rx={size / 4}
            fill={fills[Math.round(((col + row) / (2 * perSide - 2)) * 2)]}
          />
        );
      })}
    </svg>
  );
}
