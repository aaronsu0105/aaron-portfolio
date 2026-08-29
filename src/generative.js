/**
 * Drawings for the visual playground.
 *
 * Each one is a pure function of (context, size, time, palette) with a seeded
 * random source, so a tile looks identical on every load and every machine, and
 * animates by advancing `t` rather than by accumulating state.
 *
 * The subjects are deliberately from the work: a helix, a price path, dividing
 * cells, a sort mid-shuffle, sequencing coverage, an interaction network.
 */

export const GENERATIVE_KINDS = [
  'helix',
  'walk',
  'cells',
  'sort',
  'coverage',
  'network',
];

/** Deterministic RNG, so tiles never reshuffle between renders. */
function seeded(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------------ */

function helix(ctx, size, t, palette) {
  const turns = 2.6;
  const amplitude = size * 0.22;
  const steps = 150;

  // Rungs first so the strands sit over them.
  for (let i = 0; i <= steps; i += 6) {
    const p = i / steps;
    const y = p * size;
    const phase = p * Math.PI * 2 * turns + t;
    const x1 = size / 2 + Math.sin(phase) * amplitude;
    const x2 = size / 2 + Math.sin(phase + Math.PI) * amplitude;
    const depth = (Math.cos(phase) + 1) / 2;

    ctx.globalAlpha = 0.18 + depth * 0.5;
    ctx.strokeStyle = depth > 0.5 ? palette.accent : palette.second;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  [0, Math.PI].forEach((offset, strand) => {
    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const p = i / steps;
      const y = p * size;
      const x = size / 2 + Math.sin(p * Math.PI * 2 * turns + t + offset) * amplitude;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = strand === 0 ? palette.accent : palette.second;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  });
}

function walk(ctx, size, t, palette, seed) {
  const random = seeded(seed);
  const points = 160;
  const values = [];
  let value = 0;

  for (let i = 0; i < points; i += 1) {
    // A drifting random walk, with the wobble breathing over time.
    value += (random() - 0.48) * 1.6 + Math.sin(i * 0.09 + t) * 0.22;
    values.push(value);
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const toY = (v) => size * 0.85 - ((v - min) / (max - min || 1)) * size * 0.62;

  // Volatility band around the path.
  ctx.beginPath();
  values.forEach((v, i) => {
    const x = (i / (points - 1)) * size;
    const y = toY(v) - 14;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  for (let i = points - 1; i >= 0; i -= 1) {
    ctx.lineTo((i / (points - 1)) * size, toY(values[i]) + 14);
  }
  ctx.closePath();
  ctx.fillStyle = palette.faint;
  ctx.fill();

  ctx.beginPath();
  values.forEach((v, i) => {
    const x = (i / (points - 1)) * size;
    const y = toY(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Baseline and the last mark.
  ctx.strokeStyle = palette.faintLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.86);
  ctx.lineTo(size, size * 0.86);
  ctx.stroke();

  const lastY = toY(values[points - 1]);
  ctx.fillStyle = palette.second;
  ctx.beginPath();
  ctx.arc(size - 6, lastY, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function cells(ctx, size, t, palette, seed) {
  const random = seeded(seed);
  const count = 11;

  for (let i = 0; i < count; i += 1) {
    const radius = size * (0.06 + random() * 0.09);
    // Inset by the radius plus the drift, so a cell is never sliced by the
    // tile edge; clipped circles read as a rendering mistake.
    const margin = radius + size * 0.03;
    const span = size - margin * 2;
    const baseX = margin + random() * span;
    const baseY = margin + random() * span;
    const phase = random() * Math.PI * 2;

    const x = baseX + Math.sin(t + phase) * size * 0.02;
    const y = baseY + Math.cos(t + phase) * size * 0.02;

    // Membrane
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = palette.faint;
    ctx.fill();
    ctx.strokeStyle = i % 3 === 0 ? palette.second : palette.accent;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Nucleus, offset a little so the cell looks alive.
    ctx.beginPath();
    ctx.arc(x + radius * 0.18, y - radius * 0.12, radius * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? palette.second : palette.accent;
    ctx.globalAlpha = 0.5;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function sort(ctx, size, t, palette, seed) {
  const random = seeded(seed);
  const count = 22;
  const gap = 3;
  const width = (size - gap * (count - 1)) / count;

  // Start shuffled, then ease toward sorted and back, so the tile shows the
  // moment a sort is halfway done rather than a static bar chart.
  const shuffled = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const progress = (Math.sin(t * 0.6) + 1) / 2;

  shuffled.forEach((value, i) => {
    const target = i;
    const shown = lerp(value, target, progress);
    const height = ((shown + 1) / count) * size * 0.86;
    const x = i * (width + gap);

    // A sort settles from the left, so highlight everything the sweep has
    // passed. Highlighting whichever bars happen to sit near their index makes
    // the colour look arbitrary instead of like progress.
    const settled = i / count < progress;

    ctx.fillStyle = settled ? palette.accent : palette.second;
    ctx.globalAlpha = settled ? 0.9 : 0.4;
    ctx.fillRect(x, size - height, width, height);
  });

  // The sweep line itself, so the frame reads as a moment in a process.
  const sweep = progress * size;
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sweep, size * 0.06);
  ctx.lineTo(sweep, size);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function coverage(ctx, size, t, palette, seed) {
  const random = seeded(seed);
  const bins = 46;
  const width = size / bins;

  ctx.strokeStyle = palette.faintLine;
  ctx.lineWidth = 1;
  [0.3, 0.55, 0.8].forEach((line) => {
    ctx.beginPath();
    ctx.moveTo(0, size * line);
    ctx.lineTo(size, size * line);
    ctx.stroke();
  });

  for (let i = 0; i < bins; i += 1) {
    const centre = Math.exp(-Math.pow((i - bins * 0.45) / (bins * 0.28), 2));
    const noise = 0.55 + random() * 0.5;
    const breathe = 1 + Math.sin(t + i * 0.35) * 0.06;
    const height = size * 0.74 * centre * noise * breathe;

    ctx.fillStyle = i % 7 === 0 ? palette.second : palette.accent;
    ctx.globalAlpha = 0.35 + centre * 0.5;
    ctx.fillRect(i * width + 0.5, size - height, width - 1, height);
  }
  ctx.globalAlpha = 1;
}

function network(ctx, size, t, palette, seed) {
  const random = seeded(seed);
  const nodes = Array.from({ length: 13 }, () => ({
    x: size * (0.12 + random() * 0.76),
    y: size * (0.12 + random() * 0.76),
    r: 2 + random() * 3.5,
    phase: random() * Math.PI * 2,
  }));

  nodes.forEach((node) => {
    node.x += Math.sin(t + node.phase) * size * 0.012;
    node.y += Math.cos(t * 0.8 + node.phase) * size * 0.012;
  });

  // Edges only between near neighbours, so the graph reads as clustered.
  const reach = size * 0.34;
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const distance = Math.hypot(dx, dy);
      if (distance > reach) continue;

      ctx.globalAlpha = (1 - distance / reach) * 0.5;
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(nodes[i].x, nodes[i].y);
      ctx.lineTo(nodes[j].x, nodes[j].y);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1;
  nodes.forEach((node, i) => {
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
    ctx.fillStyle = i % 4 === 0 ? palette.second : palette.accent;
    ctx.fill();
  });
}

const DRAWERS = { helix, walk, cells, sort, coverage, network };

/**
 * Draw one tile. `size` is in CSS pixels; the caller handles devicePixelRatio.
 */
export function drawTile(ctx, kind, size, time, palette, seed = 1) {
  ctx.clearRect(0, 0, size, size);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const draw = DRAWERS[kind] ?? DRAWERS.network;
  draw(ctx, size, time, palette, seed);
}
