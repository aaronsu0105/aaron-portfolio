/**
 * Murmur's "How it works": the glass wall.
 *
 * The rules are Murmur's own. A decision is made at 9 pm in New York on a trading day, using only what was out by then:
 *   prices             30 minutes after the close, so today counts
 *   news               a day's count is used from noon UTC the next day, so the newest is yesterday
 *   attention          a day's Wikipedia views are used 48 hours later, so the newest is two days ago
 *   jobs, inflation    a month's figures are used once the next month has ended
 * The moods, prices and counts below are invented, and so is the spring they happen in.
 */

export type MoodId = "calm" | "optimism" | "hype" | "fear";

export const moods: { id: MoodId; name: string }[] = [
  { id: "calm", name: "Calm" },
  { id: "optimism", name: "Optimism" },
  { id: "hype", name: "Hype" },
  { id: "fear", name: "Fear" },
];

/** Days are counted from Monday, April 21. No year, because it never happened. */
export const DAYS = 56;
const MONTHS = [
  { name: "April", short: "Apr", days: 30 },
  { name: "May", short: "May", days: 31 },
  { name: "June", short: "Jun", days: 30 },
];
const FIRST = 20; // April 21, counted from 0
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const HOLIDAYS = [35]; // Memorial Day, US markets closed

export const weekday = (day: number) => WEEK[((day % 7) + 7) % 7];
export function dateOf(day: number) {
  let left = FIRST + day;
  let month = 0;
  while (left >= MONTHS[month].days) left -= MONTHS[month++].days;
  return { month, name: MONTHS[month].name, short: MONTHS[month].short, date: left + 1 };
}

/** Murmur only decides on days the US market was open. */
export const evenings = Array.from({ length: DAYS }, (_, day) => day).filter(
  (day) => day % 7 < 5 && !HOLIDAYS.includes(day),
);
/** Tuesday, May 20. */
export const START = evenings.indexOf(29);

/** Runs of one mood: which one, its first day and its last. */
export const spells: { mood: MoodId; from: number; to: number }[] = [
  { mood: "optimism", from: 0, to: 3 },
  { mood: "fear", from: 4, to: 10 },
  { mood: "calm", from: 11, to: 19 },
  { mood: "hype", from: 20, to: 32 },
  { mood: "fear", from: 33, to: 42 },
  { mood: "optimism", from: 43, to: 55 },
];
export const moodOn = (day: number) => spells.find((spell) => day <= spell.to)!.mood;

/** How strong the mood is each day, 0 to 1. It is the thickness of the ribbon. */
// prettier-ignore
export const strength = [
  0.6, 0.66, 0.58, 0.5, 0.62, 0.84, 0.74, 0.92, 0.78, 0.7, 0.52, 0.44, 0.5, 0.56, 0.6, 0.56, 0.5, 0.46, 0.42, 0.44, 0.52, 0.62, 0.78, 0.72, 0.86, 0.94,
  0.84, 0.98, 0.88, 0.94, 1, 0.86, 0.66, 0.6, 0.78, 0.92, 0.84, 0.96, 0.8, 0.7, 0.74, 0.6, 0.48, 0.42, 0.4, 0.46, 0.52, 0.5, 0.46, 0.5, 0.54,
  0.5, 0.46, 0.44, 0.46, 0.44,
];
/** Closing price of an invented share, one for each trading day. */
// prettier-ignore
export const closes = [
  41, 43, 42, 45, 44, 46, 49, 47, 48, 51, 50, 47, 49, 52, 54, 53, 56, 54, 51, 53, 55, 58, 57, 54, 55, 59, 57, 58, 61, 58, 60, 57, 59, 62, 61, 63, 60,
  62, 64,
];
/** How loud the news was each day, in sheets of paper from 1 to 4. */
// prettier-ignore
export const news = [
  2, 1, 2, 2, 1, 1, 1, 2, 2, 1, 2, 3, 1, 1, 2, 2, 3, 2, 2, 1, 1, 3, 3, 2, 4, 3, 2, 2, 3, 4, 3, 4, 3, 2, 1, 2, 4, 4, 3, 4, 2, 2, 3, 2, 2, 1, 2, 1, 1,
  2, 2, 1, 2, 2, 1, 1,
];
/** How many people looked the company up each day, from 1 to 5. */
// prettier-ignore
export const attention = [
  2, 2, 3, 2, 2, 1, 1, 2, 3, 2, 2, 3, 2, 1, 2, 3, 3, 4, 3, 2, 2, 4, 4, 5, 4, 5, 3, 3, 4, 5, 5, 4, 5, 3, 3, 3, 5, 5, 4, 4, 3, 2, 3, 3, 2, 2, 3, 2, 1,
  1, 2, 2, 3, 2, 1, 1,
];

/** The newest month of jobs and inflation figures in use, and the one everybody is waiting for. */
const REPORTS = [
  { newest: "February", short: "Feb", waiting: "March", next: "Mar", after: "April\u00a030" },
  { newest: "March", short: "Mar", waiting: "April", next: "Apr", after: "May\u00a031" },
  { newest: "April", short: "Apr", waiting: "May", next: "May", after: "June\u00a030" },
];
export type Row = {
  id: "prices" | "news" | "attention" | "economy";
  name: string;
  upTo: string;
  /** Written on the glass: when the next piece arrives. */
  next: string;
  /** The same in short, for a phone. */
  late: string;
};

/** Everything the graphic says about one evening. */
export function evening(index: number) {
  const day = evenings[index];
  const { month, name, short, date } = dateOf(day);
  const mood = moodOn(day);
  const report = REPORTS[month];
  const nextOpen = evenings[index + 1] ?? day + 3;
  const seen = weekday(day - 2);
  const rows: Row[] = [
    { id: "prices", name: "Prices", upTo: "up to today", next: `Next: ${weekday(nextOpen)}’s close`, late: "On time" },
    { id: "news", name: "News", upTo: "up to yesterday", next: "Today’s count: tomorrow morning", late: "1 day behind" },
    { id: "attention", name: "Attention", upTo: `up to ${seen}`, next: "Always two days behind", late: "2 days behind" },
    {
      id: "economy",
      name: "Jobs, inflation",
      upTo: `up to ${report.newest}`,
      next: `${report.waiting}: after ${report.after}`,
      late: "Weeks behind",
    },
  ];
  return {
    day,
    mood,
    moodName: moods.find((m) => m.id === mood)!.name,
    pill: `${weekday(day).slice(0, 3)}, ${short} ${date}`,
    long: `${weekday(day)}, ${name} ${date}`,
    rows,
    /** In use, over but not in use yet, and still going. */
    months: [report.short, report.next, name],
    knows: [
      "Today’s closing prices",
      "News, counted up to yesterday",
      `Wikipedia views up to ${seen}`,
      `Jobs and inflation for ${report.newest}`,
    ],
    waits: [
      "How loud the news was today. That comes tomorrow morning.",
      "Wikipedia views for yesterday and today. They run two days behind.",
      `${report.waiting}’s jobs and inflation. To be safe, they only count after ${report.after}.`,
      "Everything after 9 pm.",
    ],
  };
}

export const words = {
  intro:
    "A test on the past is only fair if nobody peeks. So Murmur writes down two times for every fact: when it happened, and when you could have known it.",
  ask: "Drag the glass to another evening.",
  slider: "Evening",
  sample: "Invented example",
  at: "9 pm in New York",
  mood: "Crowd mood",
  glass: "Not known yet",
  knows: "Murmur knows",
  waits: "Still behind the glass",
  vault: {
    title: "The final test year",
    dates: ["Dec 23, 2025", "to Dec 22, 2026"],
    shut: "Never opened",
    knocked: "Still locked",
    label: "Try the lock on the final test year",
    said: "It stays locked. The final test year has never been opened.",
  },
  result: "And after all that care?",
  resultBody: "So far no model has shown a real trading edge. The app says so too.",
};
