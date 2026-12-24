"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Disc3,
  Loader2,
  Menu,
  Search,
  Shield,
  Sparkles,
  Tag,
  User2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { RELEASE_TYPE_LABELS } from "@/lib/constants";

interface SearchArtist {
  id: string;
  name: string;
  slug: string;
  avatarUrl: string | null;
  city: string | null;
  genres: { genre: { name: string; slug: string } }[];
}

interface SearchRelease {
  id: string;
  title: string;
  slug: string;
  type: string;
  coverUrl: string | null;
  artists: { artist: { name: string; slug: string } }[];
}

interface SearchGenre {
  id: string;
  name: string;
  slug: string;
}

const SUBNAV_ITEMS = [
  { href: "/", label: "ГЛАВНАЯ", match: (p: string) => p === "/" },
  {
    href: "/#catalog",
    label: "АРТИСТЫ",
    match: (p: string) => p.startsWith("/artists"),
  },
  {
    href: "/releases",
    label: "РЕЛИЗЫ",
    match: (p: string) => p.startsWith("/releases"),
  },
  {
    href: "/genres",
    label: "ЖАНРЫ",
    match: (p: string) => p.startsWith("/genres"),
  },
  {
    href: "/search",
    label: "ПОИСК",
    match: (p: string) => p.startsWith("/search"),
  },
];

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{
    artists: SearchArtist[];
    releases: SearchRelease[];
    genres: SearchGenre[];
  }>({ artists: [], releases: [], genres: [] });

  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (window.innerWidth >= 768) {
          setSearchFocused(true);
          desktopInputRef.current?.focus();
        } else {
          setMobileSearchOpen(true);
          setTimeout(() => mobileInputRef.current?.focus(), 40);
        }
      } else if (e.key === "Escape") {
        setSearchFocused(false);
        setMobileSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        desktopSearchRef.current &&
        !desktopSearchRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Ошибка поиска");
        const data = await res.json();
        setResults({
          artists: data.artists || [],
          releases: data.releases || [],
          genres: data.genres || [],
        });
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Не удалось выполнить поиск.");
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const clearSearch = () => {
    setQuery("");
    setResults({ artists: [], releases: [], genres: [] });
    setError(null);
    setLoading(false);
  };

  const handleQueryChange = (next: string) => {
    setQuery(next);
    if (!next.trim()) {
      setResults({ artists: [], releases: [], genres: [] });
      setError(null);
      setLoading(false);
    }
  };

  const handleSubmitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchFocused(false);
    setMobileSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const hasAnyResults =
    results.artists.length > 0 ||
    results.releases.length > 0 ||
    results.genres.length > 0;

  const renderSearchResults = (onSelect: () => void) => (
    <div className="max-h-[60vh] overflow-y-auto p-3">
      {!query.trim() ? (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <Sparkles className="mb-1.5 h-5 w-5 text-[#B52A3A]" />
          <p className="text-xs font-medium text-[#E4E4E7]">
            Ищите артистов, релизы, лейблы и жанры
          </p>
          <p className="mt-1 text-[11px] text-[#8E8E96]">
            Например: «Северный шум», «Невский» или «Пост-панк»
          </p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#A1A1A1]">
          <Loader2 className="h-4 w-4 animate-spin text-[#B52A3A]" />
          <span>Ищем в каталоге…</span>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-900/40 bg-red-950/30 p-3 text-center text-xs text-red-200">
          {error}
        </div>
      ) : !hasAnyResults ? (
        <div className="py-8 text-center">
          <p className="text-xs font-medium text-[#F2F2F2]">
            По запросу «{query}» ничего не найдено
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {results.artists.length > 0 && (
            <div>
              <p className="mb-1.5 px-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#8E8E96]">
                Артисты
              </p>
              <div className="space-y-0.5">
                {results.artists.map((artist) => (
                  <Link
                    key={artist.id}
                    href={`/artists/${artist.slug}`}
                    onClick={onSelect}
                    className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-white/[0.06]"
                  >
                    {artist.avatarUrl ? (
                      <img
                        src={artist.avatarUrl}
                        alt={artist.name}
                        className="h-9 w-9 rounded-full object-cover border border-white/15"
                      />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#222226] text-[#A1A1A1]">
                        <User2 className="h-4 w-4" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#F2F2F2]">
                        {artist.name}
                      </p>
                      <p className="truncate text-[11px] text-[#A1A1A1]">
                        {[
                          artist.city,
                          ...artist.genres.map((g) => g.genre.name),
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[#7E7E86]" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.releases.length > 0 && (
            <div>
              <p className="mb-1.5 px-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#8E8E96]">
                Релизы
              </p>
              <div className="space-y-0.5">
                {results.releases.map((release) => (
                  <Link
                    key={release.id}
                    href={`/releases/${release.slug}`}
                    onClick={onSelect}
                    className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-white/[0.06]"
                  >
                    {release.coverUrl ? (
                      <img
                        src={release.coverUrl}
                        alt={release.title}
                        className="h-9 w-9 rounded-lg object-cover border border-white/15"
                      />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#222226] text-[#A1A1A1]">
                        <Disc3 className="h-4 w-4" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#F2F2F2]">
                        {release.title}
                      </p>
                      <p className="truncate text-[11px] text-[#A1A1A1]">
                        {RELEASE_TYPE_LABELS[release.type] || release.type} •{" "}
                        {release.artists.map((a) => a.artist.name).join(", ")}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[#7E7E86]" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.genres.length > 0 && (
            <div>
              <p className="mb-1.5 px-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#8E8E96]">
                Жанры
              </p>
              <div className="flex flex-wrap gap-1.5 px-2">
                {results.genres.map((genre) => (
                  <Link
                    key={genre.id}
                    href={`/genres/${genre.slug}`}
                    onClick={onSelect}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#19191c] px-2.5 py-1 text-[11px] font-medium text-[#F2F2F2] hover:border-[#B52A3A]"
                  >
                    <Tag className="h-3 w-3 text-[#B52A3A]" />
                    {genre.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-white/10 pt-2">
            <button
              type="button"
              onClick={() => {
                onSelect();
                router.push(`/search?q=${encodeURIComponent(query.trim())}`);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B1E2D]/30 py-2 text-xs font-semibold text-[#F2F2F2] hover:bg-[#8B1E2D]/50 cursor-pointer"
            >
              <span>Все результаты для «{query.trim()}»</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-300",
          scrolled
            ? "glass-surface shadow-[0_12px_36px_rgba(0,0,0,0.6)]"
            : "bg-[#090909]/95 backdrop-blur-md"
        )}
      >
        {/* Верхняя полоса в стиле Genius: Поиск слева | Крупный мастхед по центру | Редакция справа */}
        <div className="border-b border-white/[0.08]">
          <div className="mx-auto grid min-h-[84px] max-w-7xl grid-cols-[auto_1fr] items-center gap-3 px-4 py-1.5 sm:px-6 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-6 lg:px-8">
            {/* Слева: логотип на чёрном фоне шапки */}
            <div className="flex items-center">
              <Link
                href="/"
                aria-label="UNDERTRACKER — на главную"
                className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B52A3A]"
              >
                <img
                  src="/brand/undertracker-logo.png"
                  alt="UNDERTRACKER"
                  className="h-[84px] w-[84px] object-contain md:h-[132px] md:w-[132px]"
                />
              </Link>
            </div>

            {/* Поиск */}
            <div className="hidden items-center md:flex">
              <div ref={desktopSearchRef} className="relative w-full max-w-[320px]">
                <form onSubmit={handleSubmitSearch} className="relative">
                  <input
                    ref={desktopInputRef}
                    type="search"
                    value={query}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setSearchFocused(true);
                      handleQueryChange(e.target.value);
                    }}
                    placeholder="Поиск артистов и релизов…"
                    aria-label="Поиск по сайту"
                    className="h-8 w-full rounded bg-[#F2F2F2] pl-3 pr-9 text-xs font-medium text-[#090909] placeholder:text-[#55555C] transition-shadow focus:outline-none focus:ring-2 focus:ring-[#B52A3A]"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={clearSearch}
                      aria-label="Очистить поиск"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#333] hover:text-black cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#090909]" />
                  )}
                </form>

                {searchFocused && (
                  <div className="absolute left-0 top-10 w-[400px] overflow-hidden rounded-xl border border-white/15 bg-[#121215]/98 shadow-2xl backdrop-blur-xl">
                    {renderSearchResults(() => setSearchFocused(false))}
                  </div>
                )}
              </div>
            </div>

            {/* Правая колонка */}
            <div className="flex items-center justify-end gap-2">
              <Link
                href="/admin"
                className="hidden md:inline-flex items-center gap-1.5 rounded border border-white/15 bg-[#141418] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E4E4E7] transition-colors hover:border-[#B52A3A] hover:bg-[#8B1E2D]/30 hover:text-white"
              >
                <Shield className="h-3.5 w-3.5 text-[#B52A3A]" />
                <span>Редакция</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen(true);
                  setTimeout(() => mobileInputRef.current?.focus(), 40);
                }}
                aria-label="Поиск"
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-white/12 bg-[#141416] text-[#F2F2F2] md:hidden cursor-pointer"
              >
                <Search className="h-4 w-4 text-[#B52A3A]" />
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
                aria-expanded={mobileOpen}
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-white/12 bg-[#141416] text-[#F2F2F2] md:hidden cursor-pointer"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Нижняя редакционная навигационная лента (в стиле подменю Genius) */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:block border-b border-white/[0.08] bg-[#0e0e11]/95"
        >
          <div className="mx-auto flex h-10 max-w-7xl items-center justify-center gap-1 px-4">
            {SUBNAV_ITEMS.map((item, idx) => {
              const active = item.match(pathname);
              return (
                <React.Fragment key={item.href}>
                  {idx > 0 && (
                    <span className="px-2 text-xs text-white/15 select-none">
                      |
                    </span>
                  )}
                  <Link
                    href={item.href}
                    className={cn(
                      "relative px-3 py-2 text-[11px] font-black tracking-[0.2em] transition-colors",
                      active
                        ? "text-white"
                        : "text-[#A1A1A1] hover:text-white"
                    )}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute inset-x-3 bottom-0 h-[2px] bg-[#B52A3A]" />
                    )}
                  </Link>
                </React.Fragment>
              );
            })}
          </div>
        </nav>

        {/* Мобильное меню */}
        {mobileOpen && (
          <div className="border-b border-white/10 bg-[#0d0d0f]/98 backdrop-blur-xl md:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
              {SUBNAV_ITEMS.map((item) => {
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-4 py-3 text-xs font-extrabold tracking-[0.18em] transition-colors",
                      active
                        ? "bg-[#8B1E2D]/35 text-[#F2F2F2] border border-[#B52A3A]/50"
                        : "text-[#A1A1A1] hover:bg-white/[0.04] hover:text-[#F2F2F2]"
                    )}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 opacity-50" />
                  </Link>
                );
              })}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-between rounded-lg border border-white/10 bg-[#161619] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#F2F2F2]"
              >
                <span className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[#B52A3A]" />
                  Админ-панель
                </span>
                <ArrowRight className="h-4 w-4 opacity-60" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Мобильное модальное окно поиска */}
      {mobileSearchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Поиск по UNDERTRACKER"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 p-4 pt-16 backdrop-blur-sm md:hidden"
          onClick={() => setMobileSearchOpen(false)}
        >
          <div
            className="w-full overflow-hidden rounded-xl border border-white/15 bg-[#121214] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={handleSubmitSearch}
              className="flex items-center gap-3 border-b border-white/10 px-4 py-3"
            >
              <Search className="h-4 w-4 shrink-0 text-[#B52A3A]" />
              <input
                ref={mobileInputRef}
                type="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Поиск артиста или релиза…"
                className="w-full bg-transparent text-sm text-[#F2F2F2] placeholder:text-[#707076] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Очистить"
                  className="p-1 text-[#A1A1A1] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                className="rounded border border-white/10 px-2 py-1 text-xs text-[#A1A1A1]"
              >
                Закрыть
              </button>
            </form>
            {renderSearchResults(() => setMobileSearchOpen(false))}
          </div>
        </div>
      )}
    </>
  );
}
