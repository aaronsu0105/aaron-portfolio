/**
 * Words and data for Nota's "How it works".
 *
 * The lecture is the sample that ships inside Nota (apps/desktop/src/lib/sampleLecture.ts),
 * quoted word for word with "…" where lines are left out. The numbers on the found
 * passages are the order Nota's own search gave them for these three questions.
 * The answers, the cards and the course outline are examples.
 */

export type Sentence = { id: string; text: string } | "…";

export const lecture = {
  label: "Sample lecture",
  title: "How Memory Works",
  sections: [
    {
      id: "curve",
      title: "The forgetting curve",
      sentences: [
        {
          id: "fastest",
          text: "In the 1880s Hermann Ebbinghaus measured his own memory for lists of nonsense syllables and found that forgetting is fastest soon after learning and then slows down.",
        },
        "…",
        {
          id: "flattens",
          text: "Each successful review flattens the curve: the information is forgotten more slowly the next time.",
        },
        {
          id: "soon",
          text: "The practical lesson is that the first review should come soon after learning, and later reviews can be spread further apart.",
        },
      ],
    },
    {
      id: "retrieval",
      title: "Retrieval practice",
      sentences: [
        "…",
        {
          id: "route",
          text: "Retrieval works because the act of recalling strengthens the route to the memory.",
        },
        {
          id: "familiar",
          text: "Rereading feels productive because the material looks familiar, but familiarity is not the same as being able to produce the answer.",
        },
      ],
    },
    {
      id: "spacing",
      title: "Spacing",
      sentences: [
        "…",
        {
          id: "hours",
          text: "Two hours spread over four days leads to better retention than the same two hours in a single evening.",
        },
        "…",
        {
          id: "fade",
          text: "a review that comes just as the material is starting to fade requires more effort to retrieve, and that effort strengthens the memory more.",
        },
      ],
    },
    {
      id: "summary",
      title: "Summary",
      sentences: ["…", { id: "beats", text: "Retrieval practice beats rereading, spacing beats cramming" }, "…"],
    },
  ] as { id: string; title: string; sentences: Sentence[] }[],
};

/** A passage the search found. `rank` is also its citation number, as in the app. */
export type Found = { rank: number; section: string; marks: string[]; used: boolean };

export type Question = {
  id: string;
  ask: string;
  /** The answer in pieces, each one followed by the passage it leans on. */
  answer: { text: string; cite: number }[];
  found: Found[];
  card: { front: string; back: string; from: string };
};

export const questions: Question[] = [
  {
    id: "testing",
    ask: "Why does testing myself beat rereading?",
    answer: [
      {
        text: "Pulling an answer out of your head strengthens the route back to it. Rereading only makes the page look familiar, and that isn't the same as knowing it.",
        cite: 1,
      },
      { text: "Each review you get right also slows the forgetting.", cite: 3 },
    ],
    found: [
      { rank: 1, section: "retrieval", marks: ["route", "familiar"], used: true },
      { rank: 2, section: "summary", marks: ["beats"], used: false },
      { rank: 3, section: "curve", marks: ["flattens"], used: true },
    ],
    card: {
      front: "Why can rereading fool you?",
      back: "The page looks familiar. That isn't the same as being able to produce the answer.",
      from: "Retrieval practice",
    },
  },
  {
    id: "cram",
    ask: "Can I just cram the night before?",
    answer: [
      {
        text: "You'd keep less of it. Two hours over four days beats the same two hours in one evening, because coming back as it fades takes more effort.",
        cite: 1,
      },
      { text: "Spend those sessions recalling, since that is what strengthens the memory.", cite: 3 },
    ],
    found: [
      { rank: 1, section: "spacing", marks: ["hours", "fade"], used: true },
      { rank: 2, section: "curve", marks: ["fastest"], used: false },
      { rank: 3, section: "retrieval", marks: ["route"], used: true },
    ],
    card: {
      front: "Two hours in one evening, or over four days?",
      back: "Over four days. You remember more from the same two hours.",
      from: "Spacing",
    },
  },
  {
    id: "soon",
    ask: "How soon should I review a lecture?",
    answer: [
      {
        text: "Soon. You forget fastest right after you learn something, so do the first review early. After that you can leave longer gaps.",
        cite: 1,
      },
    ],
    found: [
      { rank: 1, section: "curve", marks: ["fastest", "soon"], used: true },
      { rank: 2, section: "summary", marks: ["beats"], used: false },
    ],
    card: {
      front: "When is forgetting fastest?",
      back: "Soon after learning. Then it slows down.",
      from: "The forgetting curve",
    },
  },
];

/** Nota schedules a new card the way Anki does by default. */
export const grades = [
  { name: "Again", time: "1 min", said: "in 1 minute" },
  { name: "Hard", time: "6 min", said: "in 6 minutes" },
  { name: "Good", time: "10 min", said: "in 10 minutes" },
  { name: "Easy", time: "4 days", said: "in 4 days" },
];

export const week = {
  days: [
    { day: "Wed", date: "28" },
    { day: "Thu", date: "29" },
    { day: "Fri", date: "30" },
  ],
  hours: [
    { at: 10, label: "10 am" },
    { at: 12, label: "noon" },
    { at: 14, label: "2 pm" },
  ],
};

export type OutlineDate = {
  id: string;
  /** The line as the outline has it. */
  line: string;
  name: string;
  when: string;
  column: number;
  /** Hours on the small calendar. Without them it goes in the row for things due. */
  from?: number;
  to?: number;
  tone: "iris" | "teal" | "rose";
};

export const outline: OutlineDate[] = [
  {
    id: "report",
    line: "Lab report due Wednesday, October 28",
    name: "Lab report",
    when: "due",
    column: 0,
    tone: "teal",
  },
  {
    id: "quiz",
    line: "Quiz 2, Thursday, October 29, 10:30 am",
    name: "Quiz 2",
    when: "10:30 am",
    column: 1,
    from: 10.5,
    to: 11.5,
    tone: "rose",
  },
  {
    id: "midterm",
    line: "Midterm, Friday, October 30, 2 to 4 pm",
    name: "Midterm",
    when: "2 pm",
    column: 2,
    from: 14,
    to: 16,
    tone: "iris",
  },
];

export const words = {
  pick: "Ask the lecture",
  local: "Nota searches your notes right on your own computer.",
  answer: "Nota's answer",
  sent: "For a question like this, the AI only gets the closest parts, not your whole library.",
  backup: "If one AI service fails, another one you've connected takes over.",
  unused: "read, not used",
  card: {
    title: "The same page becomes practice",
    body: "Nota writes flashcards from your notes, and each card remembers the page it came from.",
    wait: "Turn it over, then tell Nota how it went.",
    flip: "Tap to see the answer",
    from: "Made from",
    ask: "How did that go?",
    back: "You'll see it again",
  },
  dates: {
    title: "Due dates find your calendar",
    body: "Nota finds the dates in a course outline and shows you the line each one came from. You choose what goes in.",
    add: "Add",
    added: "Added",
    due: "due",
  },
  note: "The lecture is the sample inside Nota, and these are the parts its search found, numbered in the order it ranked them. The answers, cards and course outline are examples.",
};
