"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function GuestbookForm() {
  const router = useRouter();
  const supabase = createClient();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot field, kept empty by real visitors
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Honeypot: bots tend to fill every field. If this is filled, silently drop.
    if (website) {
      setName("");
      setMessage("");
      setWebsite("");
      return;
    }

    if (!name.trim() || !message.trim()) return;

    setStatus("sending");
    setError("");

    const { error: insertError } = await supabase
      .from("guestbook")
      .insert({ name: name.trim(), message: message.trim() });

    if (insertError) {
      setStatus("error");
      setError(
        "Couldn't post that entry. Make sure Supabase is configured (see .env.example) and try again."
      );
      return;
    }

    setName("");
    setMessage("");
    setStatus("idle");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
      <div>
        <label htmlFor="name" className="font-mono text-xs uppercase tracking-wide text-ink-soft block mb-2">
          Name
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          required
          className="w-full bg-transparent border border-rule px-3 py-2 text-ink placeholder:text-ink-soft/60 focus:border-pine"
          placeholder="Your name"
        />
      </div>

      <div>
        <label htmlFor="message" className="font-mono text-xs uppercase tracking-wide text-ink-soft block mb-2">
          Message
        </label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={500}
          required
          rows={3}
          className="w-full bg-transparent border border-rule px-3 py-2 text-ink placeholder:text-ink-soft/60 focus:border-pine"
          placeholder="Leave a note"
        />
      </div>

      {/* Honeypot — hidden from real visitors via CSS, not display:none so simple bots still fill it */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="font-mono text-sm px-5 py-3 bg-pine text-paper hover:bg-pine-deep transition-colors disabled:opacity-60"
      >
        {status === "sending" ? "Posting…" : "Sign the log →"}
      </button>

      {status === "error" && (
        <p className="text-sm text-ochre" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
