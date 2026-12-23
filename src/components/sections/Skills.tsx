import { Section } from "@/components/ui/Section";
import { SkillBoard } from "@/components/ui/SkillBoard";
import { skillGroups } from "@/content/skills";

export function Skills() {
  return (
    <Section id="skills" title="Skills" from="left">
      <SkillBoard groups={skillGroups} />
    </Section>
  );
}
