"use client";

import { useState } from "react";
import DebtCard from "@/components/debt/DebtCard";
import NewDebtForm from "@/components/debt/NewDebtForm";
import type { Debt, DebtPayment } from "@/lib/types";

export default function DebtApp({
  initialDebts,
  initialPaymentsByDebt,
}: {
  initialDebts: Debt[];
  initialPaymentsByDebt: Record<string, DebtPayment[]>;
}) {
  const [debts, setDebts] = useState(initialDebts);
  const [paymentsByDebt, setPaymentsByDebt] = useState(initialPaymentsByDebt);

  function handleDebtCreated(debt: Debt) {
    setDebts((prev) => [...prev, debt]);
    setPaymentsByDebt((prev) => ({ ...prev, [debt.id]: [] }));
  }

  function handlePaymentsChange(debtId: string, payments: DebtPayment[]) {
    setPaymentsByDebt((prev) => ({ ...prev, [debtId]: payments }));
  }

  function handleDebtDeleted(debtId: string) {
    setDebts((prev) => prev.filter((d) => d.id !== debtId));
    setPaymentsByDebt((prev) => {
      const next = { ...prev };
      delete next[debtId];
      return next;
    });
  }

  return (
    <div className="space-y-6">
      {debts.map((debt) => (
        <DebtCard
          key={debt.id}
          debt={debt}
          payments={paymentsByDebt[debt.id] ?? []}
          onPaymentsChange={handlePaymentsChange}
          onDebtDeleted={handleDebtDeleted}
        />
      ))}
      <NewDebtForm onCreated={handleDebtCreated} />
    </div>
  );
}
