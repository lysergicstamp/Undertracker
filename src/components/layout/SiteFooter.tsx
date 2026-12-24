"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Disc3, Shield } from "lucide-react";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="mt-20 border-t border-white/[0.08] bg-[#0b0b0c]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B1E2D]/30 border border-[#B52A3A]/50">
                <Disc3 className="h-4 w-4 text-[#F2F2F2]" />
              </span>
              <span className="text-sm font-extrabold tracking-[0.18em] text-[#F2F2F2]">
                UNDERTRACKER
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A1A1A1]">
              Независимый каталог и редакционный портал русскоязычной
              музыкальной сцены. Профили исполнителей, дискографии, кредиты
              релизов и прямые ссылки на стриминговые площадки.
            </p>
            <p className="mt-4 font-mono text-xs text-[#6E6E75]">
              undertracker.ru • Dark Modern Music Editorial
            </p>
          </div>

          <div>
            <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-[#F2F2F2]">
              Навигация
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A1A1A1]">
              <li>
                <Link href="/" className="hover:text-[#F2F2F2] transition-colors">
                  Каталог артистов
                </Link>
              </li>
              <li>
                <Link
                  href="/releases"
                  className="hover:text-[#F2F2F2] transition-colors"
                >
                  Все релизы
                </Link>
              </li>
              <li>
                <Link
                  href="/genres"
                  className="hover:text-[#F2F2F2] transition-colors"
                >
                  Музыкальные жанры
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="hover:text-[#F2F2F2] transition-colors"
                >
                  Поиск по базе
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-[#F2F2F2]">
              Редакция
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A1A1A1]">
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 hover:text-[#F2F2F2] transition-colors"
                >
                  <Shield className="h-3.5 w-3.5 text-[#B52A3A]" />
                  Административная панель
                </Link>
              </li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-[#707076]">
              Профили с пометкой «Демо» созданы для демонстрации структуры
              каталога и легко редактируются в админ-панели.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-[#6E6E75] sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} UNDERTRACKER. Все права защищены.</span>
          <span>Сделано для русскоязычной музыкальной сцены</span>
        </div>
      </div>
    </footer>
  );
}
