import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import site from '../../site.json';

/**
 * Jump anywhere with Cmd/Ctrl+K.
 *
 * Sections come from the same nav config as the header, so adding a nav entry
 * adds it here too. Actions (email, GitHub, LinkedIn, resume) come from the
 * socials and resume blocks, so nothing is duplicated in two places.
 */

function buildCommands() {
  const sections = site.nav.map((item) => ({
    id: `section:${item.href}`,
    label: item.label,
    hint: 'Section',
    run: () =>
      document
        .querySelector(item.href)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  }));

  const links = (site.socials ?? []).map((social) => ({
    id: `social:${social.label}`,
    label: social.label,
    hint: social.href.startsWith('mailto:') ? 'Email' : 'Opens a new tab',
    run: () => {
      if (social.href.startsWith('mailto:')) window.location.href = social.href;
      else window.open(social.href, '_blank', 'noreferrer');
    },
  }));

  const documents = [
    { file: site.resume?.file, label: site.resume?.buttonLabel || 'Download resume' },
    { file: site.resume?.cvFile, label: site.resume?.cvButtonLabel || 'Download CV' },
  ]
    .filter((document) => document.file)
    .map((document) => ({
      id: `document:${document.file}`,
      label: document.label,
      hint: 'PDF',
      run: () => window.open(document.file, '_blank', 'noreferrer'),
    }));

  return [...sections, ...links, ...documents];
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);

  const commands = useMemo(() => buildCommands(), []);
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return commands;
    return commands.filter((command) =>
      command.label.toLowerCase().includes(needle)
    );
  }, [commands, query]);

  useEffect(() => {
    const onKey = (event) => {
      const key = event.key.toLowerCase();

      if ((event.metaKey || event.ctrlKey) && key === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
        setQuery('');
        setCursor(0);
        return;
      }

      if (!open) return;

      if (event.key === 'Escape') setOpen(false);
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setCursor((value) => value + 1);
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setCursor((value) => value - 1);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Wrap rather than clamp, so holding an arrow key cycles the list.
  const active = matches.length
    ? ((cursor % matches.length) + matches.length) % matches.length
    : 0;

  const run = (command) => {
    setOpen(false);
    // Let the overlay unmount before scrolling, or the smooth scroll fights
    // the body scroll lock.
    window.setTimeout(() => command.run(), 10);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[900] flex items-start justify-center bg-bg/80 p-4 pt-[18vh] backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] }}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Jump to"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-stroke bg-surface shadow-2xl shadow-black/40"
          >
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setCursor(0);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && matches[active]) {
                  event.preventDefault();
                  run(matches[active]);
                }
              }}
              placeholder="Jump to a section, or open a link"
              className="w-full border-b border-stroke bg-transparent px-5 py-4 text-sm text-text-primary placeholder:text-text-primary/35 outline-none"
            />

            <ul className="max-h-72 overflow-y-auto py-2">
              {matches.length === 0 && (
                <li className="px-5 py-3 text-sm text-text-primary/40">
                  Nothing matches that.
                </li>
              )}
              {matches.map((command, i) => (
                <li key={command.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setCursor(i)}
                    onClick={() => run(command)}
                    className={`flex w-full items-center justify-between gap-4 px-5 py-2.5 text-left text-sm transition-colors ${
                      i === active
                        ? 'bg-text-primary/10 text-text-primary'
                        : 'text-text-primary/70'
                    }`}
                  >
                    {command.label}
                    <span className="text-[11px] uppercase tracking-[0.2em] text-text-primary/30">
                      {command.hint}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <p className="border-t border-stroke px-5 py-2.5 text-[11px] text-text-primary/35">
              Enter to go, arrows to move, Esc to close
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
