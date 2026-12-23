import Link from "next/link";
import { profile } from "@/content/profile";

const navItems = [
  { label: "About", href: "/#about" },
  { label: "Projects", href: "/#projects" },
  { label: "Experience", href: "/#experience" },
  { label: "Skills", href: "/#skills" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 px-6 py-2"
      >
        <Link href="/" className="py-2 font-semibold">
          {profile.nickname}
        </Link>
        <ul className="flex w-full justify-between text-sm text-muted sm:w-auto sm:gap-7">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="block py-2 transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div
        aria-hidden="true"
        className="scroll-wire absolute inset-x-0 -bottom-px h-0.5 bg-accent"
      />
    </header>
  );
}
