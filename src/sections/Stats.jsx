import { motion } from 'framer-motion';
import site from '../site.json';

const STATS = site.stats;

export default function Stats() {
  return (
    <section className="bg-bg py-16 md:py-24">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 md:gap-6 border-y border-stroke py-12 md:py-16">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{
                duration: 0.9,
                delay: i * 0.1,
                ease: [0.25, 0.1, 0.25, 1],
              }}
              className="flex flex-col items-center text-center"
            >
              <span className="text-5xl md:text-6xl lg:text-7xl font-display italic text-text-primary leading-none">
                {stat.value}
              </span>
              <span className="mt-4 text-xs uppercase tracking-[0.3em] text-muted">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
