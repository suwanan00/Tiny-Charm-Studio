import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/requireModule";
import DebtApp from "@/components/debt/DebtApp";
import type { Debt, DebtPayment } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DebtPage() {
  const { user, hasAccess } = await requireModule("can_finance");

  if (!hasAccess) {
    return (
      <section className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="font-mono text-xs uppercase tracking-wide text-ochre mb-3">
          Access needed
        </p>
        <h1 className="font-display text-3xl mb-4">ยังไม่มีสิทธิ์เข้าถึงยอดหนี้</h1>
        <p className="text-ink-soft">
          ติดต่อผู้ดูแลระบบให้เปิดสิทธิ์โมดูลนี้ในหน้าโปรไฟล์ของ Admin
        </p>
      </section>
    );
  }

  const supabase = createClient();

  const { data: debts } = await supabase
    .from("debts")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: true });

  const debtList = (debts as Debt[]) ?? [];
  const debtIds = debtList.map((d) => d.id);

  let payments: DebtPayment[] = [];
  if (debtIds.length > 0) {
    const { data } = await supabase
      .from("debt_payments")
      .select("*")
      .in("debt_id", debtIds);
    payments = (data as DebtPayment[]) ?? [];
  }

  const paymentsByDebt: Record<string, DebtPayment[]> = {};
  for (const d of debtList) paymentsByDebt[d.id] = [];
  for (const p of payments) {
    if (!paymentsByDebt[p.debt_id]) paymentsByDebt[p.debt_id] = [];
    paymentsByDebt[p.debt_id].push(p);
  }

  return (
    <section className="max-w-5xl mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        Your debts
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mb-4">ยอดหนี้</h1>
      <p className="text-ink-soft max-w-prose mb-12">
        ตั้งยอดหนี้เต็มจำนวน แล้วบันทึกยอดที่ชำระในแต่ละเดือนเพื่อตัดยอดจริง
        พร้อมกราฟเช็คว่าจ่ายใกล้หมดหรือยัง
      </p>

      <DebtApp initialDebts={debtList} initialPaymentsByDebt={paymentsByDebt} />
    </section>
  );
}
