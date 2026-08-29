import { useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeader from '../components/ui/SectionHeader';
import ProjectDetail from '../components/ui/ProjectDetail';
import projects from '../projects.json';
import sections from '../sections.json';
import site from '../site.json';
import { workProjects, titleFromImage } from '../media';
import { buildRows, blockRatio } from '../workLayout';

/**
 * Justified bento grid. Every block is sized from its own photo: within a row,
 * widths are proportional to the images' real aspect ratios, so the blocks land
 * at a common height, the row fills the width exactly, and each photo fits its
 * block edge to edge — no cropping, no zooming, no letterbox padding.
 *
 * Dimensions are read from the image files at build time by
 * plugins/image-manifest.js, so the layout is correct on first paint rather
 * than settling once images load.
 *
 * Card copy comes from src/projects.json, matched by position. A card shows
 * only a title and one line of context; anything longer — the write-up, stack
 * and year — opens in a detail panel, so long copy can never stretch a block
 * and break the row it sits in. Extra images beyond that list still render,
 * titled from their filename.
 */

const WORK_ACTION_HREF =
  site.socials?.find((social) => social.icon === 'github')?.href ?? '#work';

const CARDS = workProjects().map((project, i) => {
  const entry = projects[i];
  const [cover, ...rest] = project.images;
  // The block is sized from the cover; the others live inside the project.
  const { ratio, exact } = blockRatio(cover.size);
  return {
    // Everything in projects.json rides along, so adding a field there needs
    // no change here.
    ...entry,
    images: project.images,
    image: cover.src,
    // Shown underneath the cover on hover, so the card reads as a stack.
    peek: rest[0]?.src ?? null,
    count: project.images.length,
    ratio,
    // A block only matches its photo when the ratio was not clamped; extreme
    // slivers (and images whose size could not be read) get fitted instead.
    exact,
    title: entry?.title ?? titleFromImage(cover.src),
    meta: entry?.meta ?? '',
    href: entry?.href ?? '#work',
  };
});

const ROWS = buildRows(CARDS.map((card) => card.ratio));

const HALFTONE = {
  backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)',
  backgroundSize: '4px 4px',
};

function ProjectCard({ card, index, onOpen }) {
  const external = card.href.startsWith('http');
  const eager = index < 4;
  const hasDetail = Boolean(card.description) || card.count > 1;

  // With a write-up the card opens the panel; without one it stays a plain
  // link, so an image dropped in without metadata still behaves sensibly.
  const Tag = hasDetail ? motion.button : motion.a;
  const behaviour = hasDetail
    ? { type: 'button', onClick: () => onOpen(card), 'aria-haspopup': 'dialog' }
    : {
        href: card.href,
        target: external ? '_blank' : undefined,
        rel: external ? 'noreferrer' : undefined,
      };

  return (
    <Tag
      {...behaviour}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{
        duration: 1,
        // Stagger only the first rows, so card 30 does not sit waiting.
        delay: Math.min(index, 5) * 0.08,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      // grow is proportional to the ratio, so every block in the row resolves
      // to the same height; aspectRatio makes the block match the photo.
      style={{ flexGrow: card.ratio, aspectRatio: card.ratio }}
      className="group relative block basis-full md:basis-0 overflow-hidden rounded-3xl border border-stroke bg-surface text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary"
    >
      {/* Blurred backdrop, only behind a photo that cannot fill its block. */}
      {!card.exact && (
        <img
          src={card.image}
          alt=""
          aria-hidden="true"
          loading={eager ? 'eager' : 'lazy'}
          className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl opacity-40"
        />
      )}

      {/* The next page of the binder, revealed as the cover lifts on hover. */}
      {card.peek && (
        <img
          src={card.peek}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className={`absolute inset-0 h-full w-full ${
            card.exact ? 'object-cover' : 'object-contain'
          }`}
        />
      )}

      {/* The block matches the photo, so cover fills it without cropping. An
          inexact block falls back to contain, which never crops either. */}
      <img
        src={card.image}
        alt={card.meta ? `${card.title}: ${card.meta}` : card.title}
        loading={eager ? 'eager' : 'lazy'}
        className={`absolute inset-0 z-[1] h-full w-full transition-all duration-700 group-hover:scale-[1.03] ${
          card.exact ? 'object-cover' : 'object-contain'
        } ${
          card.peek
            ? 'origin-left group-hover:-translate-x-[3%] group-hover:-rotate-1 group-hover:opacity-0'
            : ''
        }`}
      />

      {/* Stacked page edges, so a multi-image project looks like a binder. */}
      {card.count > 1 && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-3 right-0 z-[2] w-[6px] rounded-l-sm bg-gradient-to-l from-white/25 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-5 right-[6px] z-[2] w-[4px] rounded-l-sm bg-gradient-to-l from-white/15 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
          <span className="absolute right-4 top-4 z-[4] rounded-full border border-white/25 bg-bg/70 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-0">
            {card.count} photos
          </span>
        </>
      )}

      <span
        aria-hidden="true"
        className="absolute inset-0 z-[2] opacity-20 mix-blend-multiply pointer-events-none"
        style={HALFTONE}
      />

      <span className="absolute inset-0 z-[3] bg-bg/70 opacity-0 backdrop-blur-lg transition-opacity duration-500 group-hover:opacity-100" />

      <span className="absolute inset-0 z-[4] flex items-center justify-center p-4">
        <span className="relative rounded-full p-px opacity-0 translate-y-2 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0">
          <span
            aria-hidden="true"
            className="accent-gradient-animated absolute inset-0 rounded-full"
          />
          <span className="relative block rounded-full bg-white px-5 py-2 text-center text-sm text-bg">
            {card.count > 1 ? `Open ${card.count} photos` : hasDetail ? 'Read about' : 'View'}{' '}
            <span className="font-display italic">{card.title}</span>
          </span>
        </span>
      </span>

      <span className="absolute left-5 bottom-5 right-5 z-[4] flex flex-col transition-opacity duration-300 group-hover:opacity-0">
        <span className="text-base md:text-lg text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
          {card.title}
        </span>
        {card.meta && (
          <span className="text-xs text-white/70 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            {card.meta}
          </span>
        )}
      </span>
    </Tag>
  );
}

export default function SelectedWorks() {
  const [openCard, setOpenCard] = useState(null);

  return (
    <section id="work" className="bg-bg py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
        <SectionHeader
          eyebrow={sections.work.eyebrow}
          lead={sections.work.lead}
          italic={sections.work.italic}
          subtext={sections.work.subtext}
          // Points at the GitHub profile rather than a section, so "view all"
          // means something with only a few cards on the page.
          action={{ label: sections.work.actionLabel, href: WORK_ACTION_HREF }}
        />

        <div className="mt-12 md:mt-16 flex flex-col gap-5 md:gap-6">
          {ROWS.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className="flex flex-col md:flex-row gap-5 md:gap-6"
            >
              {row.items.map((item) => (
                <ProjectCard
                  key={CARDS[item.index].image}
                  card={CARDS[item.index]}
                  index={item.index}
                  onOpen={setOpenCard}
                />
              ))}

              {/* Keeps a lone trailing photo from stretching across the page. */}
              {row.spacer > 0 && (
                <div
                  aria-hidden="true"
                  className="hidden md:block"
                  style={{ flexGrow: row.spacer, flexBasis: 0 }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <ProjectDetail card={openCard} onClose={() => setOpenCard(null)} />
    </section>
  );
}
