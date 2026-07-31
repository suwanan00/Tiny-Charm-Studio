import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/requireModule";
import FinanceApp from "@/components/finance/FinanceApp";
import type { Transaction } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const { user, hasAccess } = await requireModule("can_finance");

  if (!hasAccess) {
    return (
      <section className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="font-mono text-xs uppercase tracking-wide text-ochre mb-3">
          Access needed
        </p>
        <h1 className="font-display text-3xl mb-4">
          ยังไม่มีสิทธิ์เข้าถึงรายรับ-รายจ่าย
        </h1>
        <p className="text-ink-soft">
          ติดต่อผู้ดูแลระบบให้เปิดสิทธิ์โมดูลนี้ในหน้าโปรไฟล์ของ Admin
        </p>
      </section>
    );
  }

  const supabase = createClient();
  const { data } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: true });

  return (
    <section className="max-w-5xl mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        Your finances
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mb-4">
        รายรับ-รายจ่าย
      </h1>
      <p className="text-ink-soft max-w-prose mb-12">
        กำหนดรายการรายรับ-รายจ่ายของแต่ละเดือน คลิกที่ชื่อรายการเพื่อขีดฆ่า
        เมื่อจ่าย/ได้รับแล้ว ข้อมูลเห็นเฉพาะบัญชีของคุณเท่านั้น
      </p>

      <FinanceApp initialTransactions={(data as Transaction[]) ?? []} />
    </section>
  );
}
