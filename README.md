# aaron-portfolio

Single-page portfolio built with React, Vite, Tailwind CSS v4, Framer Motion,
GSAP and hls.js.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

## Swapping the images

Every photo on the page comes from one of three folders, discovered
automatically at build time by [`src/media.js`](src/media.js):

| Folder | Feeds | Images used |
| --- | --- | --- |
| `src/assets/work/` | Selected Work — one project per loose file **or folder** | all of them |
| `src/assets/journal/` | Journal entry thumbnails | one per entry in `sidequests.json` |
| `src/assets/gallery/` | Explorations parallax gallery | all of them |

**The easy way:** run `npm run dev`, then click the **Content** button in the
bottom-right corner (or press `i`). On the **Images** tab, drag images from your
desktop onto a slot and they are written into the matching folder, numbered in
order. Drag thumbnails to reorder, hover one and click x to remove. The page
updates live as files land.

### Projects with several photos

Selected Work gets one drop zone per project. A project is either a **loose
file** (one image) or a **folder** inside `src/assets/work/` (several). Drop a
second image onto a single-image project and it becomes a folder automatically,
keeping its place in the order; **+ New project** creates an empty one.

A project with more than one photo reads as a binder: the card shows a photo
count, lifts its cover on hover to reveal the next image behind stacked page
edges, and opens into a gallery — arrows, arrow keys and a thumbnail strip —
above the write-up.

**The manual way:** drop files into the folders yourself. They sort by filename
(numeric-aware), so `01.jpg`, `02.jpg`, `10.jpg` order as expected.

A folder with too few images cycles them to fill its slots; an empty folder
falls back to the photos in `public/`.

### Selected Work cards

The grid is a justified bento: **block shapes come from the photos themselves.**
Within a row, block widths are proportional to the images' real aspect ratios,
so every block in that row lands at the same height, the row fills the width
exactly, and each block matches its own photo — a panorama gets a wide block, a
portrait a narrow one, and nothing is cropped or padded.

Image dimensions are read from the file headers at build time by
[`plugins/image-manifest.js`](plugins/image-manifest.js) (PNG, JPEG, GIF, WebP
and AVIF), so the layout is right on first paint instead of settling as images
load. The row builder lives in [`src/workLayout.js`](src/workLayout.js):

- `ROW_TARGET` — sum of ratios per row. Raise it for shorter, denser rows;
  lower it for bigger blocks.
- `MIN_RATIO` / `MAX_RATIO` — shapes past these (narrower than 1:2, wider than
  3.5:1) get a block of the clamped shape with the photo fitted inside it and a
  blurred copy behind, rather than distorting their row. No camera produces
  these, so ordinary photos always get an exact block.

A trailing row that is too short to justify keeps its natural scale and ends
with empty space, so one leftover photo never balloons across the page.

### Editing card copy

**The easy way:** run `npm run dev`, open the **Content** panel (bottom-right,
or press `i`) and pick the **Copy** tab. It edits three files, one per sub-tab:

| Sub-tab | File | What it holds |
| --- | --- | --- |
| Site | `src/site.json` | Your name, where you live, the rotating words, hero and footer copy, email, stats, nav links, the resume file, and the social links with their icons |
| Skills | `src/skills.json` | The skills matrix, one entry per column |
| Thinking | `src/decisions.json` | The situations and approaches in the decision engine |
| Playground | `src/gallery.json` | The generative tiles: title, drawing and caption |
| Work | `src/projects.json` | Selected Work card copy and write-ups |
| Journal | `src/sidequests.json` | Journal entries and their tags |
| Headings | `src/sections.json` | Eyebrow, heading, subtext and button label for Work, Journal and Explorations |

The **Site** tab covers the things that used to be buried in components: change
`Mississauga` to anywhere, retitle the buttons, swap an email, add or remove a
social link and pick its icon from a dropdown (github, linkedin, mail, x,
instagram, link). Stats and nav links are editable rows too.

Choose an entry, edit any field, hit Save — the file is written and the page
updates live. `+` adds an entry, and every field is validated first.

**Reordering:** drag the entry chips. The new order is held in the panel until
you Save, so you can try an arrangement and Revert if you don't like it. Saving
also renumbers the paired images to match, so a write-up never drifts away from
its photos.

**The manual way:** edit `src/projects.json` directly. Entries are matched to
images **by position** — first entry to first image, and so on.

```json
{
  "title": "Syndicate Protocol",
  "meta": "Full-stack — React, Node, Web3",
  "year": "2026",
  "role": "Solo build",
  "href": "https://syndicate-protocol.vercel.app",
  "linkLabel": "Open live site",
  "tags": ["React", "Node.js", "Web3"],
  "description": "First paragraph.\n\nSecond paragraph."
}
```

| Field | Where it shows |
| --- | --- |
| `title` | On the card, and as the panel heading |
| `meta` | The single line under the title on the card |
| `description` | **Detail panel only.** `\n\n` splits paragraphs |
| `year`, `role` | Small caps line above the panel heading |
| `tags` | Pills at the bottom of the panel |
| `href`, `linkLabel` | The panel's button; `href` may be a URL or an in-page anchor like `#experience` |

Only `title` and `meta` ever appear on the card itself. **Long copy goes in
`description`**, which opens in a detail panel on click — that is what keeps a
long write-up from stretching a block and breaking the row it sits in. A card
with no `description` stays a plain link straight to its `href`.

The number of cards is set by the **images**, not by this file: an image with no
matching entry still renders, titled from its filename (`03-golden-gate.jpg`
becomes "Golden Gate"), and an entry with no image waits until you add one.

The panel is powered by two Vite plugins, both marked `apply: 'serve'` so they
exist only on the dev server and are never part of a production build:
[`plugins/media-dropzone.js`](plugins/media-dropzone.js) writes images, and
only into the three folders above with an image extension;
[`plugins/content-editor.js`](plugins/content-editor.js) writes copy, and only
to `src/projects.json` with known fields inside length limits.

## Layout

- `src/sections/` — one file per page section, in render order in `src/App.jsx`
- `src/components/ui/` — shared primitives (gradient button, section header, HLS video)
- `src/components/dev/` — the Content panel (images + copy), excluded from production by `import.meta.env.DEV`
- `src/*.json` — content data (timeline, sidequests, portfolio weights)

## Before you deploy

The title, description, link-preview tags and JSON-LD are generated from
`src/site.json` at build time by [`plugins/meta-tags.js`](plugins/meta-tags.js),
so there is one field to change rather than three copies in the HTML: Content
panel, Copy, Site, `meta` block, **Site address**. Set it to your live domain
and rebuild.

They have to be generated at build time because the crawlers that read them
(LinkedIn, Slack, iMessage) do not run JavaScript.

`public/og.png` is the 1200x630 share card, rendered from the hero scene. To
regenerate it after a design change, ask for a new one rather than editing it by
hand.

## Analytics

`@vercel/analytics` is mounted in `App.jsx`. It reports **aggregate** traffic
once deployed on Vercel: page views, referrers, countries, devices. It sets no
cookies and it cannot tell you who an individual visitor was. The email gate on
the Thinking section is the part that tells you who.

## Keyboard

Cmd/Ctrl+K opens a palette that jumps to any section and opens your links. It
reads the same `nav`, `socials` and `resume` config as the rest of the site, so
adding a nav entry adds a command.

## Resume

The Resume section shows a download button **only when a file is set**, so the
page never links to a resume that is not there. To add yours:

Content panel, Copy tab, Site, `resume` block has **two drop zones**: one for
the short resume and one for the longer CV. Drop a PDF on either and it is
written into `public/`, the path is filled in for you, and Save publishes it.
Each button only appears on the site once its file is set, so you can run with
one or both. Dropping a file into `public/` by hand and typing the path still
works if you prefer.

The skills matrix beside it comes from `src/skills.json`, editable on the
Skills tab: one entry per column, with the skills as a comma separated list.

## Visual playground

The tiles are drawn in canvas, not photographed: `src/generative.js` holds six
seeded drawings (helix, price walk, cells, sort, coverage, network), each a pure
function of `(context, size, time, palette)` so a tile looks identical on every
load. Animation runs only while a tile is hovered, focused or expanded.

Colours come from the `--spark-1` / `--spark-2` tokens in `index.css`, so the
tiles follow the theme rather than drifting from it.

## Thinking, and the email gate

`src/decisions.json` holds the situations, answers and principles behind the
"Ask me something" panel. It is deliberately not a language model: every word is
yours, it costs nothing to run, and it cannot invent an opinion you do not hold.
If you later want a real model, this file is the knowledge base it would need.

The section sits behind an email form. Two things are true about it and both
matter:

- **It is a doorway, not a lock.** The site is static, so anything the browser
  can eventually show is readable by someone determined. What the gate buys is
  that the answers are in their own chunk rather than the main bundle, so a
  passer-by never has them, and that people who want in leave an address.
- **Nothing is stored by this site.** Addresses POST to whatever `endpoint` is
  set to in the Site tab, `access` block. Leave it blank and the gate still
  opens; it just collects nothing. A form service (Formspree, Getform, Tally)
  gives you an endpoint URL without needing a backend.

If the form fails, the visitor is let through anyway and told the address did
not send. Trapping someone behind a broken form is worse than missing a lead.

## Portfolio holdings

[`src/portfolio.json`](src/portfolio.json) holds **weights, not balances** —
percentages only, so no dollar figure is displayed or shipped in the bundle.
Weights should sum to 100; the ring and the table both derive from them.
