import { FileText, Mail } from "lucide-react";
import { CopyEmail } from "@/components/contact/CopyEmail";
import { DnaCode } from "@/components/contact/DnaCode";
import { GitHubMark, LinkedInMark } from "@/components/ui/icons";
import { contact } from "@/content/about";
import { site } from "@/content/site";

export function Contact() {
  const link = "pill max-[359px]:px-2 max-sm:justify-center bg-inverse-ink/10 text-inverse-ink hover:bg-inverse-ink/16";
  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="outline-none">
      {/* Not a tilting Tile on purpose: the DNA is the only thing that moves here. */}
      <div className="rounded-tile bg-inverse p-6 text-inverse-ink shadow-tile md:p-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_326px] lg:items-center lg:gap-10">
          <div>
            <h2
              id="contact-title"
              className="text-4xl font-medium leading-[1.04] tracking-[-0.03em] text-balance md:text-5xl lg:text-6xl"
            >
              {contact.heading}
            </h2>
            <p className="mt-4 text-[17px] text-inverse-muted">{contact.body}</p>
            <div className="mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center md:mt-10 xl:[&_.pill]:px-4">
              <a
                href={`mailto:${site.email}`}
                className="pill max-[359px]:px-2 col-span-2 bg-accent text-white max-sm:justify-center"
              >
                <Mail aria-hidden="true" className="size-[18px] shrink-0" />
                {site.email}
              </a>
              <CopyEmail className={site.resume ? "" : "max-sm:col-span-2"} />
              <a href={site.github} target="_blank" rel="noreferrer" className={link}>
                <GitHubMark className="size-[18px] shrink-0" />
                GitHub
              </a>
              <a href={site.linkedin} target="_blank" rel="noreferrer" className={link}>
                <LinkedInMark className="size-[18px] shrink-0" />
                LinkedIn
              </a>
              {site.resume && (
                <a href={site.resume} target="_blank" className={link}>
                  <FileText aria-hidden="true" className="size-[18px] shrink-0" />
                  {contact.resume}
                </a>
              )}
            </div>
          </div>
          <div className="mx-auto w-full max-w-[360px]">
            <DnaCode />
          </div>
        </div>
      </div>
    </section>
  );
}
