import { useEffect, useRef } from 'react';
import { drawTile } from '../../generative';

/**
 * One canvas tile in the visual playground.
 *
 * A still frame is painted on mount so the wall is never blank; the animation
 * runs only while the tile is hovered, focused or expanded, which keeps six
 * canvases off the main thread for almost all of a visit. Colours are read from
 * the stylesheet rather than hardcoded, so the tiles follow the site's theme.
 */

function readPalette(element) {
  const styles = getComputedStyle(element);
  const read = (name, fallback) =>
    styles.getPropertyValue(name).trim() || fallback;

  const accent = read('--spark-1', '#8FB6D8');

  return {
    accent,
    second: read('--spark-2', '#9E8FD0'),
    // A wash of the accent, built from the token rather than hardcoded, so the
    // tiles follow the theme instead of drifting from it.
    faint: `color-mix(in srgb, ${accent} 12%, transparent)`,
    faintLine: `hsla(${read('--text', '0 0% 96%')} / 0.12)`,
  };
}

export default function GenerativeTile({
  kind,
  seed = 1,
  active = false,
  className = '',
}) {
  const canvasRef = useRef(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext('2d');
    const palette = readPalette(canvas);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let running = true;

    const paint = (time) => {
      const size = canvas.clientWidth;
      if (!size) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawTile(context, kind, size, time, palette, seed);
    };

    // Seeded from the tile index rather than the clock, so the still frame is
    // the same every load.
    const START = 0.6;
    paint(START);

    if (active && !reduced) {
      const began = performance.now();
      const tick = (now) => {
        if (!running) return;
        paint(START + (now - began) / 1000);
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    }

    const onResize = () => paint(START);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      running = false;
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [kind, seed, active]);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}
