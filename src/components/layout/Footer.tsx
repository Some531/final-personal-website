import { profile } from "@/content/profile";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <p className="mx-auto max-w-5xl px-6 py-8 text-sm text-muted">
        {profile.name} · {profile.nickname}
      </p>
    </footer>
  );
}
