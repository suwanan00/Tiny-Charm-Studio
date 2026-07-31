import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact — Tiny Charm Studio",
};

const links = [
  { label: "Email", value: "you@example.com", href: "mailto:you@example.com" },
  { label: "GitHub", value: "github.com/yourname", href: "https://github.com/yourname" },
  { label: "LinkedIn", value: "linkedin.com/in/yourname", href: "https://linkedin.com/in/yourname" },
];

export default function ContactPage() {
  return (
    <section className="max-w-5xl mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        Get in touch
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mb-10">Contact</h1>
      <p className="text-ink-soft max-w-prose mb-10">
        Edit <code className="font-mono text-sm bg-paper-dim px-1.5 py-0.5">app/contact/page.tsx</code>{" "}
        to replace these with your own details.
      </p>
      <ul className="divide-y divide-rule border-t border-b border-rule max-w-md">
        {links.map((link) => (
          <li key={link.label} className="py-5 flex items-baseline justify-between">
            <span className="font-mono text-xs uppercase tracking-wide text-ink-soft">
              {link.label}
            </span>
            <a
              href={link.href}
              className="text-ink hover:text-pine transition-colors"
            >
              {link.value}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
