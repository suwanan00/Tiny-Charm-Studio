"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setLoading(false);
      setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      return;
    }

    const next = searchParams.get("next") || "/";
    router.push(next);
    router.refresh();
  }

  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  return (
    <section className="max-w-md mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        Welcome back
      </p>
      <h1 className="font-display text-4xl mb-10">เข้าสู่ระบบ</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="font-mono text-xs uppercase text-ink-soft block mb-2">
            อีเมล
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent border border-rule px-3 py-2 focus:border-pine"
          />
        </div>

        <div>
          <label className="font-mono text-xs uppercase text-ink-soft block mb-2">
            รหัสผ่าน
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-transparent border border-rule px-3 py-2 focus:border-pine"
          />
        </div>

        {error && (
          <p className="text-sm text-ochre" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full font-mono text-sm px-5 py-3 bg-pine text-paper hover:bg-pine-deep transition-colors disabled:opacity-60"
        >
          {loading ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
        </button>
      </form>

      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px bg-rule" />
        <span className="font-mono text-xs text-ink-soft">หรือ</span>
        <div className="flex-1 h-px bg-rule" />
      </div>

      <button
        onClick={handleGoogleLogin}
        className="w-full font-mono text-sm px-5 py-3 border border-ink hover:border-pine hover:text-pine transition-colors"
      >
        เข้าสู่ระบบด้วย Google
      </button>

      <p className="mt-8 text-sm text-ink-soft text-center">
        ยังไม่มีบัญชี?{" "}
        <Link href="/signup" className="text-pine underline">
          สมัครสมาชิก
        </Link>
      </p>
    </section>
  );
}
