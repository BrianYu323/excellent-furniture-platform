"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, Loader2, Lock, ShieldCheck, UserPlus } from "lucide-react";
import {
  adminGetMe,
  adminLogin,
  adminRegisterInitialAdmin,
  clearAdminSession,
  getAdminToken,
} from "@/lib/admin-api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "bootstrap">("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) return;
    adminGetMe()
      .then(() => {
        router.replace("/admin");
      })
      .catch(() => {
        clearAdminSession();
      });
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);

    try {
      if (mode === "bootstrap") {
        await adminRegisterInitialAdmin(email.trim(), name.trim(), password);
        await adminLogin(email.trim(), password);
        router.replace("/admin");
        return;
      }

      await adminLogin(email.trim(), password);
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-neutral-950 px-4 py-12 text-neutral-100 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border border-orange-500/40 bg-white p-1 shadow-sm">
            <img
              src="/images/logo.jpg"
              alt="Excellent Office Furniture Limited Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-white">
            員工管理後台 / Admin Portal
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Excellent Office Furniture Limited · 內部管理系統
          </p>
        </div>

        <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-6 shadow-xl sm:p-8">
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-lg border border-neutral-800 bg-neutral-950 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
                setInfo(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors ${
                mode === "login"
                  ? "bg-orange-500 text-neutral-950"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>員工登入 / Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("bootstrap");
                setError(null);
                setInfo(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors ${
                mode === "bootstrap"
                  ? "bg-orange-500 text-neutral-950"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>首次啟用 / First Admin</span>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-md border border-red-500/40 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="mb-4 flex items-start gap-2 rounded-md border border-orange-500/40 bg-orange-950/40 px-3.5 py-2.5 text-xs text-orange-200">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
              <span>{info}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "bootstrap" && (
              <div>
                <label htmlFor="name" className="block text-xs font-medium text-neutral-300">
                  管理員姓名 / Admin Name
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sam Yu"
                  className="mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-medium text-neutral-300">
                電郵地址 / Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@excellent.hk"
                className="mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium text-neutral-300">
                密碼 / Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={mode === "bootstrap" ? 8 : 1}
                autoComplete={mode === "bootstrap" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-orange-400 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>處理中 / Processing...</span>
                </>
              ) : mode === "bootstrap" ? (
                <span>建立首個管理員並登入 / Bootstrap &amp; Sign In</span>
              ) : (
                <span>登入後台 / Sign In</span>
              )}
            </button>
          </form>

          {mode === "bootstrap" && (
            <p className="mt-4 text-[11px] leading-relaxed text-neutral-400">
              此功能只適用於系統資料庫尚未有任何帳號時（建立首個 ADMIN 帳號）。若已匯入 Demo 資料，請直接切回「員工登入」。
            </p>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 transition-colors hover:text-orange-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>返回公開網站 / Back to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
