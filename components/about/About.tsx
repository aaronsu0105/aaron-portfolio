import { Section } from "@/components/ui/Section";
import { Tile } from "@/components/ui/Tile";
import { about } from "@/content/about";

export function About() {
  return (
    <Section id="about" title="About">
      <div className="grid gap-3.5 lg:grid-cols-12">
        <Tile tilt={0.8} className="flex flex-col justify-between gap-5 bg-tile p-6 md:gap-8 md:p-10 lg:col-span-8">
          <p className="max-w-[26ch] text-2xl font-medium leading-tight tracking-tight text-balance md:text-[34px]">
            {about.lead}
          </p>
          <div className="grid gap-4 text-[17px] leading-relaxed text-pretty text-muted md:grid-cols-2 md:gap-8">
            {about.body.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </Tile>
        <Tile className="bg-tile p-6 md:p-8 lg:col-span-4">
          <h3 className="text-xl font-medium tracking-tight">{about.toolsTitle}</h3>
          <dl className="mt-4 flex flex-col gap-4 md:max-lg:grid md:max-lg:grid-cols-[auto_auto_1fr] md:max-lg:gap-8">
            {about.tools.map((group) => (
              <div key={group.group}>
                <dt className="mb-2 text-[16px] text-muted">{group.group}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span key={item} className="whitespace-nowrap rounded-full bg-well px-3 py-1 font-mono text-[13px]">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Tile>
      </div>
    </Section>
  );
}
