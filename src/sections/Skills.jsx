import { motion } from 'framer-motion';
import SectionHeader from '../components/ui/SectionHeader';
import GradientButton from '../components/ui/GradientButton';
import sections from '../sections.json';
import site from '../site.json';
import skills from '../skills.json';

/**
 * Skills matrix with the resume download.
 *
 * Half the people who open a student portfolio skim for keywords and never
 * reach a project card, so the toolbelt is grouped by the kind of problem each
 * tool solves and sits above the fold of its own section.
 *
 * The download button appears only once a file is set in site.json, so the
 * page never ships a link to a resume that is not there.
 */

const COPY = sections.skills;
const RESUME = site.resume ?? {};

export default function Skills() {
  return (
    <section id="resume" className="bg-bg py-16 md:py-24">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
        <SectionHeader
          eyebrow={COPY.eyebrow}
          lead={COPY.lead}
          italic={COPY.italic}
          subtext={COPY.subtext}
        />

        {(RESUME.file || RESUME.cvFile) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
            className="mt-8 flex flex-wrap gap-3"
          >
            {/* Two documents for two audiences: the short one for industry,
                the long one for research and academic applications. */}
            {RESUME.file && (
              <GradientButton
                variant="solid"
                href={RESUME.file}
                target="_blank"
                rel="noreferrer"
                download={RESUME.fileLabel || undefined}
              >
                {RESUME.buttonLabel || COPY.actionLabel}
                <span aria-hidden="true">↓</span>
              </GradientButton>
            )}

            {RESUME.cvFile && (
              <GradientButton
                href={RESUME.cvFile}
                target="_blank"
                rel="noreferrer"
                download={RESUME.cvFileLabel || undefined}
              >
                {RESUME.cvButtonLabel || 'Download CV'}
                <span aria-hidden="true">↓</span>
              </GradientButton>
            )}
          </motion.div>
        )}

        <div className="mt-12 md:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-stroke border border-stroke rounded-3xl overflow-hidden">
          {skills.map((group, i) => (
            <motion.div
              key={group.group}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{
                duration: 0.8,
                delay: i * 0.08,
                ease: [0.25, 0.1, 0.25, 1],
              }}
              className="bg-bg p-6 md:p-7"
            >
              <h3 className="text-xs uppercase tracking-[0.25em] text-text-primary/60">
                {group.group}
              </h3>
              <ul className="mt-5 flex flex-col gap-2.5">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-text-primary/85"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-text-primary/40"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
