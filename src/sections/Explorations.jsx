import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import GradientButton from '../components/ui/GradientButton';
import GenerativeTile from '../components/ui/GenerativeTile';
import sections from '../sections.json';
import gallery from '../gallery.json';

gsap.registerPlugin(ScrollTrigger);

const COPY = sections.explorations;

// Alternating tilt so the columns read as a pinned-up wall rather than a grid.
const ROTATIONS = [-4, 3, -2, 5, -3, 2];

const ITEMS = gallery.map((tile, i) => ({
  ...tile,
  seed: i + 1,
  rotation: ROTATIONS[i % ROTATIONS.length],
}));

const COLUMNS = [ITEMS.filter((_, i) => i % 2 === 0), ITEMS.filter((_, i) => i % 2 === 1)];

// The section has to be tall enough for the columns to travel through it, so
// its height follows the image count instead of being pinned at 300vh.
const ROWS = Math.ceil(ITEMS.length / 2);
const SECTION_VH = Math.max(300, ROWS * 100);

export default function Explorations() {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const columnRefs = useRef([]);
  const [lightbox, setLightbox] = useState(null);
  const [hovered, setHovered] = useState(null);

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const ctx = gsap.context(() => {
      // The centre block is pinned with CSS `sticky` rather than ScrollTrigger's
      // pin: pinning writes the measured width/height inline, and those values
      // go stale on viewport resize, leaving the block narrow and stuck to the
      // left. Sticky re-centres itself at every width for free.

      // Columns drift at different rates as the tall section scrolls past.
      columnRefs.current.forEach((column, i) => {
        if (!column) return;
        gsap.fromTo(
          column,
          { y: i === 0 ? 120 : -60 },
          {
            y: i === 0 ? -240 : -420,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (e) => e.key === 'Escape' && setLightbox(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  return (
    <section
      id="explorations"
      ref={sectionRef}
      className="relative bg-bg"
      style={{ minHeight: `${SECTION_VH}vh` }}
    >
      <div
        ref={contentRef}
        className="sticky top-0 z-10 h-screen w-full flex flex-col items-center justify-center text-center px-6 pointer-events-none"
      >
        <div className="flex items-center gap-3 mb-5">
          <span className="w-8 h-px bg-text-primary/30" />
          <span className="text-xs text-text-primary/60 uppercase tracking-[0.3em]">
            {COPY.eyebrow}
          </span>
        </div>
        <h2
          className="text-4xl md:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-white"
          style={{ textShadow: '0 2px 20px rgba(4,6,14,0.9)' }}
        >
          {COPY.lead} <span className="font-display italic">{COPY.italic}</span>
        </h2>
        <p
          className="mt-4 text-sm md:text-base text-text-primary/75 max-w-md"
          style={{ textShadow: '0 1px 12px rgba(4,6,14,0.9)' }}
        >
          {COPY.subtext}
        </p>
        <div className="mt-8 pointer-events-auto">
          <GradientButton href="#contact">
            {COPY.actionLabel}
            <span aria-hidden="true">↗</span>
          </GradientButton>
        </div>
      </div>

      <div className="absolute inset-0 z-20 flex justify-center pt-[20vh] pb-[20vh] pointer-events-none">
        <div className="grid w-full max-w-[1400px] grid-cols-2 gap-12 md:gap-40 px-6">
          {COLUMNS.map((column, columnIndex) => (
            <div
              key={columnIndex}
              ref={(el) => {
                columnRefs.current[columnIndex] = el;
              }}
              // items-center keeps the max-w-[320px] tiles centred inside their
              // grid column; without it they hug the left edge and the whole
              // gallery reads as shifted off-centre.
              className="flex flex-col items-center gap-12 md:gap-24"
            >
              {column.map((item) => (
                <button
                  type="button"
                  key={item.title}
                  onClick={() => setLightbox(item)}
                  onMouseEnter={() => setHovered(item.title)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(item.title)}
                  onBlur={() => setHovered(null)}
                  aria-label={item.title}
                  style={{ transform: `rotate(${item.rotation}deg)` }}
                  className="group pointer-events-auto relative w-full max-w-[320px] aspect-square overflow-hidden rounded-2xl border border-stroke bg-surface p-4 transition-transform duration-500 hover:!rotate-0 hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-text-primary"
                >
                  <GenerativeTile
                    kind={item.kind}
                    seed={item.seed}
                    active={hovered === item.title}
                  />
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-bg via-bg/85 to-transparent px-4 pb-3 pt-8 text-left">
                    <span className="text-xs uppercase tracking-[0.2em] text-text-primary/75">
                      {item.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-xs text-text-primary/40 transition-opacity duration-300 group-hover:opacity-100 opacity-0"
                    >
                      open
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[999] flex items-center justify-center bg-bg/90 backdrop-blur-xl p-6 cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-xl cursor-default rounded-3xl border border-stroke bg-surface p-5 sm:p-7"
            >
              <div className="aspect-square w-full rounded-2xl bg-bg p-4">
                <GenerativeTile kind={lightbox.kind} seed={lightbox.seed} active />
              </div>
              <h3 className="mt-6 text-2xl font-display italic text-text-primary">
                {lightbox.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-primary/70">
                {lightbox.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
