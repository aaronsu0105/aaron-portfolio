export const hero = {
  /** Put a square photo in /public and set this to its path, like "/me.jpg". Until then the name stands on its own. */
  photo: null as string | null,
  role: "Third year bioinformatics at Western University",
  headline: "I build full stack apps.",
  headlineNext: "Healthcare is next.",
  focus: "Focused on Health AI, with a business side in finance and insurance.",
  status: "Open to Summer 2027 co-op",
  projectsButton: "See projects",
  emailButton: "Email me",
  resumeButton: "Resume",
};

export const location = {
  title: "Flexible to move",
  detail: "Based in Mississauga",
};

export const nowBuilding = {
  heading: "Now building",
  /** Opens this project's case study. */
  project: "nota",
  title: "Nota on the web",
  detail: "Open to try now, plus a calendar first redesign",
};

export const wantInto: { heading: string; items: { label: string; icon: "tech" | "hospital" | "research" }[] } = {
  heading: "Want to get into",
  items: [
    { label: "Health tech", icon: "tech" },
    { label: "Hospital settings", icon: "hospital" },
    { label: "Clinical research", icon: "research" },
  ],
};
