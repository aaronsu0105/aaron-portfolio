import sizes from 'virtual:image-manifest';

// Auto-discovered local media.
//
// Drop image files into these folders and they appear on the site — no code
// changes needed. Vite inlines the glob at build time, so a new file only
// needs a save (dev) or a rebuild (prod).
//
//   src/assets/work/     -> Selected Work; a loose file is a one-image
//                            project, a folder is a project of several
//   src/assets/journal/  -> Journal entry thumbnails (one per entry)
//   src/assets/gallery/  -> Explorations parallax gallery (all of them)
//
// Any folder left empty falls back to the photos already in public/.
// Files sort by filename, numeric-aware: 01, 02, 10 order as expected.

// (Dimensions come from plugins/image-manifest.js, imported at the top.)

// Note: both arguments to import.meta.glob must be inline literals — Vite
// resolves the call statically at build time, so neither the pattern nor the
// options object can be factored out into a constant.

const toSortedUrls = (mods) =>
  sortedKeys(mods).map((key) => mods[key]);

const sortedKeys = (mods) =>
  Object.keys(mods).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );

/**
 * Pair each URL with the pixel dimensions read from the file at build time.
 * Glob keys look like "./assets/work/01-shot.jpg"; the manifest drops the "./".
 */
const withKeys = (mods) =>
  sortedKeys(mods).map((key) => ({
    key: key.replace(/^\.\//, ''),
    src: mods[key],
    size: sizes[key.replace(/^\.\//, '')] ?? null,
  }));

// Selected Work images come in two shapes: a loose file is a one-image
// project, a folder is a project holding several.
const workFileInfos = withKeys(
  import.meta.glob(
    './assets/work/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}',
    { eager: true, query: '?url', import: 'default' }
  )
);

const workFolderInfos = withKeys(
  import.meta.glob(
    './assets/work/*/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}',
    { eager: true, query: '?url', import: 'default' }
  )
);

export const journalImages = toSortedUrls(
  import.meta.glob(
    './assets/journal/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}',
    { eager: true, query: '?url', import: 'default' }
  )
);

export const galleryImages = toSortedUrls(
  import.meta.glob(
    './assets/gallery/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}',
    { eager: true, query: '?url', import: 'default' }
  )
);

// Photos already committed to public/ — the stand-in until the folders above
// are filled.
const PUBLIC_FALLBACK = [
  '/shine_at_grove.JPG',
  '/rainbowwater.JPG',
  '/shine_at_dis.JPG',
  '/shine.JPG',
  '/profile.jpg',
];

/** Dimensions for a URL that came from public/ rather than src/assets/. */
export const publicSize = (url) => sizes[url] ?? null;

/**
 * The Selected Work projects, in display order.
 *
 * A loose file in src/assets/work/ is a one-image project; a folder there is a
 * project holding all of its images. Both kinds sort together by name, so
 * position still lines up with the entries in projects.json.
 *
 * @returns {{name: string, images: {src: string, size: object|null}[]}[]}
 */
export function workProjects() {
  const groups = new Map();

  // Loose files first, each its own project.
  workFileInfos.forEach(({ key, src, size }) => {
    const name = key.split('/').pop();
    groups.set(name, { name, images: [{ src, size }] });
  });

  // Then folders, gathering every image inside under one project.
  workFolderInfos.forEach(({ key, src, size }) => {
    const name = key.split('/')[2];
    const group = groups.get(name) ?? { name, images: [] };
    group.images.push({ src, size });
    groups.set(name, group);
  });

  const ordered = [...groups.values()].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true })
  );

  if (ordered.length) return ordered;

  // Nothing added yet — fall back to the photos already in public/.
  return PUBLIC_FALLBACK.map((src) => ({
    name: src,
    images: [{ src, size: publicSize(src) }],
  }));
}

/**
 * Return exactly `count` image URLs, drawing from `preferred` when it has any
 * files and cycling the pool if it is shorter than requested.
 */
export function pickImages(preferred, count, pool = PUBLIC_FALLBACK) {
  const source = preferred.length ? preferred : pool;
  return Array.from({ length: count }, (_, i) => source[i % source.length]);
}

/**
 * Every image in a folder, however many there are — for sections that grow to
 * fit their content instead of filling a fixed number of slots.
 */
export function allImages(preferred, pool = PUBLIC_FALLBACK) {
  return preferred.length ? preferred : pool;
}

/**
 * Human-readable title from a filename, used when a project has no entry in
 * projects.json: "03-golden-gate.jpg" -> "Golden Gate".
 */
export function titleFromImage(src) {
  const file = src.split('/').pop() || '';
  return (
    file
      .replace(/\.[^.]+$/, '')
      .replace(/^\d+[-_]/, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Untitled'
  );
}
