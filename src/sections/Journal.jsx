import { motion } from 'framer-motion';
import SectionHeader from '../components/ui/SectionHeader';
import sidequests from '../sidequests.json';
import sections from '../sections.json';
import { journalImages } from '../media';
import JournalIcon from '../components/ui/JournalIcon';
import { iconForEntry } from '../journalIcons';

// A real photo wins; without one the entry gets a drawn mark chosen from
// its own title, rather than an unrelated stock photo.

const ENTRIES = sidequests.map((quest, i) => ({
  id: quest.id ?? i,
  title: quest.title,
  description: quest.description,
  category: quest.tags?.[0]?.name ?? 'Note',
  topic: quest.tags?.[1]?.name ?? '',
  image: journalImages[i] ?? null,
  icon: iconForEntry(quest),
}));

export default function Journal() {
  return (
    <section id="journal" className="bg-bg py-16 md:py-24">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
        <SectionHeader
          eyebrow={sections.journal.eyebrow}
          lead={sections.journal.lead}
          italic={sections.journal.italic}
          subtext={sections.journal.subtext}
        />

        <div className="mt-12 md:mt-16 flex flex-col gap-4">
          {ENTRIES.map((entry, i) => (
            <motion.article
              key={entry.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{
                duration: 0.9,
                delay: i * 0.08,
                ease: [0.25, 0.1, 0.25, 1],
              }}
              className="group flex items-center gap-4 sm:gap-6 p-4 rounded-[40px] sm:rounded-full border border-stroke bg-surface/30 hover:bg-surface transition-colors duration-300"
            >
              {entry.image ? (
                <img
                  src={entry.image}
                  alt={entry.title}
                  loading="lazy"
                  className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-full object-cover"
                />
              ) : (
                <JournalIcon
                  name={entry.icon}
                  className="h-16 w-16 sm:h-20 sm:w-20 shrink-0"
                />
              )}

              <div className="min-w-0 flex-1">
                <h3 className="text-base sm:text-lg text-text-primary truncate">
                  {entry.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-muted line-clamp-2">
                  {entry.description}
                </p>
              </div>

              <div className="hidden md:flex shrink-0 flex-col items-end gap-1 pr-4 text-right">
                <span className="text-xs uppercase tracking-[0.2em] text-muted">
                  {entry.category}
                </span>
                {entry.topic && (
                  <span className="text-xs text-muted/60">{entry.topic}</span>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
