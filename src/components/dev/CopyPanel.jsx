import { useCallback, useEffect, useRef, useState } from 'react';
import { ICON_NAMES } from '../../socialIcons';
import { JOURNAL_ICON_NAMES } from '../../journalIcons';
import { GENERATIVE_KINDS } from '../../generative';

/**
 * Dev-only editor for the site's written content. Writes straight to the
 * source JSON through the content-editor plugin, so rewriting a heading or a
 * journal entry is the same kind of action as dropping in an image.
 * Rendered only under `import.meta.env.DEV` (see App.jsx).
 *
 * Reordering is a drag on the entry list. The order is held in the panel until
 * you Save, which writes the file and — for Work and Journal, whose images pair
 * with entries by position — renumbers those images to match, so a write-up
 * never drifts away from its photos.
 */

const TARGETS = {
  site: {
    label: 'Site',
    shape: 'map',
    hint: 'Your name, where you live, buttons, links and the footer',
    // Blocks in site.json hold different things, so each names its own fields.
    fieldsByBlock: {
      hero: [
        { key: 'name', label: 'Your name' },
        { key: 'location', label: 'Where you live', hint: 'e.g. Mississauga' },
        { key: 'eyebrow', label: 'Eyebrow', hint: 'above the name' },
        { key: 'sentence', label: 'Sentence', hint: 'uses {role} and {location}' },
        { key: 'primaryLabel', label: 'Button 1' },
        { key: 'secondaryLabel', label: 'Button 2' },
        { key: 'scrollLabel', label: 'Scroll label' },
      ],
      contact: [
        { key: 'eyebrow', label: 'Eyebrow' },
        { key: 'lead', label: 'Heading' },
        { key: 'italic', label: 'Heading (italic)' },
        { key: 'email', label: 'Email' },
        { key: 'marquee', label: 'Marquee words' },
        { key: 'availability', label: 'Availability' },
        { key: 'footer', label: 'Footer name' },
        {
          key: 'bookingUrl',
          label: 'Booking link',
          hint: 'Cal.com or Calendly URL',
        },
        { key: 'bookingLabel', label: 'Booking button' },
      ],
      holdings: [
        { key: 'eyebrow', label: 'Eyebrow' },
        { key: 'lead', label: 'Heading' },
        { key: 'italic', label: 'Heading (italic)' },
        { key: 'note', label: 'Small print' },
      ],
      experience: [
        { key: 'eyebrow', label: 'Eyebrow' },
        { key: 'lead', label: 'Heading' },
        { key: 'italic', label: 'Heading (italic)' },
      ],
      access: [
        { key: 'eyebrow', label: 'Eyebrow' },
        { key: 'lead', label: 'Heading' },
        { key: 'italic', label: 'Heading (plain)' },
        { key: 'buttonLabel', label: 'Button' },
        {
          key: 'endpoint',
          label: 'Form endpoint',
          hint: 'where emails POST to',
        },
        { key: 'note', label: 'Small print' },
      ],
      meta: [
        {
          key: 'url',
          label: 'Site address',
          hint: 'your live domain, used by link previews',
        },
        { key: 'title', label: 'Preview title' },
        { key: 'jobTitle', label: 'Job title', hint: 'for search results' },
      ],
      resume: [
        { key: 'file', label: 'Resume file', hint: 'set by the drop zone' },
        { key: 'fileLabel', label: 'Resume saves as' },
        { key: 'buttonLabel', label: 'Resume button' },
        { key: 'cvFile', label: 'CV file', hint: 'set by the drop zone' },
        { key: 'cvFileLabel', label: 'CV saves as' },
        { key: 'cvButtonLabel', label: 'CV button' },
      ],
    },
    // Blocks that are a list of rows rather than a set of fields.
    rowsByBlock: {
      socials: {
        keys: ['label', 'icon', 'href'],
        blank: { label: 'Link', icon: 'link', href: 'https://' },
      },
      stats: { keys: ['value', 'label'], blank: { value: '0', label: 'Stat' } },
      nav: { keys: ['label', 'href'], blank: { label: 'Section', href: '#work' } },
    },
    stringList: { hero: 'roles' },
    descriptionByBlock: {
      hero: { key: 'description', label: 'Intro paragraph' },
      access: { key: 'subtext', label: 'Invitation' },
      meta: { key: 'description', label: 'Preview description' },
      holdings: { key: 'subtext', label: 'Subtext' },
      experience: { key: 'subtext', label: 'Subtext' },
    },
  },
  projects: {
    label: 'Work',
    shape: 'list',
    hint: 'Selected Work cards, order pairs with the Images tab',
    fields: [
      { key: 'title', label: 'Title', hint: 'Shown on the card' },
      { key: 'meta', label: 'Card line', hint: 'The line under the title' },
      { key: 'year', label: 'Year', hint: 'Panel only' },
      { key: 'role', label: 'Role', hint: 'Panel only' },
      { key: 'href', label: 'Link', hint: 'URL or #anchor' },
      { key: 'linkLabel', label: 'Button label', hint: 'Panel button' },
    ],
    tags: 'plain',
    description: { label: 'Description', hint: 'blank line = new paragraph' },
  },
  skills: {
    label: 'Skills',
    shape: 'list',
    hint: 'One column per group in the skills matrix',
    fields: [{ key: 'group', label: 'Group', hint: 'the column heading' }],
    tags: null,
    // `items` is the list of skills; the tags editor below handles it.
    listKey: 'items',
    listLabel: 'Skills',
  },
  decisions: {
    label: 'Thinking',
    shape: 'list',
    hint: 'Situations and how you approach them',
    fields: [{ key: 'question', label: 'Situation', hint: 'shown in the list' }],
    tags: null,
    listKey: 'principles',
    listLabel: 'Principles',
    description: { label: 'Answer', hint: 'blank line = new paragraph', key: 'answer' },
  },
  gallery: {
    label: 'Playground',
    shape: 'list',
    hint: 'The generative tiles, drawn in canvas',
    fields: [
      { key: 'title', label: 'Title', hint: 'shown on the tile' },
      { key: 'kind', label: 'Drawing', choices: GENERATIVE_KINDS },
    ],
    tags: null,
    description: { label: 'Caption', hint: 'shown when the tile is opened', key: 'caption' },
  },
  journal: {
    label: 'Journal',
    shape: 'list',
    hint: 'Journal entries; without a photo each gets a drawn icon',
    fields: [
      { key: 'title', label: 'Title', hint: 'Shown on the pill' },
      {
        key: 'icon',
        label: 'Icon',
        hint: 'blank picks one from the title',
        choices: JOURNAL_ICON_NAMES,
      },
    ],
    tags: 'objects',
    description: { label: 'Description', hint: 'the line under the title' },
  },
  sections: {
    label: 'Headings',
    shape: 'map',
    hint: 'The eyebrow, heading and subtext of each section',
    fields: [
      { key: 'eyebrow', label: 'Eyebrow', hint: 'small caps label' },
      { key: 'lead', label: 'Heading', hint: 'plain words' },
      { key: 'italic', label: 'Heading (italic)', hint: 'the serif word' },
      { key: 'actionLabel', label: 'Button label', hint: '' },
    ],
    tags: null,
    description: { label: 'Subtext', hint: 'the paragraph under the heading' },
  },
};

const api = async (route, options) => {
  const res = await fetch(`/__content/${route}`, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
};

const media = async (route, options) => {
  const res = await fetch(`/__media/${route}`, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
};

const post = (payload) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
});

/**
 * Apply the same permutation to the images that pair with these entries, so
 * moving entry 3 to the front moves its photos too.
 */
async function reorderPairedImages(target, order) {
  const identity = order.every((from, to) => from === to);
  if (identity) return;

  if (target === 'projects') {
    const { groups } = await media('groups?folder=work');
    if (groups.length < order.length) return;
    const names = order.map((from) => groups[from]?.name).filter(Boolean);
    if (names.length !== groups.length) return;
    await media('reordergroups', post({ folder: 'work', names }));
    return;
  }

  if (target === 'journal') {
    const { files } = await media('list?folder=journal');
    if (files.length < order.length) return;
    const next = order.map((from) => files[from]).filter(Boolean);
    if (next.length !== files.length) return;
    await media('reorder', post({ folder: 'journal', files: next }));
  }
}

/**
 * Drop a PDF, get it written into public/ and its path filled in. Saves the
 * three-step dance of exporting, moving the file by hand and typing the path.
 */
function DocumentDrop({ title, current, onPath, onBusy, onError }) {
  const [over, setOver] = useState(false);

  const upload = async (fileList) => {
    const file = [...fileList].find((item) => /\.pdf$/i.test(item.name));
    if (!file) {
      onError(`${title} needs to be a PDF.`);
      return;
    }

    onBusy(true);
    try {
      const { path } = await media('document', {
        method: 'POST',
        headers: { 'x-filename': file.name },
        body: file,
      });
      onPath(path, file.name);
    } catch (error) {
      onError(error.message);
    } finally {
      onBusy(false);
    }
  };

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        upload(event.dataTransfer.files);
      }}
      className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed px-3 py-4 text-center text-[11px] transition-colors ${
        over
          ? 'border-sky-400 bg-sky-400/10 text-sky-200'
          : 'border-white/20 text-white/50 hover:border-white/40 hover:text-white/70'
      }`}
    >
      <input
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(event) => {
          upload(event.target.files);
          event.target.value = '';
        }}
      />
      <span>Drop your {title} PDF here, or click to browse</span>
      {current && <span className="text-white/35">now: {current}</span>}
    </label>
  );
}

const Label = ({ children, hint }) => (
  <span className="mb-1 flex items-baseline justify-between gap-2">
    <span className="text-[11px] text-white/70">{children}</span>
    {hint && <span className="text-[10px] text-white/30">{hint}</span>}
  </span>
);

const inputClass =
  'w-full rounded-md border border-white/15 bg-black/40 px-2 py-1.5 text-[12px] text-white outline-none focus:border-sky-400/70';

const tagText = (tags = []) =>
  tags.map((tag) => (typeof tag === 'string' ? tag : tag.name)).join(', ');

/** Keep a journal tag's colour class when only its name was edited. */
const parseTags = (text, kind, previous = []) => {
  const names = text
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);

  if (kind === 'plain') return names;

  return names.map((name, i) => {
    const existing = previous[i];
    return typeof existing === 'object' && existing !== null
      ? { ...existing, name }
      : { name, colorClass: 'bg-white/5 border-white/10 text-white/70' };
  });
};

export default function CopyPanel({ onBusy, onError }) {
  const [target, setTarget] = useState('site');
  const [data, setData] = useState(null);
  const [index, setIndex] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  // Bumped whenever the data is replaced wholesale, so the uncontrolled tags
  // field below remounts with fresh text.
  const [version, setVersion] = useState(0);
  // Where each visible entry came from, so Save can move its images the same
  // way. Reset to identity every time the file is (re)loaded.
  const [order, setOrder] = useState([]);
  // Which file the loaded data actually came from. The selected target changes
  // synchronously while the fetch is in flight, so rendering off `target` alone
  // would run list code against map data for a frame — and crash.
  const [loadedFor, setLoadedFor] = useState(null);
  const dragIndex = useRef(null);

  const spec = TARGETS[target];

  const load = useCallback(
    async (name, signal) => {
      try {
        const { entries } = await api(name);
        if (signal?.aborted) return;
        setData(entries);
        setLoadedFor(name);
        setIndex(0);
        setDirty(false);
        setOrder(Array.isArray(entries) ? entries.map((_, i) => i) : []);
        setVersion((v) => v + 1);
      } catch (error) {
        if (!signal?.aborted) onError(error.message);
      }
    },
    [onError]
  );

  useEffect(() => {
    const controller = new AbortController();
    // Loading the chosen file is the point of this effect; the state write
    // happens after an await, not synchronously during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(target, controller.signal);
    return () => controller.abort();
  }, [load, target]);

  useEffect(() => {
    if (!saved) return undefined;
    const id = window.setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(id);
  }, [saved]);

  const isList = Array.isArray(data);

  if (!data || loadedFor !== target) {
    return (
      <section>
        <div className="mb-3 flex gap-1">
          {Object.entries(TARGETS).map(([id, item]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTarget(id)}
              className={`flex-1 rounded-md px-2 py-1 text-[11px] transition-colors ${
                target === id
                  ? 'bg-white/15 text-white'
                  : 'bg-white/5 text-white/50 hover:text-white/80'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-white/40">Loading copy…</p>
      </section>
    );
  }

  const keys = isList ? data.map((_, i) => i) : Object.keys(data);
  const current = isList ? data[index] ?? {} : data[keys[index]] ?? {};

  const update = (key, value) => {
    setData((currentData) => {
      if (isList) {
        return currentData.map((item, i) =>
          i === index ? { ...item, [key]: value } : item
        );
      }
      const name = keys[index];
      return { ...currentData, [name]: { ...currentData[name], [key]: value } };
    });
    setDirty(true);
  };

  const move = (from, to) => {
    if (from === to || !isList) return;
    setData((currentData) => {
      const next = [...currentData];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setOrder((currentOrder) => {
      const next = [...currentOrder];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setIndex(to);
    setDirty(true);
    setVersion((v) => v + 1);
  };

  const save = async () => {
    onBusy(true);
    try {
      // Blank fields are dropped by the server, so clearing one removes it.
      const { entries } = await api(target, post({ entries: data }));
      // Images follow the entries, or the pairing silently drifts.
      if (isList) await reorderPairedImages(target, order);
      setData(entries);
      setDirty(false);
      setOrder(entries.map((_, i) => i));
      setVersion((v) => v + 1);
      setSaved(true);
    } catch (error) {
      onError(error.message);
    } finally {
      onBusy(false);
    }
  };

  const addEntry = () => {
    const blank =
      target === 'decisions'
        ? { question: 'New situation' }
        : target === 'skills'
        ? { group: 'New group' }
        : target === 'gallery'
          ? { title: 'Untitled', kind: 'network' }
          : { title: 'Untitled' };
    setData((currentData) => [...currentData, blank]);
    setOrder((currentOrder) => [...currentOrder, currentOrder.length]);
    setIndex(data.length);
    setDirty(true);
  };

  const removeEntry = () => {
    setData((currentData) => currentData.filter((_, i) => i !== index));
    setOrder((currentOrder) => currentOrder.filter((_, i) => i !== index));
    setIndex((i) => Math.max(0, i - 1));
    setDirty(true);
  };

  // The Site tab's blocks differ from one another: some are a set of fields,
  // some are a list of rows (socials, stats, nav), one has rotating words.
  const blockKey = keys[index];
  const rowSpec = spec.rowsByBlock?.[blockKey];
  const stringListKey = spec.stringList?.[blockKey];
  const blockFields = spec.fieldsByBlock
    ? spec.fieldsByBlock[blockKey] ?? []
    : spec.fields;
  const blockDescription = spec.descriptionByBlock
    ? spec.descriptionByBlock[blockKey]
    : spec.description && {
        // A target may name its own field (the playground stores `caption`).
        key:
          spec.description.key ?? (target === 'sections' ? 'subtext' : 'description'),
        label: spec.description.label,
        hint: spec.description.hint,
      };

  const updateRow = (rowIndex, field, value) => {
    setData((currentData) => ({
      ...currentData,
      [blockKey]: currentData[blockKey].map((row, i) =>
        i === rowIndex ? { ...row, [field]: value } : row
      ),
    }));
    setDirty(true);
  };

  const addRow = () => {
    setData((currentData) => ({
      ...currentData,
      [blockKey]: [...currentData[blockKey], { ...rowSpec.blank }],
    }));
    setDirty(true);
  };

  const removeRow = (rowIndex) => {
    setData((currentData) => ({
      ...currentData,
      [blockKey]: currentData[blockKey].filter((_, i) => i !== rowIndex),
    }));
    setDirty(true);
  };

  const chipLabel = (key, i) =>
    isList
      ? `${i + 1}. ${data[i].title || data[i].group || data[i].question || 'Untitled'}`
      : key;

  return (
    <section>
      <div className="mb-3 flex gap-1">
        {Object.entries(TARGETS).map(([id, item]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTarget(id)}
            className={`flex-1 rounded-md px-2 py-1 text-[11px] transition-colors ${
              target === id
                ? 'bg-white/15 text-white'
                : 'bg-white/5 text-white/50 hover:text-white/80'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="mb-2 text-[11px] text-white/40">
        {spec.hint}
        {isList && ' · drag to reorder'}
      </p>

      <div className="mb-3 flex flex-wrap gap-1">
        {keys.map((key, i) => (
          <button
            key={key}
            type="button"
            draggable={isList}
            onDragStart={() => {
              dragIndex.current = i;
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const from = dragIndex.current;
              dragIndex.current = null;
              if (from !== null) move(from, i);
            }}
            onClick={() => setIndex(i)}
            className={`max-w-[9rem] truncate rounded-md px-2 py-1 text-[11px] transition-colors ${
              i === index
                ? 'bg-white/15 text-white'
                : 'bg-white/5 text-white/50 hover:text-white/80'
            } ${isList ? 'cursor-grab active:cursor-grabbing' : ''}`}
          >
            {chipLabel(key, i)}
          </button>
        ))}
        {isList && (
          <button
            type="button"
            onClick={addEntry}
            title="Add an entry"
            className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-white/50 hover:text-white/80"
          >
            +
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        {rowSpec ? (
          <div className="flex flex-col gap-2">
            {(Array.isArray(current) ? current : []).map((row, rowIndex) => (
              <div key={rowIndex} className="rounded-lg border border-white/10 p-2">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] text-white/50">
                    {row.label || `Row ${rowIndex + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeRow(rowIndex)}
                    className="text-[11px] text-white/30 hover:text-red-300"
                  >
                    remove
                  </button>
                </div>
                <div className="flex flex-col gap-1.5">
                  {rowSpec.keys.map((field) =>
                    field === 'icon' ? (
                      <select
                        key={field}
                        value={row.icon ?? 'link'}
                        onChange={(e) => updateRow(rowIndex, 'icon', e.target.value)}
                        className={inputClass}
                      >
                        {ICON_NAMES.map((icon) => (
                          <option key={icon} value={icon} className="bg-black">
                            {icon}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        key={field}
                        type="text"
                        placeholder={field}
                        value={row[field] ?? ''}
                        onChange={(e) => updateRow(rowIndex, field, e.target.value)}
                        className={inputClass}
                      />
                    )
                  )}
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addRow}
              className="rounded-lg border border-dashed border-white/20 py-1.5 text-[11px] text-white/50 hover:border-white/40 hover:text-white/80"
            >
              + Add
            </button>
          </div>
        ) : (
          blockFields.map((field) => (
            <label key={field.key} className="block">
              <Label hint={field.hint}>{field.label}</Label>
              {field.choices ? (
                <select
                  value={current[field.key] ?? ''}
                  onChange={(e) => update(field.key, e.target.value)}
                  className={inputClass}
                >
                  <option value="" className="bg-black">
                    auto from title
                  </option>
                  {field.choices.map((choice) => (
                    <option key={choice} value={choice} className="bg-black">
                      {choice}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={current[field.key] ?? ''}
                  onChange={(e) => update(field.key, e.target.value)}
                  className={inputClass}
                />
              )}
            </label>
          ))
        )}

        {target === 'site' && blockKey === 'resume' && (
          <div className="flex flex-col gap-2">
            <DocumentDrop
              title="resume"
              current={current.file}
              onBusy={onBusy}
              onError={onError}
              onPath={(filePath, originalName) => {
                update('file', filePath);
                if (!current.fileLabel) update('fileLabel', originalName);
              }}
            />
            <DocumentDrop
              title="CV"
              current={current.cvFile}
              onBusy={onBusy}
              onError={onError}
              onPath={(filePath, originalName) => {
                update('cvFile', filePath);
                if (!current.cvFileLabel) update('cvFileLabel', originalName);
              }}
            />
          </div>
        )}

        {stringListKey && (
          <label className="block">
            <Label hint="comma separated">Rotating words</Label>
            <input
              key={`words-${index}-${version}`}
              type="text"
              defaultValue={(current[stringListKey] ?? []).join(', ')}
              onChange={(e) =>
                update(
                  stringListKey,
                  e.target.value
                    .split(',')
                    .map((word) => word.trim())
                    .filter(Boolean)
                )
              }
              className={inputClass}
            />
          </label>
        )}

        {spec.listKey && !rowSpec && (
          <label className="block">
            <Label hint="comma separated">{spec.listLabel}</Label>
            {/* Uncontrolled, same reason as the tags field below. */}
            <input
              key={`list-${target}-${index}-${version}`}
              type="text"
              defaultValue={(current[spec.listKey] ?? []).join(', ')}
              onChange={(e) =>
                update(
                  spec.listKey,
                  e.target.value
                    .split(',')
                    .map((item) => item.trim())
                    .filter(Boolean)
                )
              }
              className={inputClass}
            />
          </label>
        )}

        {spec.tags && !rowSpec && (
          <label className="block">
            <Label hint="comma separated">Tags</Label>
            {/*
              Uncontrolled on purpose: a controlled field would re-render from
              the parsed array and swallow the comma as you type it.
            */}
            <input
              key={`tags-${target}-${index}-${version}`}
              type="text"
              defaultValue={tagText(current.tags)}
              onChange={(e) =>
                update('tags', parseTags(e.target.value, spec.tags, current.tags))
              }
              className={inputClass}
            />
          </label>
        )}

        {blockDescription && !rowSpec && (
          <label className="block">
            <Label hint={blockDescription.hint}>{blockDescription.label}</Label>
            <textarea
              rows={isList ? 7 : 3}
              value={current[blockDescription.key] ?? ''}
              onChange={(e) => update(blockDescription.key, e.target.value)}
              className={`${inputClass} resize-y leading-relaxed`}
            />
          </label>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={save}
          disabled={!dirty}
          className="rounded-md bg-sky-500/80 px-3 py-1.5 text-[11px] text-white disabled:opacity-35"
        >
          {dirty ? 'Save' : saved ? 'Saved' : 'No changes'}
        </button>
        <button
          type="button"
          onClick={() => load(target)}
          className="rounded-md bg-white/5 px-3 py-1.5 text-[11px] text-white/60 hover:text-white"
        >
          Revert
        </button>
        {isList && data.length > 1 && (
          <button
            type="button"
            onClick={removeEntry}
            className="ml-auto rounded-md px-2 py-1.5 text-[11px] text-white/40 hover:text-red-300"
          >
            Delete entry
          </button>
        )}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-white/40">
        Edits and drags stay in this panel until you Save, which writes the file
        and moves the paired images to match, so the page updates then.
        Revert discards. None of this exists in a production build.
      </p>
    </section>
  );
}
