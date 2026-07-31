"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ViewCounterBadge() {
  const supabase = createClient();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    async function loadCount() {
      const alreadyCounted = sessionStorage.getItem("tcs_visit_counted");

      if (!alreadyCounted) {
        sessionStorage.setItem("tcs_visit_counted", "1");
        const { data, error } = await supabase.rpc("increment_site_visits");
        if (!error && typeof data === "number") {
          setCount(data);
          return;
        }
      }

      const { data } = await supabase
        .from("site_visits")
        .select("count")
        .eq("id", 1)
        .single();

      if (data) setCount(data.count);
    }

    loadCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-lg border border-rule px-2 py-1"
      title="ยอดเข้าชมเว็บทั้งหมด"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-ink-soft"
        aria-hidden="true"
      >
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
      <span className="font-mono text-[11px] text-ink-soft tabular-nums">
        {count ?? "—"}
      </span>
    </div>
  );
}
