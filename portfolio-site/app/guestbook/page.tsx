import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { GuestbookEntry } from "@/lib/types";
import GuestbookForm from "@/components/GuestbookForm";

export const metadata: Metadata = {
  title: "Visitors' Log — Tiny Charm Studio",
};

export const dynamic = "force-dynamic";

async function getEntries(): Promise<{ entries: GuestbookEntry[]; error: boolean }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("guestbook")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return { entries: [], error: true };
  return { entries: data ?? [], error: false };
}

export default async function GuestbookPage() {
  const { entries, error } = await getEntries();

  return (
    <section className="max-w-5xl mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        Open to all
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mb-10">Visitors&apos; log</h1>

      <div className="grid md:grid-cols-2 gap-16">
        <div>
          <h2 className="font-display text-xl italic mb-6">Leave a note</h2>
          <GuestbookForm />
        </div>

        <div>
          <h2 className="font-display text-xl italic mb-6">Recent entries</h2>

          {error && (
            <p className="text-ink-soft max-w-prose">
              The guestbook isn&apos;t connected yet. Add your Supabase
              credentials to{" "}
              <code className="font-mono text-sm bg-paper-dim px-1.5 py-0.5">
                .env.local
              </code>{" "}
              and run the schema in{" "}
              <code className="font-mono text-sm bg-paper-dim px-1.5 py-0.5">
                supabase/schema.sql
              </code>
              . See the README for the full setup steps.
            </p>
          )}

          {!error && entries.length === 0 && (
            <p className="text-ink-soft">No entries yet — be the first.</p>
          )}

          {!error && entries.length > 0 && (
            <ul className="divide-y divide-rule border-t border-b border-rule">
              {entries.map((entry) => (
                <li key={entry.id} className="py-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-display italic">{entry.name}</span>
                    <span className="font-mono text-[11px] text-ink-soft shrink-0">
                      {new Date(entry.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1 text-ink-soft">{entry.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
