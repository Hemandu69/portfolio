export const person = {
  name: "Hemandu Tapraniya",
  first: "Hemandu",
  role: "Full Stack Developer · AI & ML Student",
  location: "India",
  year: "2026",
  github: "https://github.com/Hemandu69",
  linkedin: "https://linkedin.com/in/hemendu-tapraniya-69786030a",
  email: "hello@hemandu.com",
};

export const navLinks = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Say Hi", href: "#contact" },
];

export const buildCategories = [
  {
    index: "01",
    title: "Full Stack",
    lines: ["Next.js.", "React.", "TypeScript.", "Node.", "Express.", "REST APIs."],
  },
  {
    index: "02",
    title: "AI / ML",
    lines: ["B.Tech in AI & ML.", "AI-powered features.", "Still a student of it."],
  },
  {
    index: "03",
    title: "Whatever seems interesting",
    lines: [
      "Side projects, experiments, questionable ideas, and things I probably could have just left alone.",
    ],
  },
];

export type ProjectLink = {
  label: string;
  url: string;
};

export type Project = {
  id: string;
  index: string;
  title: string[];
  description: string;
  tech: string[];
  tone: "lavender" | "rust" | "mute";
  status?: string;
  note?: string;
  link?: ProjectLink;
  links?: ProjectLink[];
  images?: string[];
};

export const projects: Project[] = [
  {
    id: "sentinelscan",
    index: "01",
    title: ["SENTINEL", "SCAN"],
    description:
      "I built a local web security assessment platform that runs OWASP ZAP behind an outbound firewall, verifies the evidence twice, explains findings in plain language, and generates PDF reports.",
    tech: ["NEXT.JS", "FASTIFY", "POSTGRESQL", "PRISMA", "OWASP ZAP", "DOCKER"],
    tone: "lavender",
    status: "FEATURE FREEZE · LOCAL-ONLY",
    note: "No security score. Finding nothing doesn't mean nothing is there.",
    images: [
      "/projects/sentinelscan/watchtower-dark.png",
      "/projects/sentinelscan/watchtower-light.png",
    ],
    links: [
      {
        label: "VIEW SOURCE ↗",
        url: "https://github.com/Hemandu69/sentinelscan",
      },
    ],
  },
  {
    id: "reglens",
    index: "02",
    title: ["REG", "LENS"],
    description:
      "I built an RBI regulation research assistant for fintech compliance teams. It imports RBI directions daily, keeps every version of every paragraph with its dates, and answers questions with a citation on every line.",
    tech: ["NEXT.JS", "FASTAPI", "POSTGRESQL", "PGVECTOR", "GEMINI", "DOCKER"],
    tone: "rust",
    status: "LIVE · FREE TIER, SLEEPS OVERNIGHT",
    note: "It reads every RBI direction, paragraph by paragraph, so nobody else has to. Nobody else was going to.",
    images: [
      "/projects/reglens/reglens-home.png",
      "/projects/reglens/reglens-answer.png",
    ],
    links: [
      {
        label: "VIEW LIVE ↗",
        url: "https://reg-lens-mu.vercel.app",
      },
      {
        label: "VIEW SOURCE ↗",
        url: "https://github.com/Hemandu69/RegLens",
      },
    ],
  },
];

export {
  techEcosystem,
  aiSpotlight,
  editorialCategories,
  architecturalRange,
} from "./techData";

export const techStack = [
  "Next.js",
  "React",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Express",
  "MongoDB",
  "Python",
  "MySQL",
  "Redis",
  "Tailwind",
  "Socket.IO",
  "Docker",
  "Git",
  "Firebase",
];

export const skillsJoke =
  "The stuff between an empty repository and something that actually runs in production.";

export const experience = [
  {
    year: "2026",
    period: "July 13 – September",
    role: "Full Stack Development Intern",
    org: "Digital India Corporation",
    detail:
      "Built and shipped features across Next.js, TypeScript and REST APIs, connected WordPress content and CDN assets to the frontend, and kept CI/CD pipelines green. Also submitted enough pull requests to become a recurring character in my mentor's GitHub notifications.",
  },
  {
    year: "2023–27",
    role: "B.Tech, Artificial Intelligence & Machine Learning",
    org: "GGSIPU — University School of Automation & Robotics",
    detail: "Final year. Expected graduation in 2027.",
  },
  {
    year: "2021–23",
    role: "Senior Secondary (Class XI - XII)",
    org: "Kendriya Vidyalaya Andrews Ganj, New Delhi",
    detail: "Spent years learning things I was told I'd definitely use later. The 'later' is taking its time.",
  },
];

export const currently = [
  {
    label: "Building",
    value: "something that started as a five-minute idea and is now a lifestyle choice",
  },
  {
    label: "Learning",
    value: "something I absolutely could have learned the normal way",
  },
  {
    label: "Watching",
    value: "one more episode. this time I'm definitely stopping.",
  },
  {
    label: "Status",
    value: "the bug is reproducible. my understanding of it isn't.",
  },
];

export const overthinkerVariations = [
  "Professional overthinker. Somehow still ships code.",
  "Professional overthinker of absolutely everything.",
  "Professional overthinker with questionable sleep schedules.",
  "Professional overthinker. Amateur decision maker.",
  "Professional overthinker of problems I just created.",
  "Professional overthinker with 37 tabs open.",
  "Professional overthinker. Surprisingly employable.",
  "Professional overthinker with a suspicious relationship with Stack Overflow.",
  "Professional overthinker. Full-time bug negotiator.",
  "Professional overthinker. Part-time bug creator.",
];

export const heroStatusLines = [
  "I probably have too many tabs open right now.",
  "I swear this worked five minutes ago.",
  "Currently pretending I understand the codebase.",
  "One more feature. Then I'm done. Probably.",
  "Turning caffeine into questionable architecture.",
  "Currently blaming the cache.",
  "It works on my machine. That's all I know.",
  "Writing code. Deleting code. Calling it progress.",
  "Currently avoiding the one bug I definitely need to fix.",
  "Somewhere between 'easy fix' and 'rewrite everything.'",
  "My browser history knows too much.",
  "Currently negotiating with TypeScript.",
  "Building things I probably didn't need to build.",
  "I came for the bug. I stayed for the side quest.",
  "Making problems so I can solve them later.",
  "Deploy first. Understand later. Kidding. Mostly.",
  "Currently waiting for npm to tell me what's wrong.",
  "I have a plan. It is not a good plan.",
  "Professional overthinker, amateur sleep enthusiast.",
  "Still somehow shipping code.",
];

export const contactEasterEggs = [
  "Yes, I actually read these. Usually.",
  "Go ahead. I promise I'm not ignoring you.",
  "If you made it this far, you probably have something to say.",
  "This is your sign to stop thinking about it and hit send.",
  "You can say hi. I don't bite.",
  "Your message has been invited. The rest is up to you.",
  'No formality required. "Hey" works.',
  "Yes, this is a real inbox. Your move.",
  "I promise there's a human on the other side of this.",
  "No need to overthink it. I already did.",
];

export const jokes = {
  hero: "I probably have too many tabs open right now.",
  about:
    "I like building things that start as questionable ideas and somehow end up three weeks later than planned.",
  experience: "Learned that \"works on my machine\" is not a deployment strategy.",
  projectsIntro: "Started simple. Obviously.",
  contactFooter: "No need to overthink it. I already did.",
  footer: "Built with questionable decisions and unnecessary attention to detail.",
  footerSub: "The bugs were not consulted during production.",
};

/**
 * Ordered section registry. Drives the scroll progress rail and the nav's
 * active-section state. `id` must match the DOM id on each section.
 */
export const sectionMeta = [
  { id: "top", label: "Top" },
  { id: "about", label: "About" },
  { id: "build", label: "Build" },
  { id: "work", label: "Work" },
  { id: "stack", label: "Stack" },
  { id: "experience", label: "History" },
  { id: "currently", label: "Now" },
  { id: "contact", label: "Contact" },
] as const;

/** Small dry notes set in the margin of otherwise plain sections. */
export const sectionAsides = {
  build: "Roughly in order of how often I claim to be an expert in them.",
  work: "Two projects. Both finished enough to show, neither finished enough to stop touching.",
  stack: "A list like this always looks more organised than the process that produced it.",
  experience: "A tidy timeline for a sequence of events that was not tidy.",
  currently: "Accurate as of whenever I last remembered to update this.",
  contact: "The form works. I've tested it more times than I'd like to admit.",
};

/** Keyed by buildCategories[].index */
export const buildAsides: Record<string, string> = {
  "01": "The part I'd put on a resume.",
  "02": "The part I'm still actively wrong about.",
  "03": "The part that consumes the most time.",
};

/** Parallel to `experience` */
export const experienceAsides = [
  "My mentor can finally turn GitHub notifications back on.",
  "I trained a model to predict my grades. It asked for better training data.",
  "Retroactively useful, in ways nobody warned me about.",
];

export const currentlyAside = "Four fields. Three of them are excuses.";

export const techAside =
  "Every logo here represents at least one evening I'd describe as character-building.";

export const contactAside = "Fill in three fields. I'll do the overthinking from here.";

/**
 * The typographic marquee band between the projects and the stack. Purely
 * decorative and aria-hidden, so it can repeat without annoying a screen reader.
 */
export const marqueePhrases = [
  "Shipped",
  "Refactored",
  "Shipped again",
  "Read the docs eventually",
  "Blamed the cache",
  "It was the cache",
];

