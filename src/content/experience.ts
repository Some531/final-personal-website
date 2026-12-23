export type Experience = {
  title: string;
  organisation?: string;
  period?: string;
  points: string[];
  repository?: string;
};

export type ExperienceYear = { year: number; items: Experience[] };

// Oldest first, in the order they appear along the bar.
export const experience: ExperienceYear[] = [
  {
    year: 2022,
    items: [
      {
        title: "Journey to the Sun",
        points: [
          "Picked up a love for coding and game design by making this game.",
        ],
        repository: "https://github.com/Some531/journey-to-the-sun/",
      },
    ],
  },
  {
    year: 2023,
    items: [
      {
        title: "Aussie Animal Rescue",
        points: [
          "Worked on the animation for a game that raises awareness of endangered species.",
        ],
        repository: "https://github.com/Some531/aussie-animal-rescue",
      },
    ],
  },
  {
    year: 2024,
    items: [
      {
        title: "Marine Mayhem: Magma Meltdown",
        points: ["Made a game that raises awareness of rising sea levels."],
        repository: "https://github.com/Some531/marine-mayhem-magma-meltdown",
      },
    ],
  },
  {
    year: 2025,
    items: [
      {
        title: "EcoFishing Explorers",
        points: [
          "Made a game that raises awareness of the impacts of overfishing.",
        ],
        repository: "https://github.com/Some531/ecofishing-explorers",
      },
    ],
  },
  {
    year: 2026,
    items: [
      {
        title: "First Year Representative and General Executive",
        organisation: "UQ Nepalese Club",
        period: "May 2026 – Present",
        points: [
          "Help plan and run the club's cultural and social events.",
          "Represent first-year students on the executive committee.",
        ],
      },
      {
        title: "Software Engineering Intern",
        organisation: "activATAR",
        period: "January – June 2026",
        points: [
          "Built a full-stack achievement system with tiered unlocks and claimable rewards in Next.js and TypeScript.",
          "Developed a farming minigame on Supabase, with row-level security protecting each user's data.",
          "Improved frontend responsiveness through memoisation and structured state management.",
        ],
      },
    ],
  },
];
