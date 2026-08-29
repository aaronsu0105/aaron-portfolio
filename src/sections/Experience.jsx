import { motion } from 'framer-motion';
import SectionHeader from '../components/ui/SectionHeader';
import timeline from '../timeline.json';
import site from '../site.json';

export default function Experience() {
  return (
    <section id="experience" className="bg-bg py-16 md:py-24">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
        <SectionHeader
          eyebrow={site.experience.eyebrow}
          lead={site.experience.lead}
          italic={site.experience.italic}
          subtext={site.experience.subtext}
        />

        <ol className="mt-12 md:mt-16 border-t border-stroke">
          {timeline.map((event, i) => (
            <motion.li
              key={event.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{
                duration: 0.8,
                delay: i * 0.06,
                ease: [0.25, 0.1, 0.25, 1],
              }}
              className="group grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-8 border-b border-stroke py-6 md:py-8 transition-colors duration-300 hover:bg-surface/40"
            >
              <span className="md:col-span-3 text-xs uppercase tracking-[0.2em] text-muted pt-1">
                {event.date}
              </span>
              <h3 className="md:col-span-4 text-lg md:text-xl text-text-primary">
                {event.title}
              </h3>
              <p className="md:col-span-5 text-sm text-muted leading-relaxed">
                {event.description}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
