/**
 * The connected graphic in the hero. x and y are percentages of the board.
 * The apps stand in a row. Tools they share sit above, between the apps that
 * share them, and each app's own skills hang under it on one thread.
 * An app takes its name and icon from content/projects.ts.
 */
export type Skill = {
  id: string;
  label: string;
  x: number;
  y: number;
  /** Words for the caption, when the label is too short to read well in a sentence. */
  says?: string;
  /** For words that need "are" instead of "is". */
  plural?: boolean;
  /** Caption for a skill no project uses yet. */
  note?: string;
};

export const skills: Skill[] = [
  { id: "react", label: "React + TypeScript", x: 50, y: 5, says: "React and TypeScript", plural: true },
  { id: "python", label: "Python", x: 33.5, y: 20 },
  { id: "tauri", label: "Tauri", x: 66.5, y: 20 },

  { id: "postgres", label: "PostgreSQL", x: 17, y: 64.5 },
  { id: "backtests", label: "Backtests", x: 17, y: 74.5, plural: true },
  { id: "ml", label: "ML models", x: 17, y: 84.5, says: "Machine learning models", plural: true },

  { id: "docqa", label: "Doc Q&A", x: 50, y: 64.5 },
  { id: "practice", label: "Practice", x: 50, y: 74.5 },
  { id: "ai", label: "AI", x: 50, y: 84.5 },

  { id: "rust", label: "Rust", x: 83, y: 64.5 },
  { id: "firebase", label: "Firebase", x: 83, y: 74.5 },
  { id: "plaid", label: "Plaid", x: 83, y: 84.5 },

  { id: "bioinformatics", label: "Bioinformatics", x: 81, y: 96, note: "Bioinformatics is what I study." },
];

export const hubs = [
  { id: "murmur", x: 17, y: 40, skills: ["react", "python", "postgres", "backtests", "ml"] },
  { id: "nota", x: 50, y: 40, skills: ["react", "python", "tauri", "docqa", "practice", "ai"] },
  { id: "tally", x: 83, y: 40, skills: ["react", "tauri", "rust", "firebase", "plaid"] },
];

/** Where all of this is heading. Drawn dashed because it is a goal, not a project. */
export const heading = { id: "health", name: "Health AI", x: 39, y: 96, skills: ["ml", "ai", "bioinformatics"] };

export const graphCopy = {
  title: "How it all connects",
  hint: "a skill to see what it connects to",
  heading: "Health AI is where I'm heading.",
};
