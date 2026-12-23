"use client";

import { useState } from "react";
import type { ProjectPeriod } from "@/content/projects";
import { TextLink } from "./TextLink";

/**
 * A bar of dots, one for each period. Clicking a dot drops down the projects
 * from then, and clicking it again closes it. The newest starts open. The wire and
 * dots are styled in globals.css.
 */
export function Timeline({ periods }: { periods: ProjectPeriod[] }) {
  const [open, setOpen] = useState<number | null>(periods.length - 1);
  // The middle of a dot's column, as a percentage of the bar.
  const position = open === null ? 0 : ((open + 0.5) / periods.length) * 100;

  return (
    <div>
      <div className="relative">
        <div aria-hidden="true" className="timeline-wire bg-border" />
        <div
          aria-hidden="true"
          className="timeline-wire origin-left bg-accent transition-transform duration-500 motion-reduce:transition-none"
          style={{ transform: `scaleX(${position / 100})` }}
        />
        <ul className="relative flex">
          {periods.map(({ id, label }, index) => (
            <li key={id} className="flex-1">
              <button
                type="button"
                aria-expanded={open === index}
                aria-controls={`projects-${id}`}
                onClick={() => setOpen(open === index ? null : index)}
                className="timeline-year flex w-full cursor-pointer flex-col items-center gap-3 rounded-md pb-3 font-medium text-muted transition-colors hover:text-foreground aria-expanded:text-foreground"
              >
                <span aria-hidden="true" className="timeline-dot" />
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {periods.map(({ id, label, projects }, index) => (
        <div
          key={id}
          id={`projects-${id}`}
          role="region"
          aria-label={`Projects: ${label}`}
          hidden={open !== index}
          className="timeline-panel"
        >
          {/* A short wire joining the dot's label to its panel. */}
          <div
            aria-hidden="true"
            className="h-5 w-0.5 -translate-x-1/2 bg-accent"
            style={{ marginLeft: `${((index + 0.5) / periods.length) * 100}%` }}
          />
          <ul
            className={`pcb-card grid gap-10 rounded-lg border border-border bg-surface p-6 sm:p-8 ${projects.length > 1 ? "md:grid-cols-2" : ""}`}
          >
            {projects.map((project) => (
              <li key={project.title}>
                <p className="text-sm text-muted">{project.date}</p>
                <h3 className="mt-2 text-xl font-semibold">{project.title}</h3>
                {project.event && (
                  <p className="mt-1 text-accent">{project.event}</p>
                )}
                <p className="mt-3 max-w-2xl leading-relaxed text-muted">
                  {project.summary}
                </p>
                {project.technologies && (
                  <p className="mt-3 text-sm text-muted">
                    Built with {project.technologies.join(", ")}
                  </p>
                )}
                {(project.repository || project.demo) && (
                  <p className="mt-5 flex gap-6">
                    {project.repository && (
                      <TextLink
                        href={project.repository}
                        label={`Code for ${project.title}`}
                      >
                        Code
                      </TextLink>
                    )}
                    {project.demo && (
                      <TextLink
                        href={project.demo}
                        label={`Live demo of ${project.title}`}
                      >
                        Live demo
                      </TextLink>
                    )}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
