import { useCallback, useEffect, useRef, useState } from 'react';
import sidequests from '../../sidequests.json';
import CopyPanel from './CopyPanel';

/**
 * Dev-only content panel, with images on one tab and card copy on the other.
 *
 * Images: drag from the desktop onto a slot to write into src/assets/<folder>/,
 * drag thumbnails to reorder, click the cross to remove.
 * Copy: see CopyPanel, which edits src/projects.json in place.
 *
 * Rendered only under `import.meta.env.DEV` (see App.jsx).
 */

// `used: null` means the section renders every image in the folder, so there
// is no slot count to fill and no such thing as a surplus file.
const SLOTS = [
  {
    folder: 'journal',
    label: 'Journal',
    used: sidequests.length,
    hint: 'One per journal entry',
  },
];

const api = async (route, options) => {
  const res = await fetch(`/__media/${route}`, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
};

/**
 * One drop zone. Normally it owns its own file list; when `files` is passed it
 * is controlled by the parent instead, which is how a Selected Work project
 * shows only its own images rather than everything in the folder.
 */
function Slot({
  slot,
  onBusy,
  onError,
  compact = false,
  files: controlledFiles,
  onChanged,
  resolveTarget,
}) {
  const [ownFiles, setOwnFiles] = useState([]);
  const controlled = controlledFiles !== undefined;
  const files = controlled ? controlledFiles : ownFiles;
  const setFiles = controlled ? () => {} : setOwnFiles;
  const [over, setOver] = useState(false);
  const dragIndex = useRef(null);

  const refresh = useCallback(
    async (signal) => {
      if (controlled) {
        await onChanged?.();
        return;
      }
      try {
        const { files: next } = await api(`list?folder=${slot.folder}`);
        if (!signal?.aborted) setOwnFiles(next);
      } catch (error) {
        if (!signal?.aborted) onError(error.message);
      }
    },
    [slot.folder, onError, controlled, onChanged]
  );

  useEffect(() => {
    if (controlled) return undefined;
    const controller = new AbortController();
    // Loading the current file list on mount is the point of this effect; the
    // state write happens after an await, not synchronously during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh(controller.signal);
    return () => controller.abort();
  }, [refresh, controlled]);

  const upload = async (fileList) => {
    const images = [...fileList].filter((file) => file.type.startsWith('image/'));
    if (!images.length) {
      onError('Those files are not images.');
      return;
    }

    onBusy(true);
    try {
      // A loose file has to become a project folder before a second image can
      // join it; resolveTarget does that and hands back the folder to use.
      const target = resolveTarget ? await resolveTarget() : slot.folder;
      for (const file of images) {
        const { files: next } = await api(`upload?folder=${target}`, {
          method: 'POST',
          headers: { 'x-filename': file.name },
          body: file,
        });
        setFiles(next);
      }
      await onChanged?.();
    } catch (error) {
      onError(error.message);
    } finally {
      onBusy(false);
    }
  };

  const remove = async (file) => {
    onBusy(true);
    try {
      const { files: next } = await api('delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: slot.folder, file }),
      });
      setFiles(next);
      await onChanged?.();
    } catch (error) {
      onError(error.message);
    } finally {
      onBusy(false);
    }
  };

  const commitOrder = async (ordered) => {
    setFiles(ordered);
    onBusy(true);
    try {
      const { files: next } = await api('reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: slot.folder, files: ordered }),
      });
      setFiles(next);
      await onChanged?.();
    } catch (error) {
      onError(error.message);
      refresh();
    } finally {
      onBusy(false);
    }
  };

  const onThumbDrop = (targetIndex) => {
    const from = dragIndex.current;
    dragIndex.current = null;
    if (from === null || from === targetIndex) return;
    const next = [...files];
    const [moved] = next.splice(from, 1);
    next.splice(targetIndex, 0, moved);
    commitOrder(next);
  };

  return (
    <section
      className={
        compact
          ? 'mb-3 rounded-lg border border-white/10 p-2.5'
          : 'border-b border-white/10 last:border-b-0 pb-4 mb-4 last:mb-0 last:pb-0'
      }
    >
      <header className="flex items-baseline justify-between mb-2">
        <div>
          <h3 className="text-[13px] text-white">{slot.label}</h3>
          <p className="text-[11px] text-white/40">{slot.hint}</p>
        </div>
        <span
          className={`text-[11px] tabular-nums ${
            slot.used === null || files.length >= slot.used
              ? 'text-emerald-400'
              : 'text-amber-400'
          }`}
        >
          {slot.used === null ? `${files.length}` : `${files.length}/${slot.used}`}
        </span>
      </header>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          upload(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer items-center justify-center rounded-lg border border-dashed px-3 py-4 text-[11px] transition-colors ${
          over
            ? 'border-sky-400 bg-sky-400/10 text-sky-200'
            : 'border-white/20 text-white/50 hover:border-white/40 hover:text-white/70'
        }`}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            upload(e.target.files);
            e.target.value = '';
          }}
        />
        {compact ? 'Drop images for this project' : 'Drop images here, or click to browse'}
      </label>

      {files.length > 0 && (
        <ul className="mt-3 grid grid-cols-4 gap-2">
          {files.map((file, i) => (
            <li
              key={file}
              draggable
              onDragStart={() => {
                dragIndex.current = i;
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.stopPropagation();
                onThumbDrop(i);
              }}
              className={`group relative aspect-square overflow-hidden rounded-md border ${
                slot.used === null || i < slot.used
                  ? 'border-white/20'
                  : 'border-white/10 opacity-40'
              }`}
              title={
                slot.used === null || i < slot.used
                  ? `${file} (drag to reorder)`
                  : `${file} (beyond the ${slot.used} slots used)`
              }
            >
              <img
                src={`/src/assets/${slot.folder}/${file}`.replace('//', '/')}
                alt=""
                className="h-full w-full object-cover"
              />
              <span className="absolute left-1 top-1 rounded bg-black/70 px-1 text-[9px] text-white tabular-nums">
                {i + 1}
              </span>
              <button
                type="button"
                onClick={() => remove(file)}
                aria-label={`Remove ${file}`}
                className="absolute right-1 top-1 hidden h-4 w-4 items-center justify-center rounded bg-black/70 text-[10px] text-white hover:bg-red-500 group-hover:flex"
              >
                &times;
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function WorkProjects({ onBusy, onError }) {
  const [groups, setGroups] = useState([]);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');

  const refresh = useCallback(
    async (signal) => {
      try {
        const { groups: next } = await api('groups?folder=work');
        if (!signal?.aborted) setGroups(next);
      } catch (error) {
        if (!signal?.aborted) onError(error.message);
      }
    },
    [onError]
  );

  useEffect(() => {
    const controller = new AbortController();
    // Loading the current projects on mount is the point of this effect; the
    // state write happens after an await, not synchronously during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);

  const create = async () => {
    onBusy(true);
    try {
      const { groups: next } = await api('newgroup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: 'work', name }),
      });
      setGroups(next);
      setName('');
      setNaming(false);
    } catch (error) {
      onError(error.message);
    } finally {
      onBusy(false);
    }
  };

  return (
    <section className="border-b border-white/10 pb-4 mb-4">
      <header className="mb-2">
        <h3 className="text-[13px] text-white">Selected Work</h3>
        <p className="text-[11px] text-white/40">
          One drop zone per project. A folder holds several photos, a loose
          file is a single-image project
        </p>
      </header>

      {groups.map((group, i) => (
        <Slot
          key={group.name}
          compact
          onBusy={onBusy}
          onError={onError}
          files={group.files}
          onChanged={refresh}
          resolveTarget={
            group.kind === 'folder'
              ? undefined
              : async () => {
                  // Dropping a second image promotes this loose file into a
                  // project folder, and the upload lands inside it.
                  const { name: created } = await api('promote', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ folder: 'work', file: group.name }),
                  });
                  return `work/${created}`;
                }
          }
          slot={{
            folder: group.kind === 'folder' ? `work/${group.name}` : 'work',
            label: `${i + 1}. ${group.name.replace(/\.[^.]+$/, '')}`,
            used: null,
            hint:
              group.kind === 'folder'
                ? `${group.files.length} photo${group.files.length === 1 ? '' : 's'} in this binder`
                : 'Single image, drop another to make it a binder',
          }}
        />
      ))}

      {naming ? (
        <div className="flex gap-1.5">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') create();
              if (e.key === 'Escape') setNaming(false);
            }}
            placeholder="Project name"
            className="min-w-0 flex-1 rounded-md border border-white/15 bg-black/40 px-2 py-1.5 text-[12px] text-white outline-none focus:border-sky-400/70"
          />
          <button
            type="button"
            onClick={create}
            className="rounded-md bg-sky-500/80 px-2.5 py-1.5 text-[11px] text-white"
          >
            Add
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setNaming(true)}
          className="w-full rounded-lg border border-dashed border-white/20 py-2 text-[11px] text-white/50 hover:border-white/40 hover:text-white/80"
        >
          + New project
        </button>
      )}
    </section>
  );
}

export default function MediaPanel() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('images');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const onError = useCallback((message) => setError(message), []);

  // Toggle with the "i" key, as long as focus is not in a field.
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key.toLowerCase() === 'i') setOpen((v) => !v);
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!error) return undefined;
    const id = window.setTimeout(() => setError(null), 5000);
    return () => clearTimeout(id);
  }, [error]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-[10000] rounded-full border border-white/20 bg-black/80 px-4 py-2 text-xs text-white backdrop-blur-md hover:border-white/40"
      >
        Content <span className="text-white/40">(i)</span>
      </button>
    );
  }

  return (
    <aside className="fixed bottom-4 right-4 z-[10000] w-[340px] max-h-[80vh] overflow-y-auto rounded-xl border border-white/15 bg-black/90 p-4 text-white backdrop-blur-xl shadow-2xl">
      <header className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm">Content</h2>
          <p className="text-[11px] text-white/40">
            Dev only, writes to your source files
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="rounded px-2 py-1 text-xs text-white/50 hover:bg-white/10 hover:text-white"
        >
          &times;
        </button>
      </header>

      {error && (
        <p className="mb-3 rounded-md border border-red-500/40 bg-red-500/10 px-2 py-1.5 text-[11px] text-red-200">
          {error}
        </p>
      )}

      <div className="mb-4 flex gap-1 rounded-lg bg-white/5 p-1">
        {[
          { id: 'images', label: 'Images' },
          { id: 'copy', label: 'Copy' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`flex-1 rounded-md px-2 py-1.5 text-[11px] transition-colors ${
              tab === item.id
                ? 'bg-white/15 text-white'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {busy && <p className="mb-3 text-[11px] text-sky-300">Writing files…</p>}

      {tab === 'images' ? (
        <>
          <WorkProjects onBusy={setBusy} onError={onError} />

          {SLOTS.map((slot) => (
            <Slot
              key={slot.folder}
              slot={slot}
              onBusy={setBusy}
              onError={onError}
            />
          ))}

          <p className="mt-3 text-[11px] leading-relaxed text-white/40">
            Drop to add · drag thumbnails to reorder · hover a thumbnail to
            remove. Projects pair with the copy entries in order. The page
            behind updates live, no reload needed.
          </p>
        </>
      ) : (
        <CopyPanel onBusy={setBusy} onError={onError} />
      )}
    </aside>
  );
}
