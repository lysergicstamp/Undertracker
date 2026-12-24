"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { ArtistWithCardData } from "@/lib/queries";
import { ArtistCard } from "./ArtistCard";
import { Button } from "@/components/ui/primitives";
import { cn, pluralizeRu } from "@/lib/utils";

interface GenreOption {
  id: string;
  name: string;
  slug: string;
  _count?: { artists: number };
}

interface ArtistCatalogClientProps {
  initialArtists: ArtistWithCardData[];
  initialTotal: number;
  initialTotalPages: number;
  genres: GenreOption[];
  pageSize?: number;
}

export function ArtistCatalogClient({
  initialArtists,
  initialTotal,
  initialTotalPages,
  genres,
  pageSize = 9,
}: ArtistCatalogClientProps) {
  const [artists, setArtists] = useState<ArtistWithCardData[]>(initialArtists);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [query, setQuery] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [sort, setSort] = useState<"order" | "name_asc" | "name_desc" | "newest">(
    "order"
  );
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isFirstRender = useRef(true);

  const hasActiveFilters =
    query.trim().length > 0 || selectedGenres.length > 0 || sort !== "order";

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
        if (sort !== "order") sp.set("sort", sort);
        sp.set("page", String(page));
        sp.set("pageSize", String(pageSize));

        const res = await fetch(`/api/artists?${sp.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Не удалось загрузить каталог");
        const data = await res.json();
        setArtists(data.items || []);
        setTotal(data.total ?? 0);
        setTotalPages(data.totalPages ?? 1);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Произошла ошибка при фильтрации артистов. Попробуйте снова.");
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedGenres, sort, page, pageSize]);

  const toggleGenre = (slug: string) => {
    setPage(1);
    setSelectedGenres((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const resetFilters = () => {
    setQuery("");
    setSelectedGenres([]);
    setSort("order");
    setPage(1);
  };

  return (
    <section id="catalog" className="space-y-6">
      {/* Панель поиска, сортировки и счётчика */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121214]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Поиск по имени артиста */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B52A3A]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setPage(1);
                setQuery(e.target.value);
              }}
              placeholder="Поиск артиста по имени или городу…"
              aria-label="Поиск артиста по имени"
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
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#A1A1A1] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Сортировка */}
            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#A1A1A1]" />
              <select
                aria-label="Сортировка артистов"
                value={sort}
                onChange={(e) => {
                  setPage(1);
                  setSort(e.target.value as typeof sort);
                }}
                className="rounded-xl border border-white/10 bg-[#0b0b0d] py-2.5 pl-9 pr-8 text-xs sm:text-sm text-[#F2F2F2] focus:border-[#B52A3A] focus:outline-none cursor-pointer"
              >
                <option value="order">Выбор редакции</option>
                <option value="newest">Сначала новые</option>
                <option value="name_asc">По имени (А–Я)</option>
                <option value="name_desc">По имени (Я–А)</option>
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

        {/* Мульти-выбор динамических жанров */}
        <div className="space-y-2 border-t border-white/[0.06] pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[#A1A1A1]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#B52A3A]" />
              Жанры {selectedGenres.length > 0 ? `(выбрано ${selectedGenres.length})` : ""}
            </span>
            <span className="font-mono text-xs text-[#A1A1A1]">
              Найдено:{" "}
              <strong className="text-[#F2F2F2]">
                {pluralizeRu(total, "артист", "артиста", "артистов")}
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {genres.map((genre) => {
              const active = selectedGenres.includes(genre.slug);
              return (
                <button
                  key={genre.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleGenre(genre.slug)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                    active
                      ? "border-[#B52A3A] bg-[#8B1E2D] text-white shadow-[0_0_18px_-4px_rgba(181,42,58,0.65)]"
                      : "border-white/10 bg-[#18181b] text-[#C4C4CA] hover:border-white/25 hover:text-white"
                  )}
                >
                  <span>{genre.name}</span>
                  {typeof genre._count?.artists === "number" && (
                    <span
                      className={cn(
                        "font-mono text-[10px]",
                        active ? "text-white/80" : "text-[#7A7A82]"
                      )}
                    >
                      {genre._count.artists}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Состояние ошибки */}
      {error && (
        <div className="rounded-2xl border border-red-900/40 bg-red-950/30 p-5 text-center text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Сетка артистов */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse overflow-hidden rounded-2xl border border-white/[0.06] bg-[#141416]"
            >
              <div className="h-[158px] bg-white/[0.04]" />
              <div className="flex items-end gap-3 px-5">
                <div className="-mt-8 h-[84px] w-[84px] rounded-full bg-white/[0.06] ring-4 ring-[#141416]" />
                <div className="mb-2 h-4 w-2/5 rounded bg-white/[0.08]" />
              </div>
              <div className="mt-4 space-y-2 px-5">
                <div className="h-3 w-full rounded bg-white/[0.05]" />
                <div className="h-3 w-4/5 rounded bg-white/[0.05]" />
              </div>
            </div>
          ))}
        </div>
      ) : artists.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#121214] px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-[#19191d]">
            <Loader2 className="h-5 w-5 text-[#B52A3A]" />
          </div>
          <h3 className="text-lg font-bold text-[#F2F2F2]">
            Артисты по заданным параметрам не найдены
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-[#A1A1A1]">
            Попробуйте убрать один из выбранных жанров или изменить поисковый
            запрос.
          </p>
          {hasActiveFilters && (
            <Button onClick={resetFilters} className="mt-5" size="sm">
              <RotateCcw className="h-3.5 w-3.5" />
              Сбросить все фильтры
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {artists.map((artist) => (
            <ArtistCard key={artist.id} artist={artist} />
          ))}
        </div>
      )}

      {/* Пагинация */}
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
    </section>
  );
}
