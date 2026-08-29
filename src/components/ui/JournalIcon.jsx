/**
 * Stand-in tile for a journal entry that has no photo yet.
 *
 * Drawn rather than photographed so an entry never falls back to an unrelated
 * stock image: each mark is about the subject, and each carries its own tint so
 * the row of pills does not read as one repeated placeholder. A real photo
 * dropped into src/assets/journal/ takes over the slot.
 */

const ICONS = {
  market: {
    tint: '#6FE3FF',
    // Candles with a trend line through them.
    paths: [
      'M4 20V10M4 12h0M8 20V6M12 20v-8M16 20V4M20 20v-6',
      'M3 16.5 8 11l4 3 5-6 3 2.5',
    ],
  },
  softball: {
    tint: '#FF9C6B',
    // A ball with its two stitch curves.
    paths: [
      'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
      'M7.2 4.8c2 2.4 2.6 4.8 2.2 7.2-.4 2.4-2 4.6-4.4 6.2',
      'M16.8 4.8c-2 2.4-2.6 4.8-2.2 7.2.4 2.4 2 4.6 4.4 6.2',
    ],
  },
  camera: {
    tint: '#CFE9FF',
    paths: [
      'M3 8.5A2.5 2.5 0 0 1 5.5 6h1.7l1.2-2h6.2l1.2 2h1.7A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-9Z',
      'M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
    ],
  },
  dna: {
    tint: '#A46BFF',
    paths: [
      'M7 3c0 4 10 6 10 10M17 3c0 4-10 6-10 10M7 21c0-4 10-6 10-10M17 21c0-4-10-6-10-10',
      'M8.5 6.5h7M8.5 17.5h7',
    ],
  },
  certificate: {
    tint: '#FFD37A',
    paths: [
      'M5 4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5v10a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 14.5v-10Z',
      'M9 7.5h6M9 11h4',
      'M9.5 16v5l2.5-1.6L14.5 21v-5',
    ],
  },
  book: {
    tint: '#8FE3B0',
    paths: [
      'M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5v-15Z',
      'M5 19.5A1.5 1.5 0 0 1 6.5 18H19v3H6.5A1.5 1.5 0 0 1 5 19.5Z',
      'M9 7.5h6',
    ],
  },
  code: {
    tint: '#89AACC',
    paths: ['M8.5 8.5 4 12l4.5 3.5', 'M15.5 8.5 20 12l-4.5 3.5', 'M13.5 5l-3 14'],
  },
  spark: {
    tint: '#D7C2FF',
    paths: [
      'M12 3.5 13.7 9l5.3 1.7-5.3 1.7L12 18l-1.7-5.6L5 10.7 10.3 9 12 3.5Z',
      'M18.5 16.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z',
    ],
  },
};

export default function JournalIcon({ name, className = '' }) {
  const icon = ICONS[name] ?? ICONS.spark;

  return (
    <span
      className={`flex items-center justify-center rounded-full border ${className}`}
      style={{
        // A wash of the mark's own colour, so the tile reads as designed
        // rather than as an empty slot.
        background: `radial-gradient(circle at 30% 25%, ${icon.tint}26, transparent 70%), hsl(var(--surface))`,
        borderColor: `${icon.tint}40`,
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width="45%"
        height="45%"
        fill="none"
        stroke={icon.tint}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {icon.paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    </span>
  );
}
