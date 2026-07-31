"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";
import LogoutButton from "@/components/LogoutButton";
import ViewCounterBadge from "@/components/ViewCounterBadge";

type NavLink = { href: string; code: string; label: string };

const ALWAYS_VISIBLE: NavLink[] = [
  { href: "/", code: "01", label: "Home" },
  { href: "/works", code: "02", label: "Shop" },
];

export default function Nav() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        setEmail(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setEmail(user.email ?? null);

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single<Profile>();

      if (active) {
        setProfile(data ?? null);
        setLoading(false);
      }
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadSession();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isAdmin = profile?.role === "admin";

  const memberLinks: NavLink[] = [];
  if (email && (isAdmin || profile?.can_notes)) {
    memberLinks.push({ href: "/notes", code: "03", label: "Notes" });
  }
  if (email && (isAdmin || profile?.can_finance)) {
    memberLinks.push({ href: "/finance", code: "04", label: "รายรับ-รายจ่าย" });
    memberLinks.push({ href: "/debt", code: "05", label: "ยอดหนี้" });
  }
  if (email && (isAdmin || profile?.can_reviews)) {
    memberLinks.push({ href: "/reviews", code: "06", label: "รีวิว" });
  }

  const links = [...ALWAYS_VISIBLE, ...memberLinks];

  return (
    <header className="border-b border-rule">
      <div className="max-w-5xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-y-3">
        <Link
          href="/"
          className="font-display italic text-xl tracking-tight text-ink hover:text-pine transition-colors"
        >
          Tiny Charm Studio
        </Link>

        <nav
          aria-label="Primary"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[13px]"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group inline-flex items-baseline gap-1.5 text-ink-soft hover:text-pine transition-colors"
            >
              <span className="text-[11px] text-ochre group-hover:text-pine">
                {link.code}
              </span>
              <span className="uppercase tracking-wide">{link.label}</span>
            </Link>
          ))}

          {!loading && email && (
            <>
              <Link
                href="/profile"
                className="group inline-flex items-baseline gap-1.5 text-ink-soft hover:text-pine transition-colors"
              >
                <span className="text-[11px] text-ochre group-hover:text-pine">
                  07
                </span>
                <span className="uppercase tracking-wide">โปรไฟล์</span>
              </Link>
              <LogoutButton className="uppercase tracking-wide text-ink-soft hover:text-pine transition-colors" />
            </>
          )}

          {!loading && !email && (
            <Link
              href="/login"
              className="uppercase tracking-wide text-ink-soft hover:text-pine transition-colors"
            >
              Login
            </Link>
          )}
        </nav>

        <ViewCounterBadge />
      </div>
    </header>
  );
}
