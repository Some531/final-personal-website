type TextLinkProps = {
  href: string;
  label?: string;
  children: React.ReactNode;
};

/** Underlined link. Use `label` when the visible text needs more context. */
export function TextLink({ href, label, children }: TextLinkProps) {
  return (
    <a
      href={href}
      aria-label={label}
      className="font-medium underline decoration-accent underline-offset-4 transition-colors hover:text-accent"
    >
      {children}
    </a>
  );
}
