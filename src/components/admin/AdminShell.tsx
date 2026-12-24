"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Disc3,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Tag,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Обзор", icon: LayoutDashboard, exact: true },
  { href: "/admin/artists", label: "Артисты", icon: Users, exact: false },
  { href: "/admin/releases", label: "Релизы", icon: Disc3, exact: false },
  { href: "/admin/genres", label: "Жанры", icon: Tag, exact: false },
];

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#090909] text-[#F2F2F2] flex flex-col lg:flex-row">
      {/* Мобильная шапка админки */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-[#101012]/95 px-4 backdrop-blur-md lg:hidden">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B52A3A]" />
          <span className="text-xs font-extrabold tracking-[0.18em]">
            UNDERTRACKER ADMIN
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen((p) => !p)}
          aria-label="Меню админ-панели"
          className="rounded-lg border border-white/10 bg-[#18181b] p-2 text-[#F2F2F2]"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {/* Сайдбар */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-white/10 bg-[#0e0e11] p-5 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="space-y-6">
          <Link href="/admin" className="flex items-center gap-3 px-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B1E2D]/35 border border-[#B52A3A]/50">
              <Disc3 className="h-4 w-4 text-[#F2F2F2]" />
            </span>
            <div>
              <p className="text-sm font-extrabold tracking-[0.15em] text-[#F2F2F2]">
                UNDERTRACKER
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B52A3A]">
                CMS / РЕДАКЦИЯ
              </p>
            </div>
          </Link>

          <nav className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#8B1E2D] text-white shadow-[0_0_20px_-6px_rgba(181,42,58,0.7)]"
                      : "text-[#A1A1A1] hover:bg-white/[0.05] hover:text-[#F2F2F2]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/[0.08] pt-4">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#151518] px-3.5 py-2.5 text-xs font-medium text-[#D4D4D8] hover:border-[#B52A3A]/60 hover:text-white"
            >
              <span>Открыть сайт</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#B52A3A]" />
            </Link>
          </div>
        </div>

        <div className="space-y-3 border-t border-white/[0.08] pt-4">
          <div className="px-1">
            <p className="truncate text-xs font-semibold text-[#F2F2F2]">
              {adminName}
            </p>
            <p className="truncate font-mono text-[11px] text-[#7E7E86]">
              {adminEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-[#161619] px-3.5 py-2 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-red-700/50 hover:bg-red-950/40 hover:text-red-200 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Выйти из аккаунта</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </div>
    </div>
  );
}
