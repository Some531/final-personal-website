import { Section } from "@/components/ui/Section";
import { experience } from "@/content/experience";

export function Experience() {
  return (
    <Section id="experience" title="Experience" from="right">
      <ol className="space-y-14">
        {experience.map((item) => (
          <li key={`${item.organisation}-${item.title}`}>
            <p className="text-sm text-muted">{item.period}</p>
            <h3 className="mt-2 text-xl font-semibold">{item.title}</h3>
            <p className="mt-1 text-accent">{item.organisation}</p>
            <ul className="mt-4 max-w-2xl list-disc space-y-2 pl-5 leading-relaxed text-muted">
              {item.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  );
}
