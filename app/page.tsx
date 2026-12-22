import { About } from "@/components/about/About";
import { Contact } from "@/components/contact/Contact";
import { SkipLink } from "@/components/contact/SkipLink";
import { Credentials } from "@/components/credentials/Credentials";
import { Dock } from "@/components/dock/Dock";
import { Hero, MoreTiles } from "@/components/hero/Hero";
import { CaseStudyProvider } from "@/components/projects/CaseStudyProvider";
import { Now } from "@/components/projects/Now";
import { Projects } from "@/components/projects/Projects";

export default function Home() {
  return (
    <CaseStudyProvider>
      <SkipLink />
      <main className="mx-auto flex max-w-[1312px] flex-col gap-12 min-[360px]:gap-16 px-3.5 pb-[calc(var(--dock-space)+24px)] pt-3.5 md:gap-28 md:px-6 md:pt-6">
        <Hero />
        <Projects />
        <MoreTiles />
        <Now />
        <Credentials />
        <About />
        <Contact />
      </main>
      <Dock />
    </CaseStudyProvider>
  );
}
