"use client";

import { useState } from "react";
import MonthNav, { monthKey } from "@/components/finance/MonthNav";
import NewTransactionForm from "@/components/finance/NewTransactionForm";
import TransactionList from "@/components/finance/TransactionList";
import MonthlyChart from "@/components/finance/MonthlyChart";
import type { Transaction } from "@/lib/types";

export default function FinanceApp({
  initialTransactions,
}: {
  initialTransactions: Transaction[];
}) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const currentMonthKey = monthKey(cursor);
  const monthTransactions = transactions.filter(
    (t) => t.month === currentMonthKey
  );

  function handleCreated(t: Transaction) {
    setTransactions((prev) => [...prev, t]);
  }

  function handleMonthTransactionsChange(updated: Transaction[]) {
    setTransactions((prev) => [
      ...prev.filter((t) => t.month !== currentMonthKey),
      ...updated,
    ]);
  }

  return (
    <div className="space-y-12">
      <div>
        <MonthNav date={cursor} onChange={setCursor} />

        <div className="mt-6 space-y-4">
          <TransactionList
            transactions={monthTransactions}
            onTransactionsChange={handleMonthTransactionsChange}
          />
          <NewTransactionForm month={currentMonthKey} onCreated={handleCreated} />
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl italic mb-6">
          กราฟรายรับ-รายจ่ายรายเดือน
        </h2>
        <MonthlyChart transactions={transactions} />
      </div>
    </div>
  );
}
