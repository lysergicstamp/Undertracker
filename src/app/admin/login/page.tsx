"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button, Input } from "@/components/ui/primitives";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка авторизации.");
        return;
      }
      router.push(nextPath.startsWith("/admin") ? nextPath : "/admin");
      router.refresh();
    } catch {
      setError("Сетевая ошибка при входе. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6 rounded-3xl border border-white/10 bg-[#121215]/95 p-7 sm:p-9 shadow-2xl">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B52A3A]/50 bg-[#8B1E2D]/25 crimson-glow">
          <ShieldCheck className="h-6 w-6 text-[#B52A3A]" />
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B52A3A]">
          UNDERTRACKER ADMIN
        </p>
        <h1 className="text-2xl font-extrabold text-[#F2F2F2]">
          Вход в панель управления
        </h1>
        <p className="text-xs text-[#A1A1A1]">
          Доступ разрешён только авторизованным редакторам платформы
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-800/50 bg-red-950/40 px-4 py-3 text-xs text-red-200"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="admin-email"
            className="block text-xs font-medium text-[#D4D4D8]"
          >
            Email администратора
          </label>
          <Input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@undertracker.ru"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="admin-password"
            className="block text-xs font-medium text-[#D4D4D8]"
          >
            Пароль
          </label>
          <Input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-11 text-sm font-semibold"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Проверка…
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              Войти в редакцию
            </>
          )}
        </Button>
      </form>

      <div className="border-t border-white/[0.08] pt-4 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[#A1A1A1] hover:text-[#F2F2F2]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Вернуться на публичный сайт
        </Link>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090909] px-4 py-12 editorial-backdrop">
      <Suspense fallback={<div className="text-sm text-[#A1A1A1]">Загрузка…</div>}>
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
