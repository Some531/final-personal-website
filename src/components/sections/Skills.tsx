import { Section } from "@/components/ui/Section";
import { skillGroups } from "@/content/skills";

export function Skills() {
  return (
    <Section id="skills" title="Skills" from="left">
      <dl className="grid gap-10 sm:grid-cols-2">
        {skillGroups.map((group) => (
          <div key={group.title}>
            <dt className="font-semibold">{group.title}</dt>
            <dd className="mt-3 leading-relaxed text-muted">
              {group.skills.join(", ")}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
