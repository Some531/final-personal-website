import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SparkCard } from "@/components/ui/SparkCard";
import { experience } from "@/content/experience";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol className="space-y-6">
        {experience.map((item, index) => (
          <li key={`${item.organisation}-${item.title}`}>
            <Reveal from={index % 2 === 0 ? "left" : "right"}>
              <SparkCard>
                <p className="text-sm text-muted">{item.period}</p>
                <h3 className="mt-2 text-xl font-semibold">{item.title}</h3>
                <p className="mt-1 text-accent">{item.organisation}</p>
                {item.points && (
                  <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted">
                    {item.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </SparkCard>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
