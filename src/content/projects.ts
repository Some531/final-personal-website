export type Project = {
  title: string;
  date: string;
  summary: string;
  /** The hackathon it was made at, with any award. */
  event?: string;
  technologies?: string[];
  /** Leave out if the code is private. */
  repository?: string;
  demo?: string;
};

export type ProjectPeriod = { id: string; label: string; projects: Project[] };

// One dot each along the bar. Everything is in order, oldest first.
export const projectPeriods: ProjectPeriod[] = [
  {
    id: "pre-2026",
    label: "Pre-2026",
    projects: [
      {
        title: "Journey to the Sun",
        date: "2022",
        summary:
          "Picked up a love for coding and game design by making this game.",
        repository: "https://github.com/Some531/journey-to-the-sun/",
      },
      {
        title: "Aussie Animal Rescue",
        date: "2023",
        summary:
          "Worked on the animation for a game that raises awareness of endangered species.",
        technologies: ["Python", "Pygame"],
        repository: "https://github.com/Some531/aussie-animal-rescue",
      },
      {
        title: "Marine Mayhem: Magma Meltdown",
        date: "2024",
        summary: "Made a game that raises awareness of rising sea levels.",
        technologies: ["Python", "Pygame"],
        repository: "https://github.com/Some531/marine-mayhem-magma-meltdown",
      },
      {
        title: "EcoFishing Explorers",
        date: "2025",
        summary:
          "Made a game that raises awareness of the impacts of overfishing.",
        repository: "https://github.com/Some531/ecofishing-explorers",
      },
      {
        title: "2D Linear Algebra Visualiser",
        date: "2025",
        summary: "A visualisation tool for 2D vectors and linear algebra.",
        technologies: ["Next.js", "TypeScript", "Canvas"],
        repository: "https://github.com/Some531/2d-linear-algebra-visualiser",
        demo: "https://some531-2d-linear-algebra-visualiser.vercel.app/",
      },
      {
        title: "Personal Finance Tracker",
        date: "December 2025",
        summary:
          "A multi-user app for logging income and expenses, with filters, summary charts and CSV export.",
        technologies: ["React", "Next.js", "Supabase"],
        repository: "https://github.com/Some531/finance-tracker",
      },
    ],
  },
  {
    id: "2026",
    label: "2026",
    projects: [
      {
        title: "Grap Smack!",
        date: "May 2026",
        event: "UQCS GameJam Hackathon",
        summary:
          "An omnidirectional adventure game that puts a unique twist on the typical platformer: grappling mechanics.",
        technologies: ["Unity", "C#"],
        repository: "https://github.com/Some531/ditoswobe",
      },
      {
        title: "PhilAIert",
        date: "August 2026",
        event: "UQ Business School Tech4Change Hackathon",
        summary:
          "A detection map that gives emergency warnings about natural hazards.",
        technologies: ["Swift"],
        repository: "https://github.com/Some531/linkedin-larpers",
      },
      {
        title: "Bomb Defusal Game",
        date: "August 2026",
        event: "Best First Year's Prize, UQCS Hackathon",
        summary:
          "A bomb defusal game that connects custom electronics to a software interface, including a capacitor-triggered mechanism that ends the game. Our team of four built it within the 50-hour deadline.",
        technologies: ["Python", "C++", "Arduino"],
        repository: "https://github.com/Some531/uqcs-hackathon",
      },
      {
        title: "Loose Change",
        date: "August 2026",
        event: "Semi-finalists, UQIES Weekend of Startups Hackathon",
        summary:
          "A budgeting app for everyday people, with personalised recommendations.",
      },
    ],
  },
];
