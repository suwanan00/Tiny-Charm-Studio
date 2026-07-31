"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Project } from "@/lib/types";

const ICON_OPTIONS = ["📌", "🎨", "🧵", "📦", "💡", "🌱", "🛠️", "📚", "🎯", "✨"];

export default function NewProjectForm({
  onCreated,
}: {
  onCreated: (project: Project) => void;
}) {
  const supabase = createClient();
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState(ICON_OPTIONS[0]);
  const [deadline, setDeadline] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }

    const { data, error } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        title: title.trim(),
        icon,
        deadline: deadline || null,
      })
      .select()
      .single<Project>();

    if (!error && data) {
      onCreated(data);
      setTitle("");
      setDeadline("");
      setIcon(ICON_OPTIONS[0]);
    }
    setSaving(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-dashed border-rule p-5 space-y-4"
    >
      <p className="font-mono text-xs uppercase text-ink-soft">
        เพิ่มโปรเจกต์ใหม่
      </p>

      <div className="flex flex-wrap gap-1.5">
        {ICON_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setIcon(opt)}
            className={`w-8 h-8 flex items-center justify-center text-lg rounded-md border ${
              icon === opt ? "border-pine bg-paper-dim" : "border-transparent"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="ชื่อโปรเจกต์"
        required
        className="w-full bg-transparent border border-rule px-3 py-2 text-sm focus:border-pine"
      />

      <div>
        <label className="font-mono text-[11px] uppercase text-ink-soft block mb-1">
          กำหนดส่ง (ถ้ามี)
        </label>
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="bg-transparent border border-rule px-3 py-2 text-sm focus:border-pine"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="font-mono text-sm px-4 py-2 bg-pine text-paper hover:bg-pine-deep transition-colors disabled:opacity-60"
      >
        {saving ? "กำลังเพิ่ม…" : "เพิ่มโปรเจกต์"}
      </button>
    </form>
  );
}
