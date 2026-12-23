import { Reveal } from "./Reveal";

type SectionProps = {
  id: string;
  title: string;
  /** Leave out if the section's contents reveal themselves one by one. */
  from?: "left" | "right";
  children: React.ReactNode;
};

/** Shared layout for every section: heading on the left, content on the right. */
export function Section({ id, title, from, children }: SectionProps) {
  const content = (
    <div className="grid gap-8 md:grid-cols-[12rem_1fr] md:gap-12">
      <h2
        id={`${id}-title`}
        className="text-2xl font-semibold tracking-tight"
      >
        {title}
      </h2>
      <div>{children}</div>
    </div>
  );

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 border-t border-border py-20 sm:scroll-mt-14 sm:py-28"
    >
      {from ? <Reveal from={from}>{content}</Reveal> : content}
    </section>
  );
}
