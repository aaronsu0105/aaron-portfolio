import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GradientButton from './GradientButton';

/**
 * Detail panel for a Selected Work card.
 *
 * The grid stays a grid: cards carry a title and one line of context, and
 * anything longer — the write-up, the stack, the year — lives here, opened on
 * click. That keeps long copy from stretching a block and breaking the row it
 * sits in.
 *
 * A project holding several images opens as a binder: one large plate with a
 * thumbnail strip beneath it, navigable by click or arrow key.
 */

function Panel({ card, onClose }) {
  const panelRef = useRef(null);
  // Mounted fresh per project (see the key below), so this always starts on
  // the cover without needing an effect to reset it.
  const [shown, setShown] = useState(0);

  const images = card.images?.length ? card.images : [{ src: card.image }];
  const total = images.length;
  const external = card.href?.startsWith('http');

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (total > 1 && event.key === 'ArrowRight') {
        setShown((i) => (i + 1) % total);
      }
      if (total > 1 && event.key === 'ArrowLeft') {
        setShown((i) => (i - 1 + total) % total);
      }
    };
    window.addEventListener('keydown', onKey);

    // The page behind must not scroll while the panel is up.
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    panelRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose, total]);

  return (
    <motion.div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={card.title}
      tabIndex={-1}
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.98 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      onClick={(event) => event.stopPropagation()}
      className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl border border-stroke bg-surface outline-none"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-stroke bg-bg/70 text-muted backdrop-blur-md transition-colors duration-200 hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-text-primary"
      >
        &times;
      </button>

      <div className="relative bg-bg">
        {/* contain, so a portrait plate is never cropped by the panel. */}
        <img
          src={images[shown]?.src}
          alt={
            total > 1
              ? `${card.title}, image ${shown + 1} of ${total}`
              : card.title
          }
          className="max-h-[46vh] w-full object-contain"
        />

        {total > 1 && (
          <>
            <span className="absolute left-4 top-4 rounded-full border border-stroke bg-bg/70 px-2.5 py-1 text-[11px] tabular-nums text-muted backdrop-blur-md">
              {shown + 1} / {total}
            </span>

            <button
              type="button"
              onClick={() => setShown((i) => (i - 1 + total) % total)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-stroke bg-bg/70 text-lg text-muted backdrop-blur-md transition-colors hover:text-text-primary"
            >
              &lsaquo;
            </button>
            <button
              type="button"
              onClick={() => setShown((i) => (i + 1) % total)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-stroke bg-bg/70 text-lg text-muted backdrop-blur-md transition-colors hover:text-text-primary"
            >
              &rsaquo;
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="flex gap-2 overflow-x-auto border-b border-stroke px-4 py-3 sm:px-6">
          {images.map((image, i) => (
            <button
              key={image.src}
              type="button"
              onClick={() => setShown(i)}
              aria-label={`Image ${i + 1}`}
              aria-current={i === shown}
              className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition-opacity ${
                i === shown
                  ? 'border-text-primary/60 opacity-100'
                  : 'border-stroke opacity-50 hover:opacity-90'
              }`}
            >
              <img
                src={image.src}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <div className="p-6 sm:p-8 md:p-10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.2em] text-muted">
          {card.year && <span>{card.year}</span>}
          {card.year && card.role && <span aria-hidden="true">·</span>}
          {card.role && <span>{card.role}</span>}
        </div>

        <h3 className="mt-3 text-3xl md:text-4xl font-display italic leading-tight text-text-primary">
          {card.title}
        </h3>

        {card.meta && <p className="mt-2 text-sm text-muted">{card.meta}</p>}

        {card.description && (
          <div className="mt-6 flex flex-col gap-4">
            {card.description.split('\n\n').map((paragraph, i) => (
              <p
                key={i}
                className="text-sm md:text-base leading-relaxed text-muted"
              >
                {paragraph}
              </p>
            ))}
          </div>
        )}

        {card.tags?.length > 0 && (
          <ul className="mt-7 flex flex-wrap gap-2">
            {card.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-stroke px-3 py-1 text-xs text-muted"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        {card.href && (
          <div className="mt-8">
            <GradientButton
              href={card.href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noreferrer' : undefined}
              onClick={external ? undefined : onClose}
            >
              {card.linkLabel || 'Open'}
              <span aria-hidden="true">↗</span>
            </GradientButton>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function ProjectDetail({ card, onClose }) {
  return (
    <AnimatePresence>
      {card && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[500] flex items-center justify-center bg-bg/85 backdrop-blur-xl p-4 sm:p-6"
        >
          <Panel key={card.image} card={card} onClose={onClose} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
