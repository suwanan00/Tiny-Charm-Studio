"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Debt } from "@/lib/types";

export default function NewDebtForm({
  onCreated,
}: {
  onCreated: (debt: Debt) => void;
}) {
  const supabase = createClient();
  const [title, setTitle] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amountNum = Number(totalAmount);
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
      .from("debts")
      .insert({ user_id: user.id, title: title.trim(), total_amount: amountNum })
      .select()
      .single<Debt>();

    if (!error && data) {
      onCreated(data);
      setTitle("");
      setTotalAmount("");
    }
    setSaving(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-dashed border-rule p-4 flex flex-wrap items-end gap-3"
    >
      <div className="flex-1 min-w-[160px]">
        <label className="font-mono text-[11px] uppercase text-ink-soft block mb-1">
          ชื่อหนี้
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="เช่น บัตรเครดิต A"
          required
          className="w-full bg-transparent border border-rule px-3 py-2 text-sm focus:border-pine"
        />
      </div>

      <div className="w-40">
        <label className="font-mono text-[11px] uppercase text-ink-soft block mb-1">
          ยอดหนี้เต็ม
        </label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={totalAmount}
          onChange={(e) => setTotalAmount(e.target.value)}
          required
          className="w-full bg-transparent border border-rule px-3 py-2 text-sm focus:border-pine"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="font-mono text-sm px-4 py-2 bg-pine text-paper hover:bg-pine-deep transition-colors disabled:opacity-60"
      >
        {saving ? "กำลังเพิ่ม…" : "เพิ่มรายการหนี้"}
      </button>
    </form>
  );
}
