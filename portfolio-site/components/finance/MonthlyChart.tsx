"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { Transaction } from "@/lib/types";

function formatBaht(n: number) {
  return `฿${n.toLocaleString("th-TH", { maximumFractionDigits: 0 })}`;
}

export default function MonthlyChart({
  transactions,
}: {
  transactions: Transaction[];
}) {
  const byMonth = new Map<string, { income: number; expense: number }>();

  for (const t of transactions) {
    const key = t.month.slice(0, 7); // YYYY-MM
    if (!byMonth.has(key)) byMonth.set(key, { income: 0, expense: 0 });
    const bucket = byMonth.get(key)!;
    if (t.type === "income") bucket.income += Number(t.amount);
    else bucket.expense += Number(t.amount);
  }

  const data = Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([key, v]) => ({ month: key.slice(5), ...v }));

  if (data.length === 0) {
    return <p className="text-sm text-ink-soft">ยังไม่มีข้อมูลให้แสดงกราฟ</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip
          formatter={(value: number) => formatBaht(value)}
          contentStyle={{ fontSize: 12, fontFamily: "monospace" }}
        />
        <Legend wrapperStyle={{ fontSize: 12, fontFamily: "monospace" }} />
        <Bar dataKey="income" name="รายรับ" fill="#6EE7B7" radius={[4, 4, 0, 0]} />
        <Bar dataKey="expense" name="รายจ่าย" fill="#FDA4AF" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
