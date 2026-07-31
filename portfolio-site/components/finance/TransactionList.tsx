"use client";

import { createClient } from "@/lib/supabase/client";
import type { Transaction } from "@/lib/types";

function formatBaht(n: number) {
  return `฿${n.toLocaleString("th-TH", { maximumFractionDigits: 0 })}`;
}

function Column({
  title,
  colorClasses,
  items,
  onToggle,
  onDelete,
}: {
  title: string;
  colorClasses: string;
  items: Transaction[];
  onToggle: (t: Transaction) => void;
  onDelete: (id: string) => void;
}) {
  const total = items.reduce((sum, t) => sum + Number(t.amount), 0);
  const totalRemaining = items
    .filter((t) => !t.is_paid)
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div className={`rounded-lg border p-4 ${colorClasses}`}>
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="font-display text-lg">{title}</h3>
        <span className="font-mono text-sm">{formatBaht(total)}</span>
      </div>

      {items.length === 0 ? (
        <p className="text-sm opacity-70">ยังไม่มีรายการ</p>
      ) : (
        <ul className="space-y-2">
          {items.map((t) => (
            <li key={t.id} className="flex items-center gap-2 group">
              <button
                onClick={() => onToggle(t)}
                className={`text-sm flex-1 text-left ${
                  t.is_paid ? "line-through opacity-50" : ""
                }`}
              >
                {t.title}
              </button>
              <span
                className={`font-mono text-sm ${t.is_paid ? "line-through opacity-50" : ""}`}
              >
                {formatBaht(Number(t.amount))}
              </span>
              <button
                onClick={() => onDelete(t.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                aria-label={`Delete ${t.title}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      {items.some((t) => !t.is_paid) && (
        <p className="font-mono text-xs mt-3 opacity-70">
          คงเหลือที่ยังไม่ขีด: {formatBaht(totalRemaining)}
        </p>
      )}
    </div>
  );
}

export default function TransactionList({
  transactions,
  onTransactionsChange,
}: {
  transactions: Transaction[];
  onTransactionsChange: (transactions: Transaction[]) => void;
}) {
  const supabase = createClient();

  async function toggle(t: Transaction) {
    onTransactionsChange(
      transactions.map((x) => (x.id === t.id ? { ...x, is_paid: !x.is_paid } : x))
    );
    await supabase
      .from("transactions")
      .update({ is_paid: !t.is_paid })
      .eq("id", t.id);
  }

  async function remove(id: string) {
    onTransactionsChange(transactions.filter((x) => x.id !== id));
    await supabase.from("transactions").delete().eq("id", id);
  }

  const income = transactions.filter((t) => t.type === "income");
  const expense = transactions.filter((t) => t.type === "expense");

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <Column
        title="รายรับ"
        colorClasses="bg-emerald-50 border-emerald-200 text-emerald-900"
        items={income}
        onToggle={toggle}
        onDelete={remove}
      />
      <Column
        title="รายจ่าย"
        colorClasses="bg-rose-50 border-rose-200 text-rose-900"
        items={expense}
        onToggle={toggle}
        onDelete={remove}
      />
    </div>
  );
}
