"use client";

import { useState } from "react";
import MonthGrid from "@/components/notes/MonthGrid";
import { createClient } from "@/lib/supabase/client";
import type { DailyNote } from "@/lib/types";

function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export default function DailyNotesCalendar({
  initialNotes,
}: {
  initialNotes: DailyNote[];
}) {
  const supabase = createClient();
  const [notes, setNotes] = useState<Map<string, DailyNote>>(
    new Map(initialNotes.map((n) => [n.note_date, n]))
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  function openDay(date: Date) {
    const key = toKey(date);
    setSelectedKey(key);
    setDraft(notes.get(key)?.content ?? "");
  }

  async function saveNote() {
    if (!selectedKey) return;
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }

    const { data, error } = await supabase
      .from("daily_notes")
      .upsert(
        { user_id: user.id, note_date: selectedKey, content: draft },
        { onConflict: "user_id,note_date" }
      )
      .select()
      .single<DailyNote>();

    if (!error && data) {
      setNotes((prev) => {
        const next = new Map(prev);
        if (draft.trim() === "") {
          next.delete(selectedKey);
        } else {
          next.set(selectedKey, data);
        }
        return next;
      });
    }
    setSaving(false);
    setSelectedKey(null);
  }

  return (
    <div className="grid md:grid-cols-[1fr_260px] gap-8">
      <MonthGrid
        renderDay={(date, isToday) => {
          const key = toKey(date);
          const hasNote = notes.has(key);
          return (
            <button
              onClick={() => openDay(date)}
              className={`w-full aspect-square flex flex-col items-center justify-center text-[11px] font-mono rounded-md border transition-colors ${
                isToday ? "border-pine" : "border-transparent"
              } ${
                selectedKey === key
                  ? "bg-pine text-paper"
                  : hasNote
                  ? "bg-paper-dim hover:border-pine"
                  : "hover:border-rule"
              }`}
            >
              <span className={selectedKey === key ? "text-paper" : isToday ? "text-pine" : "text-ink-soft"}>
                {date.getDate()}
              </span>
              {hasNote && selectedKey !== key && (
                <span className="w-1 h-1 rounded-full bg-ochre mt-0.5" />
              )}
            </button>
          );
        }}
      />

      <div>
        {selectedKey ? (
          <div>
            <p className="font-mono text-xs uppercase text-ink-soft mb-2">
              {selectedKey}
            </p>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={6}
              placeholder="บันทึกของวันนี้…"
              className="w-full bg-transparent border border-rule px-3 py-2 text-sm focus:border-pine"
            />
            <div className="flex gap-2 mt-3">
              <button
                onClick={saveNote}
                disabled={saving}
                className="font-mono text-xs px-4 py-2 bg-pine text-paper hover:bg-pine-deep transition-colors disabled:opacity-60"
              >
                {saving ? "กำลังบันทึก…" : "บันทึก"}
              </button>
              <button
                onClick={() => setSelectedKey(null)}
                className="font-mono text-xs px-4 py-2 border border-rule hover:border-ink transition-colors"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-ink-soft">
            คลิกวันที่ในปฏิทินเพื่อเขียนหรือแก้ไขบันทึกของวันนั้น
          </p>
        )}
      </div>
    </div>
  );
}
