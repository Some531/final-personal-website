import { Section } from "@/components/ui/Section";
import { Timeline } from "@/components/ui/Timeline";
import { experience } from "@/content/experience";

export function Experience() {
  return (
    <Section id="experience" title="Experience" from="right">
      <Timeline years={experience} />
    </Section>
  );
}
