import type { Metadata } from "next";
import Link from "next/link";
import { Search, Tag, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { artistCardInclude, releaseCardInclude } from "@/lib/queries";
import { ArtistCard } from "@/components/artists/ArtistCard";
import { ReleaseCard } from "@/components/releases/ReleaseCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Поиск",
  description:
    "Поиск русскоязычных артистов, релизов и музыкальных жанров в каталоге UNDERTRACKER.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q: rawQ } = await searchParams;
  const query = rawQ?.trim() || "";

  const qLower = query.toLocaleLowerCase("ru-RU");

  const [allArtists, allReleases, allGenres] = query
    ? await Promise.all([
        prisma.artist.findMany({
          where: { isPublished: true },
          include: artistCardInclude,
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        }),
        prisma.release.findMany({
          where: { isPublished: true },
          include: releaseCardInclude,
          orderBy: [{ releaseDate: "desc" }],
        }),
        prisma.genre.findMany({
          orderBy: { sortOrder: "asc" },
        }),
      ])
    : [[], [], []];

  const artists = allArtists
    .filter((a) =>
      [
        a.name,
        a.shortDescription,
        a.city,
        ...a.genres.map((g) => g.genre.name),
      ]
        .filter(Boolean)
        .some((f) => f!.toLocaleLowerCase("ru-RU").includes(qLower))
    )
    .slice(0, 24);

  const releases = allReleases
    .filter((r) =>
      [r.title, r.labelName, ...r.artists.map((a) => a.artist.name)]
        .filter(Boolean)
        .some((f) => f!.toLocaleLowerCase("ru-RU").includes(qLower))
    )
    .slice(0, 24);

  const genres = allGenres.filter((g) =>
    g.name.toLocaleLowerCase("ru-RU").includes(qLower)
  );

  const hasResults =
    artists.length > 0 || releases.length > 0 || genres.length > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 space-y-8">
      <div className="rounded-3xl border border-white/[0.08] bg-[#121215] p-6 sm:p-8 space-y-5">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#B52A3A]">
            Глобальный поиск
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#F2F2F2] sm:text-3xl">
            Поиск по UNDERTRACKER
          </h1>
        </div>

        <form action="/search" method="GET" className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B52A3A]" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Имя артиста, название альбома, трека или жанра…"
              className="w-full rounded-xl border border-white/12 bg-[#0a0a0c] py-3 pl-11 pr-10 text-sm text-[#F2F2F2] placeholder:text-[#707076] focus:border-[#B52A3A] focus:outline-none focus:ring-1 focus:ring-[#B52A3A]"
            />
            {query && (
              <Link
                href="/search"
                aria-label="Очистить запрос"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#A1A1A1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </Link>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-xl bg-[#8B1E2D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B52A3A] cursor-pointer"
          >
            Найти
          </button>
        </form>
      </div>

      {!query ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121214] p-12 text-center text-sm text-[#A1A1A1]">
          Введите запрос выше, чтобы найти артистов, релизы или музыкальные
          жанры.
        </div>
      ) : !hasResults ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121214] p-12 text-center space-y-2">
          <h2 className="text-lg font-bold text-[#F2F2F2]">
            По запросу «{query}» ничего не найдено
          </h2>
          <p className="text-sm text-[#A1A1A1]">
            Проверьте написание или перейдите в{" "}
            <Link href="/" className="text-[#D96877] hover:underline">
              каталог артистов
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {genres.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#F2F2F2]">
                Жанры ({genres.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                {genres.map((g) => (
                  <Link
                    key={g.id}
                    href={`/genres/${g.slug}`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#161619] px-4 py-2 text-sm font-medium text-[#F2F2F2] hover:border-[#B52A3A]"
                  >
                    <Tag className="h-3.5 w-3.5 text-[#B52A3A]" />
                    {g.name}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {artists.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-extrabold text-[#F2F2F2]">
                Артисты ({artists.length})
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {artists.map((artist) => (
                  <ArtistCard key={artist.id} artist={artist} />
                ))}
              </div>
            </section>
          )}

          {releases.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-extrabold text-[#F2F2F2]">
                Релизы ({releases.length})
              </h2>
              <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {releases.map((release) => (
                  <ReleaseCard key={release.id} release={release} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
