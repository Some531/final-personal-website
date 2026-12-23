"use client";

import { useState } from "react";
import type { ExperienceYear } from "@/content/experience";
import { TextLink } from "./TextLink";

/**
 * A bar of years. Clicking a year's dot drops down what happened in it, and
 * clicking it again closes it. The newest year starts open. The wire and
 * dots are styled in globals.css.
 */
export function Timeline({ years }: { years: ExperienceYear[] }) {
  const [open, setOpen] = useState<number | null>(years.length - 1);
  // The middle of a dot's column, as a percentage of the bar.
  const position = open === null ? 0 : ((open + 0.5) / years.length) * 100;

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
          {years.map(({ year }, index) => (
            <li key={year} className="flex-1">
              <button
                type="button"
                aria-expanded={open === index}
                aria-controls={`experience-${year}`}
                onClick={() => setOpen(open === index ? null : index)}
                className="timeline-year flex w-full cursor-pointer flex-col items-center gap-3 rounded-md pb-3 font-medium text-muted transition-colors hover:text-foreground aria-expanded:text-foreground"
              >
                <span aria-hidden="true" className="timeline-dot" />
                {year}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {years.map(({ year, items }, index) => (
        <div
          key={year}
          id={`experience-${year}`}
          role="region"
          aria-label={`Experience in ${year}`}
          hidden={open !== index}
          className="timeline-panel"
        >
          {/* A short wire joining the dot's year to its panel. */}
          <div
            aria-hidden="true"
            className="h-5 w-0.5 -translate-x-1/2 bg-accent"
            style={{ marginLeft: `${((index + 0.5) / years.length) * 100}%` }}
          />
          <ul
            className={`pcb-card grid gap-10 rounded-lg border border-border bg-surface p-6 sm:p-8 ${items.length > 1 ? "md:grid-cols-2" : ""}`}
          >
            {items.map((item) => (
              <li key={item.title}>
                {item.period && (
                  <p className="mb-2 text-sm text-muted">{item.period}</p>
                )}
                <h3 className="text-xl font-semibold">{item.title}</h3>
                {item.organisation && (
                  <p className="mt-1 text-accent">{item.organisation}</p>
                )}
                {item.points.length > 1 ? (
                  <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted">
                    {item.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 max-w-2xl leading-relaxed text-muted">
                    {item.points[0]}
                  </p>
                )}
                {item.repository && (
                  <p className="mt-5">
                    <TextLink
                      href={item.repository}
                      label={`Code for ${item.title}`}
                    >
                      Code
                    </TextLink>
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
