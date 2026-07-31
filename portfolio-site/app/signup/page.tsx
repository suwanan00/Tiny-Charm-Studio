"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
      return;
    }
    if (password.length < 6) {
      setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }

    setStatus("loading");

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { first_name: firstName, last_name: lastName },
      },
    });

    if (signUpError) {
      setStatus("idle");
      setError(signUpError.message);
      return;
    }

    setStatus("done");
  }

  async function handleGoogleSignup() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  if (status === "done") {
    return (
      <section className="max-w-md mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-3xl mb-4">ตรวจสอบอีเมลของคุณ</h1>
        <p className="text-ink-soft">
          เราส่งลิงก์ยืนยันไปที่ <span className="text-ink">{email}</span> แล้ว
          ยืนยันอีเมลก่อนเข้าสู่ระบบครั้งแรก
        </p>
        <Link href="/login" className="inline-block mt-8 text-pine underline">
          ไปหน้าเข้าสู่ระบบ
        </Link>
      </section>
    );
  }

  return (
    <section className="max-w-md mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        Create account
      </p>
      <h1 className="font-display text-4xl mb-10">สมัครสมาชิก</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="font-mono text-xs uppercase text-ink-soft block mb-2">
              ชื่อ
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full bg-transparent border border-rule px-3 py-2 focus:border-pine"
            />
          </div>
          <div>
            <label className="font-mono text-xs uppercase text-ink-soft block mb-2">
              นามสกุล
            </label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full bg-transparent border border-rule px-3 py-2 focus:border-pine"
            />
          </div>
        </div>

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

        <div>
          <label className="font-mono text-xs uppercase text-ink-soft block mb-2">
            ยืนยันรหัสผ่าน
          </label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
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
          disabled={status === "loading"}
          className="w-full font-mono text-sm px-5 py-3 bg-pine text-paper hover:bg-pine-deep transition-colors disabled:opacity-60"
        >
          {status === "loading" ? "กำลังสมัคร…" : "สมัครสมาชิก"}
        </button>
      </form>

      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px bg-rule" />
        <span className="font-mono text-xs text-ink-soft">หรือ</span>
        <div className="flex-1 h-px bg-rule" />
      </div>

      <button
        onClick={handleGoogleSignup}
        className="w-full font-mono text-sm px-5 py-3 border border-ink hover:border-pine hover:text-pine transition-colors"
      >
        สมัครด้วย Google
      </button>

      <p className="mt-8 text-sm text-ink-soft text-center">
        มีบัญชีอยู่แล้ว?{" "}
        <Link href="/login" className="text-pine underline">
          เข้าสู่ระบบ
        </Link>
      </p>
    </section>
  );
}
