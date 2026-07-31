import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/requireModule";
import NotesApp from "@/components/notes/NotesApp";
import type { Project, Subtask, DailyNote } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NotesPage() {
  const { user, hasAccess } = await requireModule("can_notes");

  if (!hasAccess) {
    return (
      <section className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="font-mono text-xs uppercase tracking-wide text-ochre mb-3">
          Access needed
        </p>
        <h1 className="font-display text-3xl mb-4">ยังไม่มีสิทธิ์เข้าถึง Notes</h1>
        <p className="text-ink-soft">
          ติดต่อผู้ดูแลระบบให้เปิดสิทธิ์โมดูลนี้ในหน้าโปรไฟล์ของ Admin
        </p>
      </section>
    );
  }

  const supabase = createClient();

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: true });

  const projectList = (projects as Project[]) ?? [];
  const projectIds = projectList.map((p) => p.id);

  let subtasks: Subtask[] = [];
  if (projectIds.length > 0) {
    const { data } = await supabase
      .from("subtasks")
      .select("*")
      .in("project_id", projectIds)
      .order("sort_order", { ascending: true });
    subtasks = (data as Subtask[]) ?? [];
  }

  const subtasksByProject: Record<string, Subtask[]> = {};
  for (const p of projectList) subtasksByProject[p.id] = [];
  for (const s of subtasks) {
    if (!subtasksByProject[s.project_id]) subtasksByProject[s.project_id] = [];
    subtasksByProject[s.project_id].push(s);
  }

  const { data: dailyNotes } = await supabase
    .from("daily_notes")
    .select("*")
    .eq("user_id", user!.id);

  return (
    <section className="max-w-5xl mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        Your workspace
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mb-4">Notes</h1>
      <p className="text-ink-soft max-w-prose mb-12">
        จัดการโปรเจกต์ หัวข้อย่อย กำหนดส่งงาน และบันทึกประจำวันของคุณ
        ข้อมูลในหน้านี้เห็นเฉพาะบัญชีของคุณเท่านั้น
      </p>

      <NotesApp
        initialProjects={projectList}
        initialSubtasksByProject={subtasksByProject}
        initialDailyNotes={(dailyNotes as DailyNote[]) ?? []}
      />
    </section>
  );
}
