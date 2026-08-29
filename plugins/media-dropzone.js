import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Dev-only endpoints that let the in-browser media panel write images straight
 * into src/assets/. Never registered for `vite build`, so nothing in this file
 * ships to production.
 *
 *   GET  /__media/groups?folder=work
 *   POST /__media/newgroup             ({ folder, name })
 *   POST /__media/promote              ({ folder, file }) — file -> project
 *   POST /__media/reordergroups        ({ folder, names: [...] })
 *   POST /__media/document             (raw body, x-filename) -> public/
 *   GET  /__media/list?folder=work
 *   POST /__media/upload?folder=work   (raw body, x-filename header)
 *   POST /__media/delete               ({ folder, file })
 *   POST /__media/reorder              ({ folder, files: [...] })
 */

const FOLDERS = ['work', 'journal', 'gallery'];

// A project may be a folder inside work/, holding several images. Only one
// level deep, and only these characters, so nothing can climb out of the tree.
const SUBFOLDER = /^[a-z0-9][a-z0-9-]{0,39}$/;
const EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'];

// Documents land in public/ so they are served at a stable path. PDF only:
// this is for a resume, not a general file drop.
const DOCUMENT_EXTENSIONS = ['.pdf'];
const MAX_BYTES = 15 * 1024 * 1024;

const byNaturalName = (a, b) =>
  a.localeCompare(b, undefined, { numeric: true });

/**
 * Resolve "work" or "work/syndicate" to a directory, rejecting anything that is
 * not a known asset folder or a validly-named project inside one.
 */
function resolveFolder(root, folder) {
  if (typeof folder !== 'string') return null;
  const [top, sub, ...rest] = folder.split('/');
  if (!FOLDERS.includes(top) || rest.length) return null;
  if (sub !== undefined && !SUBFOLDER.test(sub)) return null;

  const base = path.join(root, 'src', 'assets', top);
  const resolved = sub ? path.join(base, sub) : base;

  // Belt and braces: the resolved path must still sit inside the asset folder.
  if (!resolved.startsWith(base)) return null;
  return resolved;
}

/**
 * The groups inside an asset folder, in display order: each loose file is a
 * one-image group, each subfolder is a multi-image group.
 */
async function listGroups(dir) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }

  const groups = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!SUBFOLDER.test(entry.name)) continue;
      groups.push({
        name: entry.name,
        kind: 'folder',
        files: await listImages(path.join(dir, entry.name)),
      });
    } else if (EXTENSIONS.includes(path.extname(entry.name).toLowerCase())) {
      groups.push({ name: entry.name, kind: 'file', files: [entry.name] });
    }
  }

  return groups.sort((a, b) => byNaturalName(a.name, b.name));
}

/** Strip directory components and unusual characters from a client filename. */
function safeName(input) {
  // basename() already discards any directory component the client sent.
  const base = path.basename(String(input || 'image'));
  const ext = path.extname(base).toLowerCase();
  if (!EXTENSIONS.includes(ext)) return null;
  const stem = path
    .basename(base, path.extname(base))
    .replace(/[^\w-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .toLowerCase();
  return `${stem || 'image'}${ext}`;
}

async function listImages(dir) {
  try {
    const entries = await fs.readdir(dir);
    return entries
      .filter((name) => EXTENSIONS.includes(path.extname(name).toLowerCase()))
      .sort(byNaturalName);
  } catch {
    return [];
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BYTES) {
        reject(new Error(`File exceeds the ${MAX_BYTES / 1024 / 1024}MB limit`));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const json = (res, status, payload) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
};

/** Rename every file to `NN-stem.ext` so filename order matches display order. */
async function renumber(dir, ordered) {
  const staged = ordered.map((name, i) => ({
    from: path.join(dir, name),
    temp: path.join(dir, `.tmp-${i}-${name}`),
    to: path.join(
      dir,
      `${String(i + 1).padStart(2, '0')}-${name.replace(/^\d+-/, '')}`
    ),
  }));

  // Two passes via temp names so a file never overwrites one still to be moved.
  for (const item of staged) await fs.rename(item.from, item.temp);
  for (const item of staged) await fs.rename(item.temp, item.to);

  return staged.map((item) => path.basename(item.to));
}

export default function mediaDropzone() {
  return {
    name: 'media-dropzone',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root;

      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/__media/')) return next();

        const url = new URL(req.url, 'http://localhost');
        const route = url.pathname.replace('/__media/', '');

        try {
          if (route === 'groups') {
            const dir = resolveFolder(root, url.searchParams.get('folder'));
            if (!dir) return json(res, 400, { error: 'Unknown folder' });
            return json(res, 200, { groups: await listGroups(dir) });
          }

          if (route === 'newgroup' && req.method === 'POST') {
            const { folder, name } = JSON.parse((await readBody(req)) || '{}');
            const parent = resolveFolder(root, folder);
            const slug = String(name || '')
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-+|-+$/g, '')
              .slice(0, 40);

            if (!parent) return json(res, 400, { error: 'Unknown folder' });
            if (!SUBFOLDER.test(slug)) {
              return json(res, 400, { error: 'Name must contain a letter or number' });
            }

            const target = path.join(parent, slug);
            try {
              await fs.mkdir(target);
            } catch (error) {
              if (error.code === 'EEXIST') {
                return json(res, 409, { error: `"${slug}" already exists` });
              }
              throw error;
            }
            return json(res, 200, { name: slug, groups: await listGroups(parent) });
          }

          if (route === 'document' && req.method === 'POST') {
            // A resume, written into public/ and served from the site root.
            const raw = path.basename(String(req.headers['x-filename'] || ''));
            const ext = path.extname(raw).toLowerCase();
            if (!DOCUMENT_EXTENSIONS.includes(ext)) {
              return json(res, 400, { error: 'PDF only' });
            }

            const stem =
              path
                .basename(raw, ext)
                .replace(/[^\w-]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .slice(0, 60)
                .toLowerCase() || 'document';
            const name = `${stem}${ext}`;

            const body = await readBody(req);
            if (!body.length) return json(res, 400, { error: 'Empty file' });

            const dir = path.join(root, 'public');
            await fs.mkdir(dir, { recursive: true });
            await fs.writeFile(path.join(dir, name), body);

            return json(res, 200, { path: `/${name}`, name });
          }

          if (route === 'reordergroups' && req.method === 'POST') {
            // Card order follows the images, so moving a project means
            // renumbering the groups themselves — folders included.
            const { folder, names } = JSON.parse((await readBody(req)) || '{}');
            const dir = resolveFolder(root, folder);
            if (!dir || !Array.isArray(names)) {
              return json(res, 400, { error: 'Bad request' });
            }

            const current = await listGroups(dir);
            const ordered = names
              .map((name) => current.find((group) => group.name === name))
              .filter(Boolean);

            if (ordered.length !== current.length) {
              return json(res, 409, { error: 'Projects changed — reload' });
            }

            const staged = ordered.map((group, i) => {
              const ext = group.kind === 'file' ? path.extname(group.name) : '';
              const stem = (group.kind === 'file'
                ? path.basename(group.name, ext)
                : group.name
              ).replace(/^\d+-/, '');
              return {
                from: path.join(dir, group.name),
                temp: path.join(dir, `.tmp-${i}-${group.name}`),
                to: path.join(dir, `${String(i + 1).padStart(2, '0')}-${stem}${ext}`),
              };
            });

            // Two passes via temp names, so nothing overwrites a pending move.
            for (const item of staged) await fs.rename(item.from, item.temp);
            for (const item of staged) await fs.rename(item.temp, item.to);

            return json(res, 200, { groups: await listGroups(dir) });
          }

          if (route === 'promote' && req.method === 'POST') {
            // Turn a loose file into a project folder, so a second image can
            // join it. Without this, a one-image project has nowhere to grow.
            const { folder, file } = JSON.parse((await readBody(req)) || '{}');
            const parent = resolveFolder(root, folder);
            const name = file && path.basename(String(file));
            if (!parent || !name) return json(res, 400, { error: 'Bad request' });
            if (!EXTENSIONS.includes(path.extname(name).toLowerCase())) {
              return json(res, 400, { error: 'Not an image' });
            }

            // Confirm the file is there before creating anything, or a failed
            // promote leaves an empty project folder behind.
            const source = path.join(parent, name);
            try {
              await fs.access(source);
            } catch {
              return json(res, 404, { error: `"${name}" is not in that folder` });
            }

            const slug =
              path
                .basename(name, path.extname(name))
                .toLowerCase()
                .replace(/^\d+[-_]/, '')
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .slice(0, 40) || 'project';

            let target = path.join(parent, slug);
            let suffix = 2;
            // A folder may already carry that name; step aside rather than merge.
            while (true) {
              try {
                await fs.mkdir(target);
                break;
              } catch (error) {
                if (error.code !== 'EEXIST') throw error;
                target = path.join(parent, `${slug}-${suffix}`);
                suffix += 1;
              }
            }

            try {
              await fs.rename(
                source,
                path.join(target, `01-${name.replace(/^\d+[-_]/, '')}`)
              );
            } catch (error) {
              // Do not strand the folder we just made.
              await fs.rmdir(target).catch(() => {});
              throw error;
            }

            return json(res, 200, {
              name: path.basename(target),
              groups: await listGroups(parent),
            });
          }

          if (route === 'list') {
            const dir = resolveFolder(root, url.searchParams.get('folder'));
            if (!dir) return json(res, 400, { error: 'Unknown folder' });
            return json(res, 200, { files: await listImages(dir) });
          }

          if (route === 'upload' && req.method === 'POST') {
            const folder = url.searchParams.get('folder');
            const dir = resolveFolder(root, folder);
            if (!dir) return json(res, 400, { error: 'Unknown folder' });

            const name = safeName(req.headers['x-filename']);
            if (!name) {
              return json(res, 400, {
                error: `Unsupported file type. Use: ${EXTENSIONS.join(', ')}`,
              });
            }

            const body = await readBody(req);
            if (!body.length) return json(res, 400, { error: 'Empty file' });

            await fs.mkdir(dir, { recursive: true });
            const existing = await listImages(dir);
            const prefix = String(existing.length + 1).padStart(2, '0');
            await fs.writeFile(path.join(dir, `${prefix}-${name}`), body);

            return json(res, 200, { files: await listImages(dir) });
          }

          if (route === 'delete' && req.method === 'POST') {
            const { folder, file } = JSON.parse(await readBody(req) || '{}');
            const dir = resolveFolder(root, folder);
            const name = file && path.basename(String(file));
            if (!dir || !name) return json(res, 400, { error: 'Bad request' });

            await fs.rm(path.join(dir, name), { force: true });
            const remaining = await listImages(dir);
            return json(res, 200, { files: await renumber(dir, remaining) });
          }

          if (route === 'reorder' && req.method === 'POST') {
            const { folder, files } = JSON.parse(await readBody(req) || '{}');
            const dir = resolveFolder(root, folder);
            if (!dir || !Array.isArray(files)) {
              return json(res, 400, { error: 'Bad request' });
            }

            const onDisk = await listImages(dir);
            const ordered = files
              .map((f) => path.basename(String(f)))
              .filter((f) => onDisk.includes(f));
            if (ordered.length !== onDisk.length) {
              return json(res, 409, { error: 'Folder changed — reload' });
            }

            return json(res, 200, { files: await renumber(dir, ordered) });
          }

          return json(res, 404, { error: 'Unknown media route' });
        } catch (error) {
          return json(res, 500, { error: error.message });
        }
      });
    },
  };
}
