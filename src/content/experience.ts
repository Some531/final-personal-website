export type Experience = {
  title: string;
  organisation: string;
  period: string;
  points?: string[];
};

// Oldest first, by when each one started.
export const experience: Experience[] = [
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
  {
    title: "First Year Representative and General Executive",
    organisation: "UQ Nepalese Club",
    period: "May – October 2026",
    points: [
      "Helped plan and run the club's cultural and social events.",
      "Represented first-year students on the executive committee.",
    ],
  },
  {
    title: "Avionics Engineer",
    organisation: "UQ Space",
    period: "September 2026 – Present",
  },
  {
    title: "Secretary",
    organisation: "UQ Nepalese Club",
    period: "October 2026 – Present",
  },
];
