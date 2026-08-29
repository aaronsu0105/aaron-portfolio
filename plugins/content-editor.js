import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Dev-only endpoints that let the in-browser copy editor read and write the
 * project's content JSON. Never registered for `vite build`, so nothing here
 * ships to production.
 *
 *   GET  /__content/<name>
 *   POST /__content/<name>   ({ entries })
 *
 * Only the files in FILES may be touched, and every field is validated before
 * anything is written — the editor is a convenience, not a way to put
 * arbitrary content into the source tree.
 */

/**
 * Each editable file declares its shape: a `list` file holds an array of
 * entries, a `map` file holds an object of named blocks. `fields` is the whole
 * allowlist (field -> maximum length); anything else is rejected. `required`
 * names the fields that must survive trimming.
 */
const FILES = {
  projects: {
    path: 'src/projects.json',
    shape: 'list',
    required: ['title'],
    fields: {
      title: 120,
      meta: 200,
      year: 40,
      role: 60,
      href: 500,
      linkLabel: 60,
      description: 6000,
    },
    lists: { tags: { max: 12, length: 40 } },
  },
  journal: {
    path: 'src/sidequests.json',
    shape: 'list',
    required: ['title'],
    fields: { id: 40, title: 160, description: 6000, icon: 20 },
    lists: { tags: { max: 8, length: 40 } },
  },
  skills: {
    path: 'src/skills.json',
    shape: 'list',
    required: ['group'],
    fields: { group: 60 },
    lists: { items: { max: 14, length: 60 } },
  },
  decisions: {
    path: 'src/decisions.json',
    shape: 'list',
    required: ['question'],
    fields: { question: 160, answer: 6000 },
    lists: { principles: { max: 6, length: 120 } },
  },
  gallery: {
    path: 'src/gallery.json',
    shape: 'list',
    required: ['title'],
    fields: { kind: 20, title: 60, caption: 400 },
    lists: {},
  },
  site: {
    path: 'src/site.json',
    shape: 'map',
    required: [],
    fields: {
      eyebrow: 60,
      name: 80,
      location: 80,
      sentence: 120,
      description: 400,
      primaryLabel: 40,
      secondaryLabel: 40,
      scrollLabel: 30,
      lead: 60,
      italic: 60,
      email: 160,
      marquee: 60,
      availability: 60,
      footer: 80,
      subtext: 400,
      note: 200,
      file: 300,
      fileLabel: 80,
      cvFile: 300,
      cvFileLabel: 80,
      cvButtonLabel: 40,
      endpoint: 300,
      buttonLabel: 40,
      bookingUrl: 300,
      bookingLabel: 40,
      title: 120,
      jobTitle: 120,
      url: 300,
    },
    // Blocks that are arrays of small objects rather than a set of fields.
    objectLists: {
      socials: { max: 8, keys: { label: 40, icon: 20, href: 300 }, required: 'label' },
      stats: { max: 6, keys: { value: 12, label: 60 }, required: 'label' },
      nav: { max: 6, keys: { label: 24, href: 60 }, required: 'label' },
    },
    lists: { roles: { max: 8, length: 40 } },
  },
  sections: {
    path: 'src/sections.json',
    shape: 'map',
    required: [],
    fields: {
      eyebrow: 60,
      lead: 60,
      italic: 60,
      subtext: 400,
      actionLabel: 60,
    },
    lists: {},
  },
};

const MAX_ENTRIES = 60;
const MAX_BODY_BYTES = 512 * 1024;

const json = (res, status, payload) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

/**
 * Write via a temp file and rename, which is atomic on the same volume. A
 * straight write lets Vite read a half-flushed file and 500 on the import.
 */
async function writeAtomic(file, contents) {
  const temp = `${file}.tmp-${process.pid}`;
  await fs.writeFile(temp, contents, 'utf8');
  await fs.rename(temp, file);
}

const nameOf = (item) => (typeof item === 'string' ? item : String(item?.name ?? ''));

/** Returns a cleaned entry, or throws with a message naming the problem. */
function cleanEntry(entry, label, spec) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    throw new Error(`${label} is not an object`);
  }

  const cleaned = {};

  for (const [key, value] of Object.entries(entry)) {
    const listRule = spec.lists[key];

    if (listRule) {
      if (!Array.isArray(value)) {
        throw new Error(`${label}: ${key} must be a list`);
      }
      // Journal tags are objects carrying a colour class, so keep that shape
      // rather than flattening every list to strings.
      const items = value
        .map((item) =>
          typeof item === 'object' && item !== null
            ? { ...item, name: String(item.name ?? '').trim() }
            : String(item).trim()
        )
        .filter((item) => nameOf(item))
        .slice(0, listRule.max);

      if (items.some((item) => nameOf(item).length > listRule.length)) {
        throw new Error(
          `${label}: an entry in ${key} is longer than ${listRule.length} characters`
        );
      }
      if (items.length) cleaned[key] = items;
      continue;
    }

    const limit = spec.fields[key];
    if (limit === undefined) {
      throw new Error(`${label}: unknown field "${key}"`);
    }
    if (typeof value !== 'string' && typeof value !== 'number') {
      throw new Error(`${label}: "${key}" must be text`);
    }

    const text = String(value).trim();
    if (text.length > limit) {
      throw new Error(`${label}: "${key}" is longer than ${limit} characters`);
    }
    if (text) cleaned[key] = text;
  }

  for (const key of spec.required) {
    if (!cleaned[key]) throw new Error(`${label} needs a ${key}`);
  }

  return cleaned;
}

export default function contentEditor() {
  return {
    name: 'content-editor',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root;

      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/__content/')) return next();

        const url = new URL(req.url, 'http://localhost');
        const name = url.pathname.replace('/__content/', '');
        const spec = FILES[name];

        if (!spec) return json(res, 404, { error: 'Unknown content file' });
        const file = path.join(root, spec.path);

        try {
          if (req.method === 'GET') {
            const raw = await fs.readFile(file, 'utf8');
            return json(res, 200, {
              entries: JSON.parse(raw),
              file: spec.path,
              shape: spec.shape,
            });
          }

          if (req.method === 'POST') {
            const payload = JSON.parse((await readBody(req)) || '{}').entries;

            if (spec.shape === 'list') {
              if (!Array.isArray(payload)) {
                return json(res, 400, { error: 'Expected an "entries" list' });
              }
              if (payload.length > MAX_ENTRIES) {
                return json(res, 400, { error: `At most ${MAX_ENTRIES} entries` });
              }

              const cleaned = payload.map((entry, i) =>
                cleanEntry(entry, `Entry ${i + 1}`, spec)
              );
              await writeAtomic(file, `${JSON.stringify(cleaned, null, 2)}\n`);
              return json(res, 200, { entries: cleaned, file: spec.path });
            }

            if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
              return json(res, 400, { error: 'Expected an object of blocks' });
            }

            const cleaned = {};
            for (const [key, block] of Object.entries(payload)) {
              const listRule = spec.objectLists?.[key];

              if (listRule) {
                if (!Array.isArray(block)) {
                  throw new Error(`"${key}" must be a list`);
                }
                cleaned[key] = block.slice(0, listRule.max).map((item, i) => {
                  const label = `"${key}" row ${i + 1}`;
                  if (!item || typeof item !== 'object' || Array.isArray(item)) {
                    throw new Error(`${label} is not an object`);
                  }
                  const row = {};
                  for (const [field, value] of Object.entries(item)) {
                    const limit = listRule.keys[field];
                    if (limit === undefined) {
                      throw new Error(`${label}: unknown field "${field}"`);
                    }
                    const text = String(value ?? '').trim();
                    if (text.length > limit) {
                      throw new Error(
                        `${label}: "${field}" is longer than ${limit} characters`
                      );
                    }
                    if (text) row[field] = text;
                  }
                  if (!row[listRule.required]) {
                    throw new Error(`${label} needs a ${listRule.required}`);
                  }
                  return row;
                });
                continue;
              }

              cleaned[key] = cleanEntry(block, `"${key}"`, spec);
            }
            await writeAtomic(file, `${JSON.stringify(cleaned, null, 2)}\n`);
            return json(res, 200, { entries: cleaned, file: spec.path });
          }

          return json(res, 405, { error: 'Method not allowed' });
        } catch (error) {
          return json(res, 400, { error: error.message });
        }
      });
    },
  };
}
