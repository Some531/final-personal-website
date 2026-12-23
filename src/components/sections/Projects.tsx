import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SparkCard } from "@/components/ui/SparkCard";
import { TextLink } from "@/components/ui/TextLink";
import { projects, type Project } from "@/content/projects";

function ProjectCard({ project }: { project: Project }) {
  return (
    <SparkCard>
      <div className="flex h-full flex-col">
        {project.date && (
          <p className="mb-2 text-sm text-muted">{project.date}</p>
        )}
        <h3 className="text-2xl font-semibold tracking-tight">
          {project.title}
        </h3>
        {project.award && (
          <p className="mt-3 font-medium text-accent">{project.award}</p>
        )}
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          {project.summary}
        </p>
        {project.role && <p className="mt-4">{project.role}</p>}
        <p className="mt-6 mb-6 text-sm text-muted">
          Built with {project.technologies.join(", ")}
        </p>
        <div className="mt-auto flex gap-6">
          <TextLink
            href={project.repository}
            label={`Code for ${project.title}`}
          >
            Code
          </TextLink>
          {project.demo && (
            <TextLink
              href={project.demo}
              label={`Live demo of ${project.title}`}
            >
              Live demo
            </TextLink>
          )}
        </div>
      </div>
    </SparkCard>
  );
}

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      <div className="grid gap-6 sm:grid-cols-2">
        {projects.map((project, index) => (
          <div
            key={project.title}
            className={index === 0 ? "sm:col-span-2" : undefined}
          >
            <Reveal from={index % 2 === 0 ? "right" : "left"}>
              <ProjectCard project={project} />
            </Reveal>
          </div>
        ))}
      </div>
    </Section>
  );
}
