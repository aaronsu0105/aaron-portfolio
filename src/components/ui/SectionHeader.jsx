import { motion } from 'framer-motion';
import GradientButton from './GradientButton';

const reveal = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-100px' },
  transition: { duration: 1, ease: [0.25, 0.1, 0.25, 1] },
};

/**
 * The eyebrow + heading + subtext block shared by Works, Journal and
 * Explorations. `heading` takes a plain lead and an italic display word.
 */
export default function SectionHeader({
  eyebrow,
  lead,
  italic,
  subtext,
  action,
  center = false,
}) {
  return (
    <motion.div
      {...reveal}
      className={`flex flex-col gap-5 md:flex-row md:items-end md:justify-between ${
        center ? 'items-center text-center md:flex-col md:items-center' : ''
      }`}
    >
      <div className={center ? 'flex flex-col items-center' : ''}>
        <div className="flex items-center gap-3 mb-5">
          {/* A brighter rule and label: at 53% the eyebrow sank into the
              background rather than introducing the section. */}
          <span className="w-8 h-px bg-text-primary/30" />
          <span className="text-xs text-text-primary/60 uppercase tracking-[0.3em]">
            {eyebrow}
          </span>
        </div>

        <h2 className="text-4xl md:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-white">
          {lead}{' '}
          <span className="font-display italic">{italic}</span>
        </h2>

        {subtext && (
          <p className="mt-4 text-sm md:text-base text-text-primary/70 max-w-md">
            {subtext}
          </p>
        )}
      </div>

      {action && (
        <GradientButton
          href={action.href}
          className="hidden md:inline-flex shrink-0"
        >
          {action.label}
          <span aria-hidden="true">→</span>
        </GradientButton>
      )}
    </motion.div>
  );
}
