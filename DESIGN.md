# Design plan

**The job:** in 10 seconds a visitor knows who Aaron is, has seen Nota and Tally, and knows what is next.

## Colour

Taken from a histology slide, because that is the world this portfolio is heading into.

| Role | Light | Dark | From |
| --- | --- | --- | --- |
| Page | `#f4f1ec` | `#131017` | slide glass |
| Tile | `#fffdfa` | `#1d1923` | |
| Ink | `#1c1822` | `#f4f0f2` | hematoxylin, nearly black with some violet |
| Accent | `#be2360` | `#c92a68` | eosin, the pink stain |

The accent is only for things that are live: open to work, happening now, lit up, focused.
Project art brings its own colour and stays inside its panel.

## Type

Onest for everything, DM Mono for data only (time, tags, status, placeholders).
Headlines are medium weight with tight tracking. Sentence case everywhere.

## One visual language: cells and threads

Every graphic is built from two parts, both borrowed from the lab bench and the network diagram.

- **Cell**: a small square with rounded corners (radius about a quarter of its side, or a full circle when it is a coin). Map dots, QR modules and the DNA are all cells.
- **Thread**: a hairline bezier, 1 to 1.5px, round caps, `--wire` at rest and `--accent-text` when live. City arcs and skill connections are all threads.

Cells move, threads draw. A live thread carries one glint of light, once, and only when touched. Nothing loops except the headline gradient and the map pin, and both stop off screen.

Violet to pink (`--stain-1` to `--stain-3`) is for the headline and for cells that are "on". Everything resting is `--cell-idle`.

## Layout, phone first

One column on phones. Two small tiles may sit side by side.

```
375                       1440
+-------------------+     +--------------------------+--------------+
| photo  name       |     | photo name               | how it all   |
| headline          |     | I build full stack apps. | connects     |
| [See projects]    |     | Healthcare is next.      | Nota   Tally |
+-------------------+     +-------+-----------+------+---+----------+
| Open to Summer... |     | co-op | building  | want into| flexible |
| Nota, Tally       |     +-------+-----------+----------+----------+
| how it connects   |     | Nota (7)                 | Tally (5)    |
| building          |     | now, and next                           |
| want | flexible   |     | two licenses, plain cards               |
| timeline ...      |     | about (8)                | tools (4)    |
[ dock ]                  | contact                  | DNA / QR     |
```

## Motion

- First load: hero tiles rise once. After that things move because someone touched them, or once when a graphic first comes into view.
- Tile to case study: card and art are shared elements, 450ms. On phones it ends as a full screen sheet.
- One special moment only: the DNA in the contact tile. It flows without stopping and its cells become a QR code on tap (`components/contact/DnaCode.tsx`). The small map gathers itself once when seen. Everything else stays calm.
- Every project has its own "How it works", made from things in that app's world, never from boxes and arrows: a marked up lecture for Nota, a receipt for Tally, a wall of frosted glass for Murmur. They sit in `components/projects/how`, with their words in `content/how`. They make sense as a still picture and only move when touched.
- Project screens are real, use sample data, and are saved at two to three times the size they show at.
- Hover effects have a tap version with a small hint. Tilt and glow are mouse only. Lenis is desktop only.
- Reduced motion: states switch with no movement.

## Generic things to avoid

| Easy answer | What we do instead |
| --- | --- |
| Rainbow gradient headline | Three stain colours, violet to pink, slow, always readable |
| Force graph hairball | Two apps, curves that leave from one point, nothing behind a label |
| World map with random arcs | Canada in cells, one pin, thin threads out |
| An animation in every section | One, the DNA, in one small place |
