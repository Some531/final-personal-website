import { Section } from "@/components/ui/Section";
import { SkillBoard } from "@/components/ui/SkillBoard";
import { skillGroups } from "@/content/skills";

export function Skills() {
  return (
    <Section id="skills" title="Skills" hideTitle from="left">
      <SkillBoard title="Skills" groups={skillGroups} />
    </Section>
  );
}
