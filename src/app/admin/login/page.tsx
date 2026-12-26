"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Lock, Loader2, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { hasSupabasePublicConfig } from "@/lib/supabase/config";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!hasSupabasePublicConfig()) {
      setError("Supabase public environment variables are not configured.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInErr) {
        setError(signInErr.message);
        return;
      }

      const roleRes = await fetch("/api/admin/me");
      if (!roleRes.ok) {
        await supabase.auth.signOut();
        setError("This account is not assigned an active staff role.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--sbf-bg)] px-4">
      <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-6 shadow-md sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/brand/sbf-logo.svg"
            alt="SBF Foods"
            width={64}
            height={64}
            className="h-16 w-16 rounded-full shadow-xs"
          />
          <h1 className="font-display mt-3 text-3xl font-extrabold uppercase tracking-wide text-[var(--sbf-crimson)]">
            SBF Staff Console
          </h1>
          <p className="mt-1 text-sm text-[var(--sbf-ink-muted)]">
            Sign in with your Super Admin or Branch Manager account.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1 block text-xs font-bold uppercase text-[var(--sbf-ink-muted)]"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1 block text-xs font-bold uppercase text-[var(--sbf-ink-muted)]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3.5 text-sm"
            />
          </div>

          {error && (
            <p className="rounded-[var(--radius-sm)] border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] text-sm font-bold text-white hover:bg-[var(--sbf-crimson-hover)] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            <span>Sign In</span>
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--sbf-ink-muted)] hover:text-[var(--sbf-crimson)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Customer Menu</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
