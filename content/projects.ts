/**
 * Every project on the site lives here. The tiles, the case studies, the dock
 * icons and the connected nodes graphic all read from this one list.
 *
 * To add another project:
 *   1. Drop an icon (and any screenshots) in public/projects.
 *   2. Copy a block below and change the words.
 *   3. If it should be in the skills graphic, give it a hub in content/skills.ts.
 *
 * Anything still unknown is written as [PLACEHOLDER: what is missing].
 * The site highlights those so they are hard to miss.
 */

type Shot = { src: string; width: number; height: number; alt: string };

export type FlowStep = { label: string; icon: IconName };

export type Flow =
  /** Something goes in, something comes out. */
  | { label: string; inputs: FlowStep[]; core: FlowStep; outputs: FlowStep[] }
  /** Parts that belong to one thing, in no order. Four of them, two on each side. */
  | { label: string; core: FlowStep; parts: [FlowStep, FlowStep, FlowStep, FlowStep] };

export type ArtImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Position and size inside the art panel. */
  className: string;
};

export type ProjectLink = {
  label: string;
  /** Leave out until you have the link. The button shows as a placeholder. */
  href?: string;
  icon: IconName;
  /** The main button. "desktop" is for downloads that are no use on a phone, so there the others lead. */
  primary?: boolean | "desktop";
};

export type IconName =
  | "file"
  | "calendar"
  | "exam"
  | "brain"
  | "chat"
  | "practice"
  | "bank"
  | "wallet"
  | "card"
  | "budget"
  | "group"
  | "play"
  | "server"
  | "check"
  | "download"
  | "globe"
  | "link"
  | "news"
  | "trend"
  | "mood"
  | "lab";

export type Project = {
  id: string;
  name: string;
  icon: string;
  kind: string;
  /** A word or two for tight spots, like the skills graphic. */
  short: string;
  summary: string;
  /** A small label next to the name, for a project that is not finished. */
  badge?: string;
  status: string;
  tags: string[];
  art: { tint: string; images: ArtImage[] };
  caseStudy: {
    lead: string;
    problem: string;
    built: string[];
    /** Optional second screenshot under "What I built". */
    shot?: Shot & { /** A closer crop, so the words stay readable on a phone. */ phone?: Shot };
    flows: Flow[];
    hardParts: { title?: string; body: string }[];
    status: string;
    next: string[];
    links: ProjectLink[];
  };
};

export const projectsIntro = {
  title: "What I'm building",
  /** Phones show one project at a time, so this names them all at once. */
  short: "Nota, a study app. Tally, a finance app. Murmur, a market mood app.",
};

export const projects: Project[] = [
  {
    id: "nota",
    name: "Nota",
    icon: "/projects/nota-icon.svg",
    kind: "AI study app",
    short: "Study app",
    summary:
      "A study brain for your courses. It connects your documents, assignment dates and exams, then helps you practise.",
    status: "Free on Windows and the web",
    tags: ["Tauri", "React", "TypeScript", "Python"],
    art: {
      tint: "var(--art-nota)",
      images: [
        {
          src: "/projects/nota-day.webp",
          width: 1188,
          height: 698,
          alt: "Nota showing what to study today, with a countdown to an exam",
          className: "left-[5%] top-[9%] w-[78%] max-w-[560px] sm:top-[11%] sm:w-[60%] rounded-[18px] shadow-art",
        },
        {
          src: "/projects/nota-mascot.webp",
          width: 341,
          height: 420,
          alt: "Nota's study buddy, a small felt character with a sprout on its head",
          className: "right-[3%] bottom-[-3%] h-[42%] w-auto sm:right-[6%] sm:bottom-[-4%] sm:h-[82%]",
        },
      ],
    },
    caseStudy: {
      lead: "The study app I use daily.",
      problem: "A course is documents, assignment dates and exams. Nota is there to connect them.",
      built: [
        "Nota is an AI study app. It combines document Q&A with active practice, so you can ask about your material and then test yourself on it.",
      ],
      shot: {
        src: "/projects/nota-chat.webp",
        width: 1100,
        height: 618,
        alt: "Nota's home screen, with what's coming up, next steps and things worth a look today",
        phone: {
          src: "/projects/nota-chat-phone.webp",
          width: 712,
          height: 772,
          alt: "Nota's home screen saying good evening, with three next steps for the week",
        },
      },
      flows: [
        {
          label: "From course material to practice",
          inputs: [
            { label: "Documents", icon: "file" },
            { label: "Assignment dates", icon: "calendar" },
            { label: "Exams", icon: "exam" },
          ],
          core: { label: "Study brain", icon: "brain" },
          outputs: [
            { label: "Document Q&A", icon: "chat" },
            { label: "Active practice", icon: "practice" },
          ],
        },
      ],
      hardParts: [
        {
          title: "Keeping it free to run",
          body: "I compared AI services on cost, pull in only the parts of a document that matter, and switch to a backup service automatically when one fails.",
        },
      ],
      status: "Nota is a free Windows download. There is also a web app you can try without signing in.",
      next: ["A calendar first redesign"],
      links: [
        { label: "Open the web app", href: "https://aaronsu0105.github.io/nota/app/", icon: "globe" },
        { label: "Nota website", href: "https://aaronsu0105.github.io/nota/", icon: "link" },
        {
          label: "Get Nota for Windows",
          href: "https://github.com/aaronsu0105/nota/releases/latest",
          icon: "download",
          primary: "desktop",
        },
      ],
    },
  },
  {
    id: "tally",
    name: "Tally",
    icon: "/projects/tally-icon.png",
    kind: "Personal finance app",
    short: "Finance app",
    summary:
      "Bank sync, budgeting, a card rewards optimizer and group expense splitting, with about 330 Rust unit tests.",
    status: "Closed internal testing",
    tags: ["Tauri", "React", "TypeScript", "Rust", "Firebase"],
    art: {
      tint: "var(--art-tally)",
      images: [
        {
          src: "/projects/tally-ring.webp",
          width: 760,
          height: 718,
          alt: "Tally's spending plan screen with a ring chart of the month by category",
          className: "inset-x-0 top-[8%] mx-auto h-[84%] w-auto rounded-[20px] shadow-art",
        },
      ],
    },
    caseStudy: {
      lead: "A full stack finance app with a Rust backend.",
      problem: "Tally puts bank sync, budgeting, card rewards and group expenses in one app.",
      built: [
        "It's Tauri, React and TypeScript, with a Rust backend, about 330 Rust unit tests and Firebase Cloud Functions.",
        "Bank sync goes through Plaid. Subscriptions are verified server side with Google Play Billing.",
      ],
      flows: [
        {
          label: "What's inside Tally",
          core: { label: "Tally", icon: "wallet" },
          parts: [
            { label: "Plaid bank sync", icon: "bank" },
            { label: "Budgeting", icon: "budget" },
            { label: "Card rewards optimizer", icon: "card" },
            { label: "Group expense splitting", icon: "group" },
          ],
        },
        {
          label: "Checking a subscription",
          inputs: [{ label: "Google Play Billing", icon: "play" }],
          core: { label: "Server side check", icon: "server" },
          outputs: [{ label: "Subscription verified", icon: "check" }],
        },
      ],
      hardParts: [
        {
          title: "Getting the money right",
          body: "The core financial logic is covered by about 330 Rust unit tests, and subscriptions are enforced on the server.",
        },
      ],
      status: "Tally is in closed internal testing.",
      // Left empty, these two parts stay off the page.
      next: [],
      links: [],
    },
  },
  {
    id: "murmur",
    name: "Murmur",
    icon: "/projects/murmur-icon.svg",
    kind: "Market mood app",
    short: "Market mood",
    summary:
      "Reads the mood of the market, from calm to hype to fear, and tests whether that mood says anything about prices. You can practise trades with pretend money.",
    badge: "Work in progress",
    status: "Live demo open, with sample data",
    tags: ["Next.js", "TypeScript", "Python", "FastAPI", "PostgreSQL", "scikit-learn"],
    art: {
      tint: "var(--art-murmur)",
      images: [
        {
          src: "/projects/murmur-mood.webp",
          width: 1400,
          height: 571,
          alt: "Murmur's crowd mood chart, a ribbon moving between calm, optimism, hype and fear, using sample data",
          className:
            "left-[4%] inset-y-0 my-auto h-fit w-[76%] max-w-[840px] rounded-[14px] sm:rounded-[18px] shadow-art",
        },
        {
          src: "/projects/murmur-phone.webp",
          width: 600,
          height: 1298,
          alt: "Murmur's opening screen on a phone, saying hear what the market feels and coming soon",
          className: "right-[5%] inset-y-0 my-auto h-[86%] w-auto rounded-[14px] sm:rounded-[22px] shadow-art",
        },
      ],
    },
    caseStudy: {
      lead: "Does the mood of the crowd move the market?",
      problem:
        "Hype is easy to feel and hard to measure. Murmur checks whether the mood of the crowd adds anything on top of prices and economic data.",
      built: [
        "The app is Next.js and TypeScript, with a Python and FastAPI backend, a PostgreSQL database, and models built with scikit-learn and LightGBM.",
        "It has a crowd mood chart, practice trades with pretend money, a trade journal that can't be edited, and a Model lab that shows the real results, good or bad.",
      ],
      shot: {
        src: "/projects/murmur-lab.webp",
        width: 1300,
        height: 835,
        alt: "Murmur's Model lab, comparing each model with the usual rate. Most ranges touch the middle line, so there is no clear difference",
        phone: {
          src: "/projects/murmur-lab-phone.webp",
          width: 712,
          height: 1217,
          alt: "Murmur's Model lab on a phone, comparing each model with the usual rate",
        },
      },
      flows: [
        {
          label: "From crowd noise to a mood",
          inputs: [
            { label: "News and attention", icon: "news" },
            { label: "Prices", icon: "trend" },
            { label: "Economic data", icon: "bank" },
          ],
          core: { label: "Mood and models", icon: "mood" },
          outputs: [
            { label: "Crowd mood", icon: "brain" },
            { label: "Tested results", icon: "lab" },
          ],
        },
      ],
      hardParts: [
        {
          title: "Not peeking at the future",
          body: "Every record stores when it became available, so a test on a past day only uses what was known that evening. Automated tests check for leaks.",
        },
        {
          title: "Being honest about the results",
          body: "The last year of data is locked away for one final test. So far no model has shown a real trading edge, and the app says so.",
        },
      ],
      status:
        "Still being built. Anyone can open the demo, which runs on made up companies and prices. The Model lab results are real.",
      next: ["Replay in the live demo: go back to a past day, then reveal what happened next"],
      links: [
        { label: "Try the live demo", href: "https://murmur-sigma-navy.vercel.app", icon: "play", primary: true },
        { label: "Murmur website", href: "https://meet-murmur.vercel.app", icon: "globe" },
      ],
    },
  },
];
