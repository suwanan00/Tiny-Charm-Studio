"use client";

import { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { createClient } from "@/lib/supabase/client";
import { monthKey } from "@/components/finance/MonthNav";
import type { Debt, DebtPayment } from "@/lib/types";

function formatBaht(n: number) {
  return `฿${n.toLocaleString("th-TH", { maximumFractionDigits: 0 })}`;
}

export default function DebtCard({
  debt,
  payments,
  onPaymentsChange,
  onDebtDeleted,
}: {
  debt: Debt;
  payments: DebtPayment[];
  onPaymentsChange: (debtId: string, payments: DebtPayment[]) => void;
  onDebtDeleted: (debtId: string) => void;
}) {
  const supabase = createClient();
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState(() => monthKey(new Date()).slice(0, 7));
  const [saving, setSaving] = useState(false);

  const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const remaining = Math.max(debt.total_amount - totalPaid, 0);
  const pct = debt.total_amount > 0 ? Math.min(100, Math.round((totalPaid / debt.total_amount) * 100)) : 0;
  const isPaidOff = remaining <= 0;

  const pieData = [
    { name: "จ่ายแล้ว", value: totalPaid },
    { name: "คงเหลือ", value: remaining },
  ];
  const PIE_COLORS = ["#6EE7B7", "#FDA4AF"];

  async function addPayment(e: React.FormEvent) {
    e.preventDefault();
    const amountNum = Number(amount);
    if (!amountNum || amountNum < 0) return;
    setSaving(true);

    const { data, error } = await supabase
      .from("debt_payments")
      .insert({ debt_id: debt.id, month: `${month}-01`, amount: amountNum })
      .select()
      .single<DebtPayment>();

    if (!error && data) {
      onPaymentsChange(debt.id, [...payments, data]);
      setAmount("");
    }
    setSaving(false);
  }

  async function deletePayment(paymentId: string) {
    onPaymentsChange(
      debt.id,
      payments.filter((p) => p.id !== paymentId)
    );
    await supabase.from("debt_payments").delete().eq("id", paymentId);
  }

  async function deleteDebt() {
    if (!confirm(`ลบรายการหนี้ "${debt.title}" ใช่ไหม?`)) return;
    onDebtDeleted(debt.id);
    await supabase.from("debts").delete().eq("id", debt.id);
  }

  return (
    <div className="border border-rule p-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="font-display text-lg">{debt.title}</h3>
          <p className="font-mono text-xs text-ink-soft mt-1">
            ยอดเต็ม {formatBaht(debt.total_amount)}
          </p>
        </div>
        <button
          onClick={deleteDebt}
          className="font-mono text-[11px] text-ink-soft hover:text-ochre transition-colors"
        >
          ลบ
        </button>
      </div>

      <div className="grid sm:grid-cols-[1fr_140px] gap-4 items-center mb-4">
        <div>
          <div className="h-2 bg-paper-dim rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${isPaidOff ? "bg-pine" : "bg-rose-300"}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="font-mono text-[11px] text-ink-soft mt-1">
            จ่ายแล้ว {formatBaht(totalPaid)} ({pct}%) — คงเหลือ {formatBaht(remaining)}
            {isPaidOff && " 🎉 จ่ายครบแล้ว"}
          </p>
        </div>

        {debt.total_amount > 0 && (
          <ResponsiveContainer width="100%" height={100}>
            <PieChart>
              <Pie data={pieData} dataKey="value" innerRadius={28} outerRadius={45}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => formatBaht(value)}
                contentStyle={{ fontSize: 11, fontFamily: "monospace" }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {payments.length > 0 && (
        <ul className="space-y-1 mb-4 font-mono text-xs text-ink-soft">
          {payments
            .slice()
            .sort((a, b) => b.month.localeCompare(a.month))
            .map((p) => (
              <li key={p.id} className="flex items-center justify-between group">
                <span>{p.month.slice(0, 7)}</span>
                <span>{formatBaht(Number(p.amount))}</span>
                <button
                  onClick={() => deletePayment(p.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ✕
                </button>
              </li>
            ))}
        </ul>
      )}

      <form onSubmit={addPayment} className="flex flex-wrap items-end gap-2">
        <div>
          <label className="font-mono text-[11px] uppercase text-ink-soft block mb-1">
            เดือน
          </label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="bg-transparent border border-rule px-2 py-1.5 text-sm focus:border-pine"
          />
        </div>
        <div className="w-28">
          <label className="font-mono text-[11px] uppercase text-ink-soft block mb-1">
            ยอดชำระ
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-transparent border border-rule px-2 py-1.5 text-sm focus:border-pine"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="font-mono text-xs px-3 py-2 border border-ink hover:border-pine hover:text-pine transition-colors disabled:opacity-60"
        >
          บันทึกยอดชำระ
        </button>
      </form>
    </div>
  );
}
