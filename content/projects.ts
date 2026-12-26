/**
 * Every project on the site lives here. The tiles, the case studies, the dock
 * icons and the connected nodes graphic all read from this one list.
 *
 * To add another project:
 *   1. Drop an icon (and any screenshots) in public/projects.
 *   2. Copy a block below and change the words.
 *   3. Draw its "How it works" in components/projects/how and list it in how/index.tsx.
 *   4. If it should be in the skills graphic, give it a hub in content/skills.ts.
 *
 * Anything still unknown is written as [PLACEHOLDER: what is missing].
 * The site highlights those so they are hard to miss.
 */

export type Shot = { src: string; width: number; height: number; alt: string };

/** The big screenshots in a case study. */
export type Gallery = {
  /** "window" shows one wide screen after another, "phones" stands phone screens side by side. */
  kind: "window" | "phones";
  shots: (Shot & {
    /** A line under the picture. */
    caption: string;
    /** Taken at phone width, so the words stay readable on a phone. */
    phone?: Shot;
  })[];
};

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

export type IconName = "play" | "download" | "globe" | "link";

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
    gallery?: Gallery;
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
    kind: "Study app",
    short: "Study app",
    summary:
      "See your whole semester in one place. Nota reads your course outlines and lectures and keeps every date, slide, flashcard and mark in one clear place on your own laptop.",
    badge: "Work in progress",
    status: "Free on Windows and the web",
    tags: ["Tauri", "React", "TypeScript", "Python"],
    art: {
      tint: "var(--art-nota)",
      images: [
        {
          src: "/projects/nota-site.webp",
          width: 2400,
          height: 1500,
          alt: "Nota's website, saying see straight through your semester, beside a stack of glass sheets with a week calendar in front",
          className: "left-[4%] top-[13%] w-[70%] sm:w-[68%] rounded-[14px] sm:rounded-[18px] shadow-art",
        },
        {
          src: "/projects/nota-site-phone.webp",
          width: 1170,
          height: 2532,
          alt: "The same website on a phone",
          className: "right-[4%] top-[34%] w-[25%] sm:top-[26%] sm:w-[21%] rounded-[14px] sm:rounded-[24px] shadow-art",
        },
      ],
    },
    caseStudy: {
      lead: "See your whole semester in one place.",
      problem:
        "A semester is spread over course outlines, slides, notes and due dates. Nota reads them and puts every date on one calendar.",
      built: [
        "I designed and built all of Nota, and I use it daily. Ask it a question and it finds the answer in your own files, then shows the page it came from. It makes flashcards that come back before you'd forget them, shows how ready you are for each exam, and works out what you need on the final.",
        "The app is Tauri, React, TypeScript and Python. The website is React, Vite and Three.js.",
      ],
      gallery: {
        kind: "window",
        shots: [
          {
            src: "/projects/nota-app.webp",
            width: 2400,
            height: 1500,
            alt: "The Nota app's week calendar, with lectures, a lab, due dates and a midterm coloured by course, using sample data",
            caption: "The app itself, on a sample week",
            phone: {
              src: "/projects/nota-app-phone.webp",
              width: 1140,
              height: 1719,
              alt: "Close up of the Nota app's calendar, with lectures, a quiz and a midterm, using sample data",
            },
          },
          {
            src: "/projects/nota-find.webp",
            width: 2400,
            height: 1733,
            alt: "Nota's website answering when is my midterm with Friday, February 12 at 2 pm, beside the course outline page with that line marked",
            caption: "On the website: ask a question and see the page it came from",
            phone: {
              src: "/projects/nota-find-phone.webp",
              width: 1170,
              height: 2790,
              alt: "Nota's website on a phone, answering when is my midterm with the line marked on the course outline",
            },
          },
          {
            src: "/projects/nota-ready.webp",
            width: 2400,
            height: 1733,
            alt: "Nota's website showing four glass jars, one per topic, filled by how well you know each, beside a practice question",
            caption: "On the website: jars that fill as you get ready for a midterm",
            phone: {
              src: "/projects/nota-ready-phone.webp",
              width: 1170,
              height: 2095,
              alt: "Nota's website on a phone, with four glass jars filled by how well you know each topic",
            },
          },
        ],
      },
      hardParts: [
        {
          title: "Keeping it free and private",
          body: "Your files stay on your own device, and there is no Nota account. The AI is optional and uses your own free Google Gemini or Groq key. It gets only the parts of a document that matter, and if one service fails, another one you've connected takes over.",
        },
      ],
      status: "Nota is free. It runs on Windows 10 and 11, or in the browser on any computer.",
      // Left empty, this part stays off the page.
      next: [],
      links: [
        { label: "Open the web app", href: "https://aaronsu0105.github.io/nota/app/", icon: "globe" },
        { label: "Nota website", href: "https://aaronsu0105.github.io/nota/", icon: "link" },
        {
          label: "Get Nota for Windows",
          href: "https://github.com/aaronsu0105/nota/releases/latest/download/Nota-Setup.exe",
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
      "Budgeting and group expense splitting, with 385 Rust unit tests. Bank sync and a card rewards optimizer are built, but not switched on yet.",
    badge: "Work in progress",
    status: "Closed internal testing",
    tags: ["Tauri", "React", "TypeScript", "Rust", "Firebase"],
    art: {
      tint: "var(--art-tally)",
      images: [
        {
          src: "/projects/tally-wallet.webp",
          width: 1170,
          height: 2532,
          alt: "Tally's wallet with a sample debit card",
          className:
            "left-[4%] top-[20%] w-[37%] rounded-[16px] sm:left-[9%] sm:top-[19%] sm:w-[25%] sm:rounded-[24px] shadow-art",
        },
        {
          src: "/projects/tally-goals.webp",
          width: 1170,
          height: 2532,
          alt: "Tally's savings goals with sample amounts",
          className:
            "right-[4%] top-[20%] w-[37%] rounded-[16px] sm:right-[9%] sm:top-[19%] sm:w-[25%] sm:rounded-[24px] shadow-art",
        },
        {
          src: "/projects/tally-plan-dark.webp",
          width: 1170,
          height: 2532,
          alt: "Tally's spending ring in dark mode, with sample data",
          className:
            "left-[31%] top-[7%] w-[38%] rounded-[18px] sm:left-[36.5%] sm:top-[8%] sm:w-[27%] sm:rounded-[26px] shadow-art",
        },
      ],
    },
    caseStudy: {
      lead: "A full stack finance app with a Rust backend.",
      problem: "Tally is meant to put bank sync, budgeting, card rewards and group expenses in one app.",
      built: [
        "It's Tauri, React and TypeScript, with a Rust backend, 385 Rust unit tests and Firebase Cloud Functions.",
        "Bank sync, through Plaid, and the card rewards optimizer are built, but not switched on yet. Subscriptions are verified server side with Google Play Billing.",
      ],
      gallery: {
        kind: "phones",
        shots: [
          {
            src: "/projects/tally-home.webp",
            width: 1170,
            height: 2532,
            alt: "Tally's home screen with sample data, $1,009.27 spent this month and $305.73 left of the limits",
            caption: "The month at a glance",
          },
          {
            src: "/projects/tally-plan.webp",
            width: 1170,
            height: 2532,
            alt: "Tally's spending screen with sample data, a ring chart of October by category",
            caption: "Where it all went",
          },
          {
            src: "/projects/tally-split.webp",
            width: 1170,
            height: 2532,
            alt: "Tally's split screen with sample data, showing what Priya, Leo and Sam owe",
            caption: "Who owes whom",
          },
        ],
      },
      hardParts: [
        {
          title: "Getting the money right",
          body: "The core financial logic is covered by Rust unit tests, 385 across the backend, and subscriptions are enforced on the server.",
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
    short: "Market app",
    summary:
      "Reads the mood of the market, from calm to hype to fear, and tests whether that mood says anything about prices. You can practise trades with pretend money.",
    badge: "Work in progress",
    status: "Live demo open, with sample data",
    tags: ["Next.js", "TypeScript", "Python", "FastAPI", "PostgreSQL", "scikit-learn"],
    art: {
      tint: "var(--art-murmur)",
      images: [
        {
          src: "/projects/murmur-crowd-mood.webp",
          width: 2400,
          height: 1011,
          alt: "Murmur's crowd mood card reading Optimism, with a ribbon moving between calm, optimism, hype and fear, using sample data",
          className: "left-[4%] inset-y-0 my-auto h-fit w-[56%] sm:w-[65%] rounded-[14px] sm:rounded-[18px] shadow-art",
        },
        {
          src: "/projects/murmur-fear-phone.webp",
          width: 1170,
          height: 2532,
          alt: "Murmur on a phone, looking back at a day of fear, using sample data",
          className: "right-[4%] top-[20%] w-[33%] sm:w-[24%] rounded-[14px] sm:rounded-[26px] shadow-art",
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
      gallery: {
        kind: "window",
        shots: [
          {
            src: "/projects/murmur-market.webp",
            width: 2400,
            height: 1800,
            alt: "Murmur's Market page with mood, index and chatter cards, using sample data",
            caption: "The whole market on one screen. Sample data.",
            phone: {
              src: "/projects/murmur-market-phone.webp",
              width: 1170,
              height: 2250,
              alt: "The top of Murmur's Market page on a phone, using sample data",
            },
          },
          {
            src: "/projects/murmur-results.webp",
            width: 2400,
            height: 1940,
            alt: "Murmur's Model lab. Most ranges touch the usual rate, beside a locked jar for the final test year",
            caption: "Real results, with no clear winner. The final test year stays locked.",
            phone: {
              src: "/projects/murmur-results-phone.webp",
              width: 1170,
              height: 3165,
              alt: "Murmur's Model lab on a phone. Most ranges touch the usual rate, above a locked jar for the final test year",
            },
          },
        ],
      },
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
