import Link from "next/link";
import { ChargedText } from "@/components/ui/ChargedText";
import { ElectricField } from "@/components/ui/ElectricField";
import { profile } from "@/content/profile";

export function Hero() {
  return (
    <section className="relative">
      <ElectricField />
      {/* The extra space on the right (or below, on phones) is for the arc. */}
      <div className="relative mx-auto flex max-w-5xl flex-col justify-center px-6 pt-16 pb-72 md:min-h-[calc(100dvh-3.5rem)] md:py-16 md:pr-80">
        <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">
          <ChargedText>{profile.name}</ChargedText>
        </h1>
        <p className="mt-6 text-xl font-medium text-accent">
          {profile.tagline}
        </p>
        <p className="mt-4 max-w-xl text-lg leading-relaxed">
          {profile.summary}
        </p>
        <div className="mt-10 flex flex-wrap gap-4 font-medium">
          <Link
            href="/#projects"
            className="rounded-md bg-foreground px-5 py-3 text-background transition-colors hover:bg-accent"
          >
            See my work
          </Link>
          <Link
            href="/#about"
            className="rounded-md border border-border bg-background px-5 py-3 transition-colors hover:border-accent"
          >
            About me
          </Link>
        </div>
      </div>
    </section>
  );
}
