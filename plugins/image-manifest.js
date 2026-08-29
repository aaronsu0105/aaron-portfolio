import fs from 'node:fs';
import path from 'node:path';

/**
 * Exposes `virtual:image-manifest` — the pixel dimensions of every local image,
 * read from the file headers at build time so the layout can size blocks to
 * match their photos without waiting for anything to load in the browser.
 *
 * Keys are stable across dev and build:
 *   assets/work/01-shot.jpg   (matches an import.meta.glob key, minus "./")
 *   /shine.JPG                (matches a public/ URL)
 */

const ASSET_DIRS = ['work', 'journal', 'gallery'];
const EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'];
const VIRTUAL_ID = 'virtual:image-manifest';
const RESOLVED_ID = '\0' + VIRTUAL_ID;

/** PNG: IHDR is the first chunk, width/height are big-endian at byte 16. */
function pngSize(buf) {
  if (buf.length < 24) return null;
  if (buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** GIF: logical screen descriptor, little-endian at byte 6. */
function gifSize(buf) {
  if (buf.length < 10 || buf.toString('ascii', 0, 3) !== 'GIF') return null;
  return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
}

/** JPEG: walk the segment chain to the start-of-frame marker. */
function jpegSize(buf) {
  if (buf.length < 4 || buf.readUInt16BE(0) !== 0xffd8) return null;

  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buf[offset + 1];

    // SOF0-SOF15, excluding the non-frame markers DHT/JPG/DAC.
    const isFrame =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;

    if (isFrame) {
      return {
        height: buf.readUInt16BE(offset + 5),
        width: buf.readUInt16BE(offset + 7),
      };
    }

    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }

    const length = buf.readUInt16BE(offset + 2);
    if (length < 2) return null;
    offset += 2 + length;
  }
  return null;
}

/** WebP: three container flavours, each storing the size differently. */
function webpSize(buf) {
  if (buf.length < 30) return null;
  if (buf.toString('ascii', 0, 4) !== 'RIFF') return null;
  if (buf.toString('ascii', 8, 12) !== 'WEBP') return null;

  const format = buf.toString('ascii', 12, 16);

  if (format === 'VP8 ') {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    };
  }

  if (format === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }

  if (format === 'VP8X') {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }

  return null;
}

/** AVIF/HEIF: find the ispe box, which carries the image extent. */
function avifSize(buf) {
  const index = buf.indexOf('ispe');
  if (index === -1 || index + 12 > buf.length) return null;
  return {
    width: buf.readUInt32BE(index + 4),
    height: buf.readUInt32BE(index + 8),
  };
}

const PARSERS = [pngSize, gifSize, jpegSize, webpSize, avifSize];

export function readImageSize(file) {
  let handle;
  try {
    handle = fs.openSync(file, 'r');
    // 64KB is plenty for every header format above.
    const buf = Buffer.alloc(Math.min(65536, fs.fstatSync(handle).size));
    fs.readSync(handle, buf, 0, buf.length, 0);

    for (const parse of PARSERS) {
      const size = parse(buf);
      if (size?.width > 0 && size?.height > 0) return size;
    }
    return null;
  } catch {
    return null;
  } finally {
    if (handle !== undefined) fs.closeSync(handle);
  }
}

function collect(root) {
  const manifest = {};

  for (const dir of ASSET_DIRS) {
    const abs = path.join(root, 'src', 'assets', dir);
    let entries;
    try {
      entries = fs.readdirSync(abs, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      // A project folder holds several images; one level deep only.
      if (entry.isDirectory()) {
        const nested = path.join(abs, entry.name);
        let inner;
        try {
          inner = fs.readdirSync(nested);
        } catch {
          continue;
        }
        for (const name of inner) {
          if (!EXTENSIONS.includes(path.extname(name).toLowerCase())) continue;
          const size = readImageSize(path.join(nested, name));
          if (size) manifest[`assets/${dir}/${entry.name}/${name}`] = size;
        }
        continue;
      }

      if (!EXTENSIONS.includes(path.extname(entry.name).toLowerCase())) continue;
      const size = readImageSize(path.join(abs, entry.name));
      if (size) manifest[`assets/${dir}/${entry.name}`] = size;
    }
  }

  const publicDir = path.join(root, 'public');
  let publicEntries;
  try {
    publicEntries = fs.readdirSync(publicDir);
  } catch {
    publicEntries = [];
  }
  for (const name of publicEntries) {
    if (!EXTENSIONS.includes(path.extname(name).toLowerCase())) continue;
    const size = readImageSize(path.join(publicDir, name));
    if (size) manifest[`/${name}`] = size;
  }

  return manifest;
}

export default function imageManifest() {
  let root = process.cwd();

  return {
    name: 'image-manifest',

    configResolved(config) {
      root = config.root;
    },

    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null;
    },

    load(id) {
      if (id !== RESOLVED_ID) return null;
      return `export default ${JSON.stringify(collect(root))};`;
    },

    configureServer(server) {
      // Adding or removing a file through the media panel changes the manifest,
      // so invalidate it and reload rather than serving stale dimensions.
      const watched = path.join(root, 'src', 'assets');

      const refresh = (file) => {
        if (!file.startsWith(watched)) return;
        if (!EXTENSIONS.includes(path.extname(file).toLowerCase())) return;

        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };

      server.watcher.on('add', refresh);
      server.watcher.on('unlink', refresh);
      server.watcher.on('change', refresh);
    },
  };
}
