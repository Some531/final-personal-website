import { Section } from "@/components/ui/Section";
import { profile } from "@/content/profile";

export function About() {
  const { about, education } = profile;

  return (
    <Section id="about" title="About" from="right">
      <div className="mx-auto max-w-2xl">
        <div className="space-y-5 text-lg leading-relaxed text-muted">
          {about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <h3 className="mt-12 font-semibold">{education.school}</h3>
        <ul className="mt-3 space-y-1 text-muted">
          {education.degrees.map((degree) => (
            <li key={degree}>{degree}</li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
