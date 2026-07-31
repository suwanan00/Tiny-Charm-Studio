import { notFound } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { getAllPosts, getPostBySlug } from "@/lib/posts";

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const post = getPostBySlug(params.slug);
  return { title: post ? `${post.title} — Tiny Charm Studio` : "Not found" };
}

export default function PostPage({ params }: { params: { slug: string } }) {
  const post = getPostBySlug(params.slug);
  if (!post) notFound();

  return (
    <article className="max-w-3xl mx-auto px-6 py-16">
      <Link
        href="/blog"
        className="font-mono text-xs uppercase tracking-wide text-ink-soft hover:text-pine"
      >
        ← All notes
      </Link>
      <p className="font-mono text-xs text-ochre mt-8 mb-2">{post.date}</p>
      <h1 className="font-display text-4xl sm:text-5xl mb-10">{post.title}</h1>
      <div className="prose-content font-body text-ink leading-relaxed max-w-prose">
        <ReactMarkdown
          components={{
            h2: (props) => (
              <h2 className="font-display text-2xl mt-10 mb-4" {...props} />
            ),
            p: (props) => <p className="mb-5" {...props} />,
            a: (props) => (
              <a className="text-pine underline hover:text-pine-deep" {...props} />
            ),
            code: (props) => (
              <code className="font-mono text-sm bg-paper-dim px-1.5 py-0.5" {...props} />
            ),
          }}
        >
          {post.content}
        </ReactMarkdown>
      </div>
    </article>
  );
}
