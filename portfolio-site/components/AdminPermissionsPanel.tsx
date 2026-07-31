"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

const MODULES: { key: keyof Profile; label: string }[] = [
  { key: "can_shop", label: "Shop" },
  { key: "can_notes", label: "Notes" },
  { key: "can_finance", label: "รายรับ-รายจ่าย" },
  { key: "can_reviews", label: "รีวิว" },
];

export default function AdminPermissionsPanel({
  initialProfiles,
}: {
  initialProfiles: Profile[];
}) {
  const supabase = createClient();
  const [profiles, setProfiles] = useState(initialProfiles);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function togglePermission(profileId: string, key: keyof Profile) {
    const target = profiles.find((p) => p.id === profileId);
    if (!target) return;

    const newValue = !target[key];
    setSavingId(profileId);

    const { error } = await supabase
      .from("profiles")
      .update({ [key]: newValue })
      .eq("id", profileId);

    if (!error) {
      setProfiles((prev) =>
        prev.map((p) => (p.id === profileId ? { ...p, [key]: newValue } : p))
      );
    }
    setSavingId(null);
  }

  async function toggleRole(profileId: string, currentRole: string) {
    const newRole = currentRole === "admin" ? "user" : "admin";
    setSavingId(profileId);

    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", profileId);

    if (!error) {
      setProfiles((prev) =>
        prev.map((p) =>
          p.id === profileId ? { ...p, role: newRole as Profile["role"] } : p
        )
      );
    }
    setSavingId(null);
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-t border-rule">
        <thead>
          <tr className="text-left font-mono text-[11px] uppercase text-ink-soft border-b border-rule">
            <th className="py-3 pr-4">ชื่อ</th>
            <th className="py-3 pr-4">Role</th>
            {MODULES.map((m) => (
              <th key={m.key} className="py-3 pr-4 text-center">
                {m.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {profiles.map((p) => (
            <tr key={p.id} className="border-b border-rule">
              <td className="py-3 pr-4">
                {p.first_name || p.last_name
                  ? `${p.first_name} ${p.last_name}`.trim()
                  : "(no name)"}
              </td>
              <td className="py-3 pr-4">
                <button
                  onClick={() => toggleRole(p.id, p.role)}
                  disabled={savingId === p.id}
                  className={`font-mono text-[11px] px-2 py-1 border rounded-md ${
                    p.role === "admin"
                      ? "border-pine text-pine"
                      : "border-rule text-ink-soft"
                  }`}
                >
                  {p.role}
                </button>
              </td>
              {MODULES.map((m) => (
                <td key={m.key} className="py-3 pr-4 text-center">
                  <input
                    type="checkbox"
                    checked={Boolean(p[m.key])}
                    disabled={p.role === "admin" || savingId === p.id}
                    onChange={() => togglePermission(p.id, m.key)}
                    className="w-4 h-4 accent-pine"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="font-mono text-[11px] text-ink-soft mt-3">
        Admin เห็นทุกโมดูลเสมอ (ช่องติ๊กจะถูกล็อกไว้สำหรับ role admin)
      </p>
    </div>
  );
}
