import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";
import AdminPermissionsPanel from "@/components/AdminPermissionsPanel";
import type { Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single<Profile>();

  let allProfiles: Profile[] = [];
  if (profile?.role === "admin") {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: true });
    allProfiles = (data as Profile[]) ?? [];
  }

  return (
    <section className="max-w-3xl mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        Account
      </p>
      <h1 className="font-display text-4xl mb-10">โปรไฟล์</h1>

      <dl className="divide-y divide-rule border-t border-b border-rule max-w-md mb-4">
        <div className="py-4 flex justify-between">
          <dt className="font-mono text-xs uppercase text-ink-soft">ชื่อ</dt>
          <dd>
            {profile
              ? `${profile.first_name} ${profile.last_name}`.trim() || "—"
              : "—"}
          </dd>
        </div>
        <div className="py-4 flex justify-between">
          <dt className="font-mono text-xs uppercase text-ink-soft">อีเมล</dt>
          <dd>{user.email}</dd>
        </div>
        <div className="py-4 flex justify-between">
          <dt className="font-mono text-xs uppercase text-ink-soft">สิทธิ์</dt>
          <dd className="font-mono text-xs uppercase">
            {profile?.role ?? "user"}
          </dd>
        </div>
      </dl>

      <LogoutButton className="font-mono text-sm px-5 py-3 border border-ink hover:border-pine hover:text-pine transition-colors" />

      {profile?.role === "admin" && (
        <div className="mt-16">
          <h2 className="font-display text-2xl italic mb-2">
            จัดการสิทธิ์สมาชิก
          </h2>
          <p className="text-ink-soft text-sm mb-6">
            ติ๊กเพื่อเปิด/ปิดการมองเห็นแต่ละโมดูลให้สมาชิกแต่ละคน
          </p>
          <AdminPermissionsPanel initialProfiles={allProfiles} />
        </div>
      )}
    </section>
  );
}
