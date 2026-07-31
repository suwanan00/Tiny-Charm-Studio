import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Field Notes — Tiny Charm Studio",
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <section className="max-w-5xl mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        Log
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mb-12">Field notes</h1>

      {posts.length === 0 ? (
        <p className="text-ink-soft max-w-prose">
          No entries yet. Add a{" "}
          <code className="font-mono text-sm bg-paper-dim px-1.5 py-0.5">
            .md
          </code>{" "}
          file to{" "}
          <code className="font-mono text-sm bg-paper-dim px-1.5 py-0.5">
            content/posts
          </code>{" "}
          — see the sample file already there for the format.
        </p>
      ) : (
        <ul className="divide-y divide-rule border-t border-b border-rule">
          {posts.map((post) => (
            <li key={post.slug} className="py-8 group">
              <Link
                href={`/blog/${post.slug}`}
                className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8"
              >
                <span className="font-mono text-xs text-ochre w-28 shrink-0">
                  {post.date}
                </span>
                <div className="flex-1">
                  <h2 className="font-display text-2xl group-hover:text-pine transition-colors">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-ink-soft max-w-prose">
                    {post.excerpt}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
