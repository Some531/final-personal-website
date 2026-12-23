import { Reveal } from "./Reveal";

type SectionProps = {
  id: string;
  title: string;
  /** For contents that show the title themselves. Screen readers still get it. */
  hideTitle?: boolean;
  /** Leave out if the section's contents reveal themselves one by one. */
  from?: "left" | "right";
  children: React.ReactNode;
};

/** Shared layout for every section: a centred heading, with the content below it. */
export function Section({
  id,
  title,
  hideTitle = false,
  from,
  children,
}: SectionProps) {
  const content = (
    <div>
      <h2
        id={`${id}-title`}
        className={
          hideTitle
            ? "sr-only"
            : "mb-8 text-center text-3xl font-semibold tracking-tight sm:mb-10 sm:text-4xl"
        }
      >
        {title}
      </h2>
      {children}
    </div>
  );

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 border-t border-border py-16 sm:scroll-mt-14 sm:py-24"
    >
      {from ? <Reveal from={from}>{content}</Reveal> : content}
    </section>
  );
}
