import { DAYS, moods, spells, strength } from "@/content/how/murmur";

/** One day is this many pixels wide, on every screen. */
export const PITCH = 15;
export const WORLD = DAYS * PITCH;
/** The ribbon is drawn this tall, then stretched to fit. */
export const TALL = 200;

const lane = (mood: string) => moods.findIndex((m) => m.id === mood);
/** Middle of a mood's lane, from 0 at the top to 1. */
export const laneAt = (index: number) => 0.145 + index * 0.225;

const ease = (u: number) => u * u * (3 - 2 * u);
const REACH = 2.9; // days a turn takes on each side
const EVENING = 0.98; // where in the day the line stands

/**
 * The ribbon as it looks on one evening, drawn from that day and the ones before it.
 * A turn only shows once it has begun, so the ribbon never leans towards what comes next.
 */
export function ribbonOn(today: number) {
  const known = spells.filter((s) => s.from <= today).map((s) => ({ ...s, to: Math.min(s.to, today) }));
  const end = today + 1;

  /** Middle of the ribbon at a moment, from 0 at the top to 1. */
  const middle = (t: number) => {
    let at = laneAt(lane(known[0].mood));
    for (const [i, spell] of known.slice(1).entries()) {
      const start = spell.from - REACH;
      if (t <= start) break;
      const from = laneAt(lane(known[i].mood));
      const to = laneAt(lane(spell.mood));
      const done = Math.min(spell.from + REACH, today + EVENING);
      at = from + (to - from) * ease(Math.min(1, (t - start) / (done - start)));
    }
    return at;
  };
  /** Half the thickness. The two edges ripple apart a little, like a real ribbon. */
  const half = (t: number, at: number) => {
    const day = Math.max(0, Math.min(today, t - 0.5));
    const i = Math.floor(day);
    const now = strength[i] + ((strength[Math.min(i + 1, today)] ?? 0) - strength[i]) * ease(day - i);
    return now * (32 + 3.5 * Math.sin(t * 1.9 + at * 2.2));
  };

  const steps = Array.from({ length: end * 4 + 1 }, (_, i) => i / 4);
  /** A line along the ribbon, from -1 at its upper edge to 1 at its lower one. */
  const along = (at: number) =>
    steps.map((t) => `${(t * PITCH).toFixed(1)} ${(middle(t) * TALL + half(t, at) * at).toFixed(1)}`);
  const line = (at: number) => `M${along(at).join("L")}`;

  return {
    body: `M${along(-1).join("L")}L${along(1).reverse().join("L")}Z`,
    under: line(1),
    light: line(-0.72),
    shine: line(-0.45),
    threads: [line(-0.1), line(0.25), line(0.58)],
    /** Where today's mood wears its colour. It melts into grey inside each turn. */
    colour: moods.map(({ id }) =>
      known
        .filter((s) => s.mood === id)
        .flatMap((s) => [
          [s.from - 2.4, 0],
          [Math.min(s.from + 1.4, today + 0.5), 1],
          ...(s.to === today
            ? [[DAYS, 1]]
            : [
                [s.to - 0.8, 1],
                [s.to + 3.4, 0],
              ]),
        ])
        .map(([day, opacity]) => ({ at: Math.max(0, Math.min(1, day / DAYS)), opacity })),
    ),
    now: middle(today + EVENING),
  };
}
