import { Section } from "@/components/ui/Section";
import { Timeline } from "@/components/ui/Timeline";
import { projectPeriods } from "@/content/projects";

export function Projects() {
  return (
    <Section id="projects" title="Projects" from="right">
      <Timeline periods={projectPeriods} />
    </Section>
  );
}
