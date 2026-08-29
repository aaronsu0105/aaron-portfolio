import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SectionHeader from '../components/ui/SectionHeader';
import EmailGate from '../components/ui/EmailGate';
import { readUnlocked } from '../gateStorage';
import sections from '../sections.json';
import site from '../site.json';

/**
 * Ask-me-something panel: pick a situation, get the approach.
 *
 * Deliberately not a language model. Every word is written by Aaron and stored
 * in decisions.json, so the answers are his rather than plausible, and the
 * section costs nothing to run and cannot invent an opinion he does not hold.
 *
 * The answers load only after the gate opens. That keeps them out of the main
 * bundle, so a casual visitor never has them on their machine at all; it is not
 * a security boundary, and the code says so where it matters.
 */

const COPY = sections.thinking;
const GATE = site.access;

export default function Thinking() {
  const [unlocked, setUnlocked] = useState(false);
  const [decisions, setDecisions] = useState(null);
  const [index, setIndex] = useState(0);

  // localStorage is only readable in the browser, so the check happens after
  // mount rather than during render.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUnlocked(readUnlocked());
  }, []);

  useEffect(() => {
    if (!unlocked || decisions) return;
    let cancelled = false;
    import('../decisions.json').then((module) => {
      if (!cancelled) setDecisions(module.default);
    });
    return () => {
      cancelled = true;
    };
  }, [unlocked, decisions]);

  const current = decisions?.[index] ?? decisions?.[0];

  return (
    <section id="thinking" className="bg-bg py-16 md:py-24">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
        <SectionHeader
          eyebrow={COPY.eyebrow}
          lead={COPY.lead}
          italic={COPY.italic}
          subtext={COPY.subtext}
        />

        {!unlocked && <EmailGate copy={GATE} onUnlock={() => setUnlocked(true)} />}

        {unlocked && !decisions && (
          <p className="mt-12 text-sm text-text-primary/50">Opening…</p>
        )}

        {unlocked && decisions && (
          <div className="mt-12 md:mt-16 grid grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-6 lg:gap-10">
            {/* The questions read as things you might actually ask him. */}
            <ul className="flex flex-col gap-2">
              {decisions.map((item, i) => (
                <li key={item.question}>
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-current={i === index}
                    className={`w-full rounded-2xl border px-4 py-3.5 text-left text-sm transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-text-primary ${
                      i === index
                        ? 'border-text-primary/25 bg-surface text-text-primary'
                        : 'border-stroke text-text-primary/60 hover:border-text-primary/20 hover:text-text-primary/90'
                    }`}
                  >
                    <span className="mr-2 text-text-primary/35 tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {item.question}
                  </button>
                </li>
              ))}
            </ul>

            <div className="rounded-3xl border border-stroke bg-surface/40 p-6 sm:p-8 md:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.question}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  <h3 className="text-2xl md:text-3xl font-display italic leading-tight text-text-primary">
                    {current.question}
                  </h3>

                  <div className="mt-5 flex flex-col gap-4">
                    {current.answer.split('\n\n').map((paragraph, i) => (
                      <p
                        key={i}
                        className="text-sm md:text-base leading-relaxed text-text-primary/75"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {current.principles?.length > 0 && (
                    <ul className="mt-8 flex flex-col gap-2 border-t border-stroke pt-6">
                      {current.principles.map((principle) => (
                        <li
                          key={principle}
                          className="flex items-start gap-3 text-sm text-text-primary/65"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-[9px] h-1 w-4 shrink-0 rounded-full accent-gradient"
                          />
                          {principle}
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
