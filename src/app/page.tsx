import Link from "next/link";
import { ArrowRight, ArrowUpRight, Disc3, Flame } from "lucide-react";
import {
  getAllGenresWithCounts,
  getCatalogStats,
  queryPublishedArtists,
  queryPublishedReleases,
} from "@/lib/queries";
import { ArtistCatalogClient } from "@/components/artists/ArtistCatalogClient";
import { RELEASE_TYPE_LABELS } from "@/lib/constants";
import { formatDateRu, formatYear } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [catalog, genres, stats, chartReleases] = await Promise.all([
    queryPublishedArtists({ page: 1, pageSize: 9, sort: "order" }),
    getAllGenresWithCounts(),
    getCatalogStats(),
    queryPublishedReleases({ page: 1, pageSize: 6, sort: "date_desc" }),
  ]);

  const leadRelease = stats.featuredReleases[0] || chartReleases.items[0];
  const sideReleases = (
    stats.featuredReleases.length > 1
      ? stats.featuredReleases.slice(1, 4)
      : chartReleases.items.slice(1, 4)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8 space-y-14">
      {/* 1. ЖУРНАЛЬНЫЙ ПЕРВЫЙ ЭКРАН (Асимметричная сетка в духе музыкальных медиа) */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Главный редакционный материал (7 колонок) */}
        {leadRelease ? (
          <div className="group relative flex min-h-[360px] flex-col justify-between overflow-hidden rounded-xl border border-white/12 bg-[#111114] lg:col-span-7">
            {leadRelease.coverUrl ? (
              <>
                <img
                  src={leadRelease.coverUrl}
                  alt={leadRelease.title}
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-55 transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/75 to-black/35" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#090909]/92 via-[#090909]/55 to-transparent" />
              </>
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_90%_10%,rgba(181,42,58,0.32),transparent_60%)]" />
            )}

            <div className="relative z-10 flex items-center justify-between gap-2 p-6 sm:p-8 pb-0">
              <span className="inline-flex items-center gap-2 bg-[#B52A3A] px-3 py-1 font-mono text-[10px] font-black uppercase tracking-[0.22em] text-white">
                <Flame className="h-3.5 w-3.5" />
                В ФОКУСЕ РЕДАКЦИИ
              </span>
              <span className="rounded border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#E4E4E7] backdrop-blur-sm">
                {RELEASE_TYPE_LABELS[leadRelease.type] || leadRelease.type} •{" "}
                {formatYear(leadRelease.releaseDate)}
              </span>
            </div>

            <div className="relative z-10 p-6 sm:p-8 space-y-4">
              <div className="space-y-2">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#E87A88]">
                  {leadRelease.artists.map((a) => a.artist.name).join(" × ")}
                </p>
                <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl leading-[1.05]">
                  {leadRelease.title}
                </h1>
                <p className="max-w-xl text-sm leading-relaxed text-[#D4D4DC] line-clamp-2">
                  Открывайте ключевые релизы и независимых русскоязычных
                  исполнителей в каталоге UNDERTRACKER: дискографии, треклисты,
                  кредиты и ссылки на площадки.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={`/releases/${leadRelease.slug}`}
                  className="inline-flex items-center gap-2 rounded bg-[#F2F2F2] px-5 py-2.5 text-xs font-black uppercase tracking-[0.14em] text-[#090909] transition-colors hover:bg-[#B52A3A] hover:text-white"
                >
                  <span>Открыть релиз</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 rounded border border-white/25 bg-black/55 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:border-[#B52A3A] hover:bg-[#8B1E2D]/40"
                >
                  <span>Каталог артистов ({stats.artistsCount})</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-white/12 bg-[#111114] p-8 lg:col-span-7">
            <h1 className="text-4xl font-black text-white">UNDERTRACKER</h1>
          </div>
        )}

        {/* Правая колонка: редакционные подборки (5 колонок, как новости/материалы справа на Genius) */}
        <div className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#111114] p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center justify-between border-b-2 border-[#B52A3A] pb-2.5">
              <h2 className="text-sm font-black uppercase tracking-[0.18em] text-[#F2F2F2]">
                Свежие материалы
              </h2>
              <Link
                href="/releases"
                className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#D96877] hover:text-white"
              >
                Все релизы →
              </Link>
            </div>

            <div className="divide-y divide-white/[0.08]">
              {sideReleases.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/releases/${rel.slug}`}
                  className="group flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#B52A3A]">
                      {RELEASE_TYPE_LABELS[rel.type] || rel.type}
                    </span>
                    <h3 className="truncate text-base font-extrabold text-[#F2F2F2] transition-colors group-hover:text-white group-hover:underline">
                      {rel.title}
                    </h3>
                    <p className="truncate text-xs text-[#A1A1A1]">
                      {rel.artists.map((a) => a.artist.name).join(", ")} •{" "}
                      {formatDateRu(rel.releaseDate)}
                    </p>
                  </div>

                  {rel.coverUrl ? (
                    <img
                      src={rel.coverUrl}
                      alt={rel.title}
                      className="h-20 w-20 shrink-0 rounded-lg object-cover border border-white/12 transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-[#1d1417] border border-white/10">
                      <Disc3 className="h-6 w-6 text-[#B52A3A]" />
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3.5 font-mono text-[11px] text-[#8E8E96]">
            <span>Артистов: {stats.artistsCount}</span>
            <span>Релизов: {stats.releasesCount}</span>
            <span>Жанров: {stats.genresCount}</span>
          </div>
        </div>
      </section>

      {/* 2. ПОЛНОШИРИННАЯ СЕКЦИЯ «ЧАРТЫ» В СТИЛЕ GENIUS */}
      {chartReleases.items.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/12 pb-3">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#B52A3A]">
                Актуальные релизы сцены
              </p>
              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-[#F2F2F2]">
                Чарты релизов
              </h2>
            </div>
            <Link
              href="/releases"
              className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-[#141417] px-3.5 py-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#F2F2F2] transition-colors hover:border-[#B52A3A] hover:bg-[#8B1E2D]/30"
            >
              <span>Весь каталог</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#B52A3A]" />
            </Link>
          </div>

          <div className="grid gap-x-8 divide-y divide-white/[0.08] md:grid-cols-2 md:divide-y-0">
            {chartReleases.items.map((rel, idx) => (
              <Link
                key={rel.id}
                href={`/releases/${rel.slug}`}
                className="group flex items-center justify-between gap-4 border-b border-white/[0.08] py-3.5 px-2 transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className="w-7 shrink-0 font-mono text-2xl font-black text-[#A1A1A1] transition-colors group-hover:text-[#B52A3A]">
                    {idx + 1}
                  </span>

                  {rel.coverUrl ? (
                    <img
                      src={rel.coverUrl}
                      alt={rel.title}
                      className="h-14 w-14 shrink-0 rounded object-cover border border-white/12"
                    />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded bg-[#1d1417] border border-white/10">
                      <Disc3 className="h-5 w-5 text-[#B52A3A]" />
                    </span>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm sm:text-base font-extrabold text-[#F2F2F2] group-hover:text-white">
                        {rel.title}
                      </p>
                      <span className="shrink-0 rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#D4D4D8]">
                        {RELEASE_TYPE_LABELS[rel.type] || rel.type}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[#A1A1A1]">
                      {rel.artists.map((a) => a.artist.name).join(", ")}
                    </p>
                  </div>
                </div>

                <div className="hidden sm:flex shrink-0 flex-col items-end font-mono text-[11px] text-[#8E8E96]">
                  <span>{formatDateRu(rel.releaseDate)}</span>
                  {rel._count.tracks > 0 && (
                    <span className="text-[#B52A3A]">
                      {rel._count.tracks} треков
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 3. КАТАЛОГ АРТИСТОВ С МУЛЬТИЖАНРОВЫМИ ФИЛЬТРАМИ */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/12 pb-3">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#B52A3A]">
              Исполнители и профили
            </p>
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-[#F2F2F2]">
              Каталог артистов
            </h2>
          </div>
          <Link
            href="/genres"
            className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#D96877] hover:text-white"
          >
            Смотреть все жанры →
          </Link>
        </div>

        <ArtistCatalogClient
          initialArtists={catalog.items}
          initialTotal={catalog.total}
          initialTotalPages={catalog.totalPages}
          genres={genres}
          pageSize={9}
        />
      </section>
    </div>
  );
}
