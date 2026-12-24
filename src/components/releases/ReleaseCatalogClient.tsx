"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Disc3,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import type { ReleaseWithCardData } from "@/lib/queries";
import { RELEASE_TYPES } from "@/lib/constants";
import { ReleaseCard } from "./ReleaseCard";
import { Button } from "@/components/ui/primitives";
import { cn, pluralizeRu } from "@/lib/utils";

interface GenreOption {
  id: string;
  name: string;
  slug: string;
}

export function ReleaseCatalogClient({
  initialReleases,
  initialTotal,
  initialTotalPages,
  genres,
  pageSize = 12,
}: {
  initialReleases: ReleaseWithCardData[];
  initialTotal: number;
  initialTotalPages: number;
  genres: GenreOption[];
  pageSize?: number;
}) {
  const [releases, setReleases] =
    useState<ReleaseWithCardData[]>(initialReleases);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [query, setQuery] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [type, setType] = useState<string>("ALL");
  const [sort, setSort] = useState<"date_desc" | "date_asc" | "title_asc">(
    "date_desc"
  );
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isFirstRender = useRef(true);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedGenres.length > 0 ||
    type !== "ALL" ||
    sort !== "date_desc";

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const sp = new URLSearchParams();
        if (query.trim()) sp.set("q", query.trim());
        if (selectedGenres.length > 0) sp.set("genres", selectedGenres.join(","));
        if (type !== "ALL") sp.set("type", type);
        sp.set("sort", sort);
        sp.set("page", String(page));
        sp.set("pageSize", String(pageSize));

        const res = await fetch(`/api/releases?${sp.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Ошибка загрузки релизов");
        const data = await res.json();
        setReleases(data.items || []);
        setTotal(data.total ?? 0);
        setTotalPages(data.totalPages ?? 1);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Не удалось загрузить релизы. Попробуйте обновить страницу.");
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedGenres, type, sort, page, pageSize]);

  const toggleGenre = (slug: string) => {
    setPage(1);
    setSelectedGenres((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const resetFilters = () => {
    setQuery("");
    setSelectedGenres([]);
    setType("ALL");
    setSort("date_desc");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/[0.08] bg-[#121214]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B52A3A]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setPage(1);
                setQuery(e.target.value);
              }}
              placeholder="Поиск по названию релиза, артисту или лейблу…"
              aria-label="Поиск релизов"
              className="w-full rounded-xl border border-white/10 bg-[#0b0b0d] py-2.5 pl-10 pr-10 text-sm text-[#F2F2F2] placeholder:text-[#707076] focus:border-[#B52A3A] focus:outline-none focus:ring-1 focus:ring-[#B52A3A]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  setQuery("");
                }}
                aria-label="Очистить поиск"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#A1A1A1] hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#A1A1A1]" />
              <select
                aria-label="Сортировка релизов"
                value={sort}
                onChange={(e) => {
                  setPage(1);
                  setSort(e.target.value as typeof sort);
                }}
                className="rounded-xl border border-white/10 bg-[#0b0b0d] py-2.5 pl-9 pr-8 text-xs sm:text-sm text-[#F2F2F2] focus:border-[#B52A3A] focus:outline-none cursor-pointer"
              >
                <option value="date_desc">Сначала свежие</option>
                <option value="date_asc">Сначала ранние</option>
                <option value="title_asc">По названию (А–Я)</option>
              </select>
            </div>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="h-10 rounded-xl px-3.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Сбросить
              </Button>
            )}
          </div>
        </div>

        {/* Категории / типы релизов */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setType("ALL");
              }}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                type === "ALL"
                  ? "bg-[#F2F2F2] text-[#090909]"
                  : "bg-[#18181b] text-[#A1A1A1] hover:text-white"
              )}
            >
              Все форматы
            </button>
            {RELEASE_TYPES.map((rt) => (
              <button
                key={rt.value}
                type="button"
                onClick={() => {
                  setPage(1);
                  setType(rt.value);
                }}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  type === rt.value
                    ? "bg-[#F2F2F2] text-[#090909]"
                    : "bg-[#18181b] text-[#A1A1A1] hover:text-white"
                )}
              >
                {rt.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-xs text-[#A1A1A1]">
            Найдено:{" "}
            <strong className="text-[#F2F2F2]">
              {pluralizeRu(total, "релиз", "релиза", "релизов")}
            </strong>
          </span>
        </div>

        {/* Фильтр по жанрам */}
        {genres.length > 0 && (
          <div className="flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-3">
            {genres.map((genre) => {
              const active = selectedGenres.includes(genre.slug);
              return (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => toggleGenre(genre.slug)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer",
                    active
                      ? "border-[#B52A3A] bg-[#8B1E2D] text-white"
                      : "border-white/10 bg-[#18181b] text-[#C4C4CA] hover:border-white/25 hover:text-white"
                  )}
                >
                  {genre.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-2xl border border-red-900/40 bg-red-950/30 p-5 text-center text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[3/4] animate-pulse rounded-2xl border border-white/[0.06] bg-[#141416]"
            />
          ))}
        </div>
      ) : releases.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#121214] px-6 py-16 text-center">
          <Disc3 className="mb-3 h-10 w-10 text-[#8B1E2D]" />
          <h3 className="text-lg font-bold text-[#F2F2F2]">
            Релизы по заданным условиям не найдены
          </h3>
          <p className="mt-1 text-sm text-[#A1A1A1]">
            Сбросьте фильтры или выберите другой формат и жанр.
          </p>
          {hasActiveFilters && (
            <Button onClick={resetFilters} className="mt-5" size="sm">
              <RotateCcw className="h-3.5 w-3.5" />
              Сбросить фильтры
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {releases.map((release) => (
            <ReleaseCard key={release.id} release={release} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-white/[0.08] pt-6">
          <p className="font-mono text-xs text-[#A1A1A1]">
            Страница {page} из {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Назад
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Вперёд
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
