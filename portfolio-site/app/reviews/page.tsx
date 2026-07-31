import { requireModule } from "@/lib/requireModule";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const { hasAccess } = await requireModule("can_reviews");

  if (!hasAccess) {
    return (
      <section className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="font-mono text-xs uppercase tracking-wide text-ochre mb-3">
          Access needed
        </p>
        <h1 className="font-display text-3xl mb-4">ยังไม่มีสิทธิ์เข้าถึงรีวิว</h1>
        <p className="text-ink-soft">
          ติดต่อผู้ดูแลระบบให้เปิดสิทธิ์โมดูลนี้ในหน้าโปรไฟล์ของ Admin
        </p>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        Coming soon
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mb-4">รีวิว</h1>
      <p className="text-ink-soft max-w-prose">
        โมดูลนี้ยังไม่ได้ระบุรายละเอียด — บอกผมได้เลยว่าต้องการให้หน้ารีวิว
        มีอะไรบ้าง แล้วจะสร้างต่อให้ครับ
      </p>
    </section>
  );
}
