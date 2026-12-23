import { Section } from "@/components/ui/Section";
import { TextLink } from "@/components/ui/TextLink";
import { profile } from "@/content/profile";

export function Contact() {
  return (
    <Section id="contact" title="Contact" from="right">
      <p className="max-w-2xl text-lg leading-relaxed text-muted">
        Working on something electrical, mathematical or in between? I&apos;d
        like to hear about it.
      </p>
      <dl className="mt-10 space-y-5">
        {profile.links.map((link) => (
          <div key={link.label} className="sm:grid sm:grid-cols-[7rem_1fr]">
            <dt className="text-muted">{link.label}</dt>
            <dd className="break-words">
              <TextLink href={link.href}>{link.text}</TextLink>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
