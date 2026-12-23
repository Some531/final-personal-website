export type Project = {
  title: string;
  summary: string;
  technologies: string[];
  repository: string;
  demo?: string;
  date?: string;
  award?: string;
  role?: string;
};

// The first project is featured at full width.
export const projects: Project[] = [
  {
    title: "Bomb Defusal Game",
    date: "August 2026",
    award: "Best First Year's Prize, UQCS Hackathon",
    summary:
      "A bomb defusal game that connects custom electronics to a software interface, including a capacitor-triggered mechanism that ends the game. Our team of four built it within the 50-hour deadline.",
    role: "I worked on the game's code.",
    technologies: ["Python", "C++", "Arduino"],
    repository: "https://github.com/Some531/uqcs-hackathon",
  },
  {
    title: "2D Linear Algebra Visualiser",
    summary: "A visualisation tool for 2D vectors and linear algebra.",
    technologies: ["Next.js", "TypeScript", "Canvas"],
    repository: "https://github.com/Some531/2d-linear-algebra-visualiser",
    demo: "https://some531-2d-linear-algebra-visualiser.vercel.app/",
  },
  {
    title: "Personal Finance Tracker",
    summary:
      "A multi-user app for logging income and expenses, with filters, summary charts and CSV export.",
    technologies: ["React", "Next.js", "Supabase"],
    repository: "https://github.com/Some531/finance-tracker",
  },
];
