import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Disc3,
  MapPin,
  Sparkles,
  User2,
} from "lucide-react";
import { getPublishedArtistBySlug } from "@/lib/queries";
import { RELEASE_TYPE_LABELS, SITE_NAME } from "@/lib/constants";
import { formatYear } from "@/lib/utils";
import { PlatformPills } from "@/components/ui/PlatformLinks";
import { ReleaseCard } from "@/components/releases/ReleaseCard";
import { Badge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const artist = await getPublishedArtistBySlug(slug);
  if (!artist) {
    return { title: "Артист не найден" };
  }

  const genreNames = artist.genres.map((g) => g.genre.name).join(", ");
  const description =
    artist.shortDescription ||
    `${artist.name}${genreNames ? ` (${genreNames})` : ""} — профиль артиста, дискография и ссылки на площадки в каталоге ${SITE_NAME}.`;
  const ogImage =
    artist.heroBackgroundUrl || artist.cardBackgroundUrl || artist.avatarUrl;

  return {
    title: artist.name,
    description,
    openGraph: {
      title: `${artist.name} — ${SITE_NAME}`,
      description,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

export default async function ArtistDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await getPublishedArtistBySlug(slug);
  if (!artist) {
    notFound();
  }

  const heroImage = artist.heroBackgroundUrl || artist.cardBackgroundUrl;
  const featuredReleases = artist.releases.filter((r) => r.isFeaturedOnCard);
  const allReleases = artist.releases;
  const biographyParagraphs = artist.biography
    ? artist.biography
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const hasSidebar =
    Boolean(artist.shortDescription) ||
    biographyParagraphs.length > 0 ||
    artist.platformLinks.length > 0 ||
    artist.socialLinks.length > 0;

  return (
    <div className="pb-16">
      {/* Атмосферный верхний баннер артиста в духе Genius */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#0d0d10]">
        {heroImage ? (
          <>
            <img
              src={heroImage}
              alt=""
              className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/70 to-black/40" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#090909]/92 via-[#090909]/50 to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_75%_at_75%_20%,rgba(139,30,45,0.3),transparent_65%),linear-gradient(180deg,#151518_0%,#090909_100%)]" />
        )}

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pb-12">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-[#D4D4D8] backdrop-blur-md transition-colors hover:border-[#B52A3A] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Каталог артистов</span>
          </Link>

          <div className="flex flex-col gap-6 md:flex-row md:items-end md:gap-8">
            {/* Круглый аватар с контрастным обрамлением */}
            <div className="shrink-0">
              <div className="inline-flex rounded-full p-[3px] bg-gradient-to-br from-[#B52A3A] via-white/35 to-white/5 shadow-[0_0_46px_-6px_rgba(181,42,58,0.8)]">
                {artist.avatarUrl ? (
                  <img
                    src={artist.avatarUrl}
                    alt={artist.name}
                    className="h-32 w-32 rounded-full object-cover bg-[#121214] sm:h-40 sm:w-40"
                  />
                ) : (
                  <span className="flex h-32 w-32 items-center justify-center rounded-full bg-[#1a1a1f] sm:h-40 sm:w-40">
                    <User2 className="h-14 w-14 text-[#A1A1A1]" />
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#8B1E2D] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                  Артист
                </span>
                {artist.city && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-3 py-0.5 text-xs text-[#E4E4E7] backdrop-blur-sm">
                    <MapPin className="h-3 w-3 text-[#B52A3A]" />
                    {artist.city}
                  </span>
                )}
                {artist.isDemo && (
                  <Badge variant="demo">Демонстрационный профиль</Badge>
                )}
              </div>

              <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                {artist.name}
              </h1>

              {artist.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {artist.genres.map(({ genre }) => (
                    <Link
                      key={genre.id}
                      href={`/genres/${genre.slug}`}
                      className="rounded-md border border-white/15 bg-black/50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F2F2F2] backdrop-blur-sm transition-colors hover:border-[#B52A3A] hover:bg-[#8B1E2D]/45"
                    >
                      {genre.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Двухколоночная editorial-сетка (как на Genius: слева релизы, справа об артисте и ссылки) */}
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Основная колонка: популярные релизы и дискография */}
          <div
            className={
              hasSidebar ? "lg:col-span-8 space-y-10" : "lg:col-span-12 space-y-10"
            }
          >
            {featuredReleases.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <h2 className="editorial-section-title text-lg font-black uppercase tracking-wide text-[#F2F2F2]">
                    Популярные релизы
                  </h2>
                  <Sparkles className="h-4 w-4 text-[#B52A3A]" />
                </div>

                <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#121215]">
                  {featuredReleases.map(({ release }, idx) => (
                    <Link
                      key={release.id}
                      href={`/releases/${release.slug}`}
                      className="group flex items-center justify-between gap-4 p-4 transition-colors hover:bg-white/[0.03]"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="w-6 shrink-0 font-mono text-base font-black text-[#8B1E2D] group-hover:text-[#B52A3A]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        {release.coverUrl ? (
                          <img
                            src={release.coverUrl}
                            alt={release.title}
                            className="h-14 w-14 shrink-0 rounded-xl object-cover border border-white/10"
                          />
                        ) : (
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#1d1417]">
                            <Disc3 className="h-6 w-6 text-[#B52A3A]" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-base font-extrabold text-[#F2F2F2] group-hover:text-white">
                            {release.title}
                          </p>
                          <p className="mt-0.5 font-mono text-xs text-[#A1A1A1]">
                            {RELEASE_TYPE_LABELS[release.type] || release.type} •{" "}
                            {formatYear(release.releaseDate)}
                            {release._count.tracks > 0
                              ? ` • ${release._count.tracks} тр.`
                              : ""}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#7E7E86] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B52A3A]" />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {allReleases.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <h2 className="editorial-section-title text-lg font-black uppercase tracking-wide text-[#F2F2F2]">
                    Дискография ({allReleases.length})
                  </h2>
                  <Link
                    href="/releases"
                    className="text-xs font-semibold uppercase tracking-wider text-[#D96877] hover:text-white"
                  >
                    Все релизы →
                  </Link>
                </div>

                <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
                  {allReleases.map(({ release }) => (
                    <ReleaseCard key={release.id} release={release} />
                  ))}
                </div>
              </section>
            )}

            {allReleases.length === 0 && featuredReleases.length === 0 && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-8 text-center text-sm text-[#A1A1A1]">
                Релизы этого артиста пока не добавлены в каталог.
              </div>
            )}
          </div>

          {/* Правая editorial-колонка: биография, площадки и соцсети */}
          {hasSidebar && (
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
              {(artist.shortDescription || biographyParagraphs.length > 0) && (
                <section className="rounded-2xl border border-white/[0.09] bg-[#121215] p-5 sm:p-6 space-y-4">
                  <h2 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#B52A3A]">
                    Об артисте «{artist.name}»
                  </h2>

                  {artist.shortDescription && (
                    <p className="text-sm font-medium leading-relaxed text-[#E4E4E7]">
                      {artist.shortDescription}
                    </p>
                  )}

                  {biographyParagraphs.length > 0 && (
                    <div className="space-y-3 border-t border-white/[0.07] pt-3.5 text-sm leading-relaxed text-[#B8B8C2]">
                      {biographyParagraphs.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {artist.platformLinks.length > 0 && (
                <section className="rounded-2xl border border-white/[0.09] bg-[#121215] p-5 sm:p-6">
                  <h2 className="mb-3.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#A1A1A1]">
                    Слушать на площадках
                  </h2>
                  <PlatformPills links={artist.platformLinks} kind="music" />
                </section>
              )}

              {artist.socialLinks.length > 0 && (
                <section className="rounded-2xl border border-white/[0.09] bg-[#121215] p-5 sm:p-6">
                  <h2 className="mb-3.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#A1A1A1]">
                    Социальные сети
                  </h2>
                  <PlatformPills links={artist.socialLinks} kind="social" />
                </section>
              )}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
