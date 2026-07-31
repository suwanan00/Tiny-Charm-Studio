import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-24">
        <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-6">
          Tiny Charm Studio — est. {new Date().getFullYear()}
        </p>
        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl leading-[1.05] max-w-3xl">
          Small pieces,{" "}
          <span className="italic text-pine">made by hand</span>, made with
          care.
        </h1>
        <p className="mt-8 max-w-xl text-lg text-ink-soft leading-relaxed">
          Browse the shop for one-of-a-kind pieces, read the field notes on
          how they&apos;re made, and leave a note in the visitors&apos; log
          on your way out.
        </p>
        <div className="mt-10 flex flex-wrap gap-4 font-mono text-sm">
          <Link
            href="/works"
            className="px-5 py-3 bg-pine text-paper hover:bg-pine-deep transition-colors"
          >
            Browse the shop →
          </Link>
          <Link
            href="/blog"
            className="px-5 py-3 border border-ink hover:border-pine hover:text-pine transition-colors"
          >
            Read the notes →
          </Link>
        </div>
      </section>

      <section className="border-t border-rule">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="font-display text-2xl italic">Recent entries</h2>
            <Link
              href="/blog"
              className="font-mono text-xs uppercase tracking-wide text-ink-soft hover:text-pine"
            >
              All notes →
            </Link>
          </div>
          <p className="text-ink-soft max-w-prose">
            Once you add posts under{" "}
            <code className="font-mono text-sm bg-paper-dim px-1.5 py-0.5">
              content/posts
            </code>
            , the three most recent will surface here automatically. Edit
            this section in{" "}
            <code className="font-mono text-sm bg-paper-dim px-1.5 py-0.5">
              app/page.tsx
            </code>{" "}
            once you have real content.
          </p>
        </div>
      </section>
    </>
  );
}
