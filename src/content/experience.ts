export type Experience = {
  title: string;
  organisation: string;
  period: string;
  points: string[];
};

// Newest first.
export const experience: Experience[] = [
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
];
