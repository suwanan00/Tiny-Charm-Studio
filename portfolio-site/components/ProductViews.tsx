"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ProductViews({ productCode }: { productCode: string }) {
  const supabase = createClient();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    async function loadViews() {
      const storageKey = `tcs_viewed_${productCode}`;
      const alreadyViewed = sessionStorage.getItem(storageKey);

      if (!alreadyViewed) {
        sessionStorage.setItem(storageKey, "1");
        const { data, error } = await supabase.rpc("increment_product_view", {
          p_code: productCode,
        });
        if (!error && typeof data === "number") {
          setCount(data);
          return;
        }
      }

      const { data } = await supabase
        .from("product_views")
        .select("count")
        .eq("product_code", productCode)
        .single();

      setCount(data?.count ?? 0);
    }

    loadViews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productCode]);

  return (
    <span className="inline-flex items-center gap-1 text-ink-soft" title="ยอดเข้าชมสินค้านี้">
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
      <span className="font-mono text-[11px] tabular-nums">{count ?? "—"}</span>
    </span>
  );
}
