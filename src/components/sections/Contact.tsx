import { ContactTiles } from "@/components/ui/ContactTiles";
import { Section } from "@/components/ui/Section";
import { profile } from "@/content/profile";

export function Contact() {
  return (
    <Section id="contact" title="Contact" from="right">
      <p className="mx-auto max-w-2xl text-center text-lg leading-relaxed text-balance text-muted">
        Working on something electrical, mathematical or in between? I&apos;d
        like to hear about it.
      </p>
      <div className="mt-6">
        <ContactTiles links={profile.links} />
      </div>
    </Section>
  );
}
