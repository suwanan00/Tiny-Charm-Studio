"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Transaction } from "@/lib/types";

export default function NewTransactionForm({
  month,
  onCreated,
}: {
  month: string;
  onCreated: (t: Transaction) => void;
}) {
  const supabase = createClient();
  const [type, setType] = useState<"income" | "expense">("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amountNum = Number(amount);
    if (!title.trim() || !amountNum || amountNum < 0) return;
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }

    const { data, error } = await supabase
      .from("transactions")
      .insert({
        user_id: user.id,
        month,
        type,
        title: title.trim(),
        amount: amountNum,
      })
      .select()
      .single<Transaction>();

    if (!error && data) {
      onCreated(data);
      setTitle("");
      setAmount("");
    }
    setSaving(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-dashed border-rule p-4 flex flex-wrap items-end gap-3"
    >
      <div>
        <label className="font-mono text-[11px] uppercase text-ink-soft block mb-1">
          ประเภท
        </label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as "income" | "expense")}
          className="bg-transparent border border-rule px-2 py-2 text-sm focus:border-pine"
        >
          <option value="expense">รายจ่าย</option>
          <option value="income">รายรับ</option>
        </select>
      </div>

      <div className="flex-1 min-w-[160px]">
        <label className="font-mono text-[11px] uppercase text-ink-soft block mb-1">
          รายการ
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="เช่น ค่าไฟ, ขายของ"
          required
          className="w-full bg-transparent border border-rule px-3 py-2 text-sm focus:border-pine"
        />
      </div>

      <div className="w-32">
        <label className="font-mono text-[11px] uppercase text-ink-soft block mb-1">
          จำนวนเงิน
        </label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          className="w-full bg-transparent border border-rule px-3 py-2 text-sm focus:border-pine"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="font-mono text-sm px-4 py-2 bg-pine text-paper hover:bg-pine-deep transition-colors disabled:opacity-60"
      >
        {saving ? "กำลังเพิ่ม…" : "เพิ่มรายการ"}
      </button>
    </form>
  );
}
