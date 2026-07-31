"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import type { Project, Subtask } from "@/lib/types";

export default function StatsChart({
  projects,
  subtasksByProject,
}: {
  projects: Project[];
  subtasksByProject: Record<string, Subtask[]>;
}) {
  const barData = projects.map((p) => {
    const subtasks = subtasksByProject[p.id] ?? [];
    const done = subtasks.filter((s) => s.is_done).length;
    const total = subtasks.length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return {
      name: `${p.icon} ${p.title}`.slice(0, 18),
      percent: pct,
    };
  });

  const allSubtasks = Object.values(subtasksByProject).flat();
  const totalDone = allSubtasks.filter((s) => s.is_done).length;
  const totalPending = allSubtasks.length - totalDone;

  const pieData = [
    { name: "เสร็จแล้ว", value: totalDone },
    { name: "ยังไม่เสร็จ", value: totalPending },
  ];
  const PIE_COLORS = ["#2F5233", "#CFCBBC"];

  if (projects.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        ยังไม่มีข้อมูลให้แสดงกราฟ — เพิ่มโปรเจกต์และหัวข้อย่อยก่อน
      </p>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div>
        <p className="font-mono text-xs uppercase text-ink-soft mb-3">
          ความคืบหน้าแต่ละโปรเจกต์ (%)
        </p>
        <ResponsiveContainer width="100%" height={Math.max(160, barData.length * 40)}>
          <BarChart data={barData} layout="vertical" margin={{ left: 10, right: 20 }}>
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
            <YAxis
              type="category"
              dataKey="name"
              width={120}
              tick={{ fontSize: 11 }}
            />
            <Tooltip
              formatter={(value: number) => [`${value}%`, "ความคืบหน้า"]}
              contentStyle={{ fontSize: 12, fontFamily: "monospace" }}
            />
            <Bar dataKey="percent" fill="#2F5233" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div>
        <p className="font-mono text-xs uppercase text-ink-soft mb-3">
          หัวข้อย่อยทั้งหมด: เสร็จ vs ยังไม่เสร็จ
        </p>
        {allSubtasks.length === 0 ? (
          <p className="text-sm text-ink-soft">ยังไม่มีหัวข้อย่อย</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                innerRadius={50}
                outerRadius={80}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, fontFamily: "monospace" }} />
            </PieChart>
          </ResponsiveContainer>
        )}
        <div className="flex gap-4 mt-2 font-mono text-xs text-ink-soft">
          <span>
            <span className="inline-block w-2 h-2 rounded-full bg-pine mr-1" />
            เสร็จแล้ว {totalDone}
          </span>
          <span>
            <span className="inline-block w-2 h-2 rounded-full bg-rule mr-1" />
            ยังไม่เสร็จ {totalPending}
          </span>
        </div>
      </div>
    </div>
  );
}
