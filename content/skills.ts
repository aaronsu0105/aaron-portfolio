/**
 * The connected graphic in the hero. x and y are percentages of the board.
 * Hubs list the skills they use. A project hub takes its name and icon from
 * content/projects.ts, so to add a third project give it a hub here.
 */
export type Skill = {
  id: string;
  label: string;
  x: number;
  y: number;
  /** Caption for a skill no project uses yet. */
  note?: string;
};

export const skills: Skill[] = [
  { id: "react", label: "React", x: 50, y: 6 },
  { id: "typescript", label: "TypeScript", x: 50, y: 27 },
  { id: "tauri", label: "Tauri", x: 50, y: 48 },
  { id: "docqa", label: "Doc Q&A", x: 19, y: 10 },
  { id: "practice", label: "Practice", x: 28, y: 76 },
  { id: "python", label: "Python", x: 50, y: 65 },
  { id: "ai", label: "AI", x: 8, y: 94 },
  { id: "rust", label: "Rust", x: 81, y: 10 },
  { id: "firebase", label: "Firebase", x: 71, y: 76 },
  { id: "plaid", label: "Plaid", x: 92, y: 76 },
  { id: "bioinformatics", label: "Bioinformatics", x: 81, y: 94, note: "Bioinformatics is what I study." },
];

export const hubs = [
  { id: "nota", x: 19, y: 37, skills: ["react", "typescript", "tauri", "docqa", "practice", "python", "ai"] },
  { id: "tally", x: 81, y: 37, skills: ["react", "typescript", "tauri", "rust", "firebase", "plaid"] },
];

/** Where all of this is heading. Drawn dashed because it is a goal, not a project. */
export const heading = { id: "health", name: "Health AI", x: 41, y: 94, skills: ["ai", "bioinformatics"] };

export const graphCopy = {
  title: "How it all connects",
  hint: "a skill to see what it connects to",
  heading: "Health AI is where I'm heading.",
};
