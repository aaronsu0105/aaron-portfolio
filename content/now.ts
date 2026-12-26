/** The timeline. The tiles about what is being built now are in content/hero.ts. */
export const nowTitle = "Now, and next";

export const timeline: { when: string; now: boolean; items: { title: string; body: string }[] }[] = [
  {
    when: "Now",
    now: true,
    items: [
      { title: "Third year at Western", body: "Bioinformatics, in the BMSc program." },
      { title: "Nota, with a new look", body: "New logo, new website and a new Windows release." },
      { title: "Tally in testing", body: "The finance app is in closed internal testing." },
    ],
  },
  {
    when: "Summer 2027",
    now: false,
    items: [{ title: "A co-op in health", body: "I'm looking for this one now." }],
  },
];
