"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Project, Subtask } from "@/lib/types";

export default function ProjectCard({
  project,
  subtasks,
  onSubtasksChange,
  onProjectDeleted,
}: {
  project: Project;
  subtasks: Subtask[];
  onSubtasksChange: (projectId: string, subtasks: Subtask[]) => void;
  onProjectDeleted: (projectId: string) => void;
}) {
  const supabase = createClient();
  const [newSubtask, setNewSubtask] = useState("");
  const [adding, setAdding] = useState(false);

  const done = subtasks.filter((s) => s.is_done).length;
  const total = subtasks.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  async function toggleSubtask(subtask: Subtask) {
    const optimistic = subtasks.map((s) =>
      s.id === subtask.id ? { ...s, is_done: !s.is_done } : s
    );
    onSubtasksChange(project.id, optimistic);

    await supabase
      .from("subtasks")
      .update({ is_done: !subtask.is_done })
      .eq("id", subtask.id);
  }

  async function addSubtask(e: React.FormEvent) {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    setAdding(true);

    const { data, error } = await supabase
      .from("subtasks")
      .insert({
        project_id: project.id,
        title: newSubtask.trim(),
        sort_order: subtasks.length,
      })
      .select()
      .single<Subtask>();

    if (!error && data) {
      onSubtasksChange(project.id, [...subtasks, data]);
      setNewSubtask("");
    }
    setAdding(false);
  }

  async function deleteSubtask(subtaskId: string) {
    onSubtasksChange(
      project.id,
      subtasks.filter((s) => s.id !== subtaskId)
    );
    await supabase.from("subtasks").delete().eq("id", subtaskId);
  }

  async function deleteProject() {
    if (!confirm(`ลบโปรเจกต์ "${project.title}" ใช่ไหม?`)) return;
    onProjectDeleted(project.id);
    await supabase.from("projects").delete().eq("id", project.id);
  }

  const isOverdue =
    project.deadline && new Date(project.deadline) < new Date() && pct < 100;

  return (
    <div className="border border-rule p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl leading-none">{project.icon}</span>
          <h3 className="font-display text-lg">{project.title}</h3>
        </div>
        <button
          onClick={deleteProject}
          className="font-mono text-[11px] text-ink-soft hover:text-ochre transition-colors"
          aria-label={`Delete ${project.title}`}
        >
          ลบ
        </button>
      </div>

      {project.deadline && (
        <p
          className={`font-mono text-[11px] mt-2 ${
            isOverdue ? "text-ochre" : "text-ink-soft"
          }`}
        >
          กำหนดส่ง: {project.deadline} {isOverdue && "(เลยกำหนด)"}
        </p>
      )}

      <div className="mt-3">
        <div className="h-2 bg-paper-dim rounded-full overflow-hidden">
          <div
            className="h-full bg-pine transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="font-mono text-[11px] text-ink-soft mt-1">
          {done}/{total} เสร็จแล้ว ({pct}%)
        </p>
      </div>

      <ul className="mt-4 space-y-2">
        {subtasks.map((s) => (
          <li key={s.id} className="flex items-center gap-2 group">
            <input
              type="checkbox"
              checked={s.is_done}
              onChange={() => toggleSubtask(s)}
              className="w-4 h-4 accent-pine shrink-0"
            />
            <span
              className={`text-sm flex-1 ${
                s.is_done ? "line-through text-ink-soft" : ""
              }`}
            >
              {s.title}
            </span>
            <button
              onClick={() => deleteSubtask(s.id)}
              className="text-ink-soft hover:text-ochre text-xs opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label={`Delete ${s.title}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={addSubtask} className="mt-3 flex gap-2">
        <input
          type="text"
          value={newSubtask}
          onChange={(e) => setNewSubtask(e.target.value)}
          placeholder="เพิ่มหัวข้อย่อย…"
          className="flex-1 bg-transparent border border-rule px-2 py-1.5 text-sm focus:border-pine"
        />
        <button
          type="submit"
          disabled={adding}
          className="font-mono text-xs px-3 py-1.5 border border-ink hover:border-pine hover:text-pine transition-colors disabled:opacity-60"
        >
          เพิ่ม
        </button>
      </form>
    </div>
  );
}
