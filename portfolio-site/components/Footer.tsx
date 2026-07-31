export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-rule mt-24">
      <div className="max-w-5xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-sm text-ink-soft">
        <p className="font-mono text-[12px]">
          © {year} — Tiny Charm Studio.
        </p>

        <div className="flex items-center gap-4 font-mono text-[12px]">
          <a
            href="mailto:hello@tinycharmstudio.com"
            className="hover:text-pine transition-colors"
          >
            Email
          </a>
          <a
            href="https://instagram.com/tinycharmstudio"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-pine transition-colors"
          >
            Instagram
          </a>
        </div>
      </div>
    </footer>
  );
}
