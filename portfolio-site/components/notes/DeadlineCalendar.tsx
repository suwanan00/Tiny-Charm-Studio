"use client";

import MonthGrid from "@/components/notes/MonthGrid";
import type { Project } from "@/lib/types";

function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export default function DeadlineCalendar({ projects }: { projects: Project[] }) {
  const byDate = new Map<string, Project[]>();
  for (const p of projects) {
    if (!p.deadline) continue;
    const key = p.deadline; // already YYYY-MM-DD from Postgres date column
    if (!byDate.has(key)) byDate.set(key, []);
    byDate.get(key)!.push(p);
  }

  return (
    <MonthGrid
      renderDay={(date, isToday) => {
        const key = toKey(date);
        const dueProjects = byDate.get(key) ?? [];
        const hasDeadline = dueProjects.length > 0;

        return (
          <div
            className={`aspect-square flex flex-col items-center justify-center text-[11px] font-mono rounded-md border ${
              isToday ? "border-pine" : "border-transparent"
            } ${hasDeadline ? "bg-paper-dim" : ""}`}
            title={
              hasDeadline
                ? dueProjects.map((p) => `${p.icon} ${p.title}`).join(", ")
                : undefined
            }
          >
            <span className={isToday ? "text-pine" : "text-ink-soft"}>
              {date.getDate()}
            </span>
            {hasDeadline && (
              <div className="flex gap-0.5 mt-0.5">
                {dueProjects.slice(0, 3).map((p) => (
                  <span key={p.id} className="text-[9px]">
                    {p.icon}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      }}
    />
  );
}
