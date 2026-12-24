import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Disc3,
  ExternalLink,
  ListMusic,
  Users,
} from "lucide-react";
import { getPublishedReleaseBySlug } from "@/lib/queries";
import {
  CREDIT_ROLE_LABELS,
  RELEASE_TYPE_LABELS,
  SITE_NAME,
} from "@/lib/constants";
import { formatDateRu, parseExtraMetadata } from "@/lib/utils";
import { PlatformPills } from "@/components/ui/PlatformLinks";
import { Badge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const release = await getPublishedReleaseBySlug(slug);
  if (!release) {
    return { title: "Релиз не найден" };
  }

  const artistsText = release.artists.map((a) => a.artist.name).join(", ");
  const description =
    release.description ||
    `${release.title} — ${RELEASE_TYPE_LABELS[release.type] || release.type} от ${artistsText}. Треклист, участники и ссылки на ${SITE_NAME}.`;

  return {
    title: `${release.title} — ${artistsText}`,
    description,
    openGraph: {
      title: `${release.title} (${artistsText}) — ${SITE_NAME}`,
      description,
      ...(release.coverUrl ? { images: [{ url: release.coverUrl }] } : {}),
    },
  };
}

export default async function ReleaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const release = await getPublishedReleaseBySlug(slug);
  if (!release) {
    notFound();
  }

  const primaryArtists = release.artists.filter((a) => a.role === "PRIMARY");
  const featuredArtists = release.artists.filter((a) => a.role === "FEATURED");
  const extraFields = parseExtraMetadata(release.extraMetadata);
  const descriptionParagraphs = release.description
    ? release.description
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const hasSidebar =
    descriptionParagraphs.length > 0 ||
    release.credits.length > 0 ||
    extraFields.length > 0 ||
    release.externalLinks.length > 0;

  return (
    <div className="pb-16">
      {/* Фирменный атмосферный блок релиза (обложка + метаданные + площадки) */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#0d0d10]">
        {release.coverUrl ? (
          <>
            <img
              src={release.coverUrl}
              alt=""
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-32 blur-2xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/80 to-black/50" />
          </>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_30%_25%,rgba(139,30,45,0.28),transparent_65%)]" />
        )}

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
          <Link
            href="/releases"
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-[#D4D4D8] backdrop-blur-md transition-colors hover:border-[#B52A3A] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Каталог релизов</span>
          </Link>

          <div className="flex flex-col gap-8 md:flex-row md:items-end">
            {/* Обложка релиза */}
            <div className="w-56 sm:w-64 lg:w-72 shrink-0">
              <div className="overflow-hidden rounded-2xl border border-white/20 bg-[#161619] shadow-[0_28px_70px_-14px_rgba(0,0,0,0.9)] aspect-square">
                {release.coverUrl ? (
                  <img
                    src={release.coverUrl}
                    alt={release.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2a1218] to-[#111114]">
                    <Disc3 className="h-20 w-20 text-[#8B1E2D]" />
                  </div>
                )}
              </div>
            </div>

            {/* Основная информация */}
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#8B1E2D] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                  {RELEASE_TYPE_LABELS[release.type] || release.type}
                </span>
                {release.isDemo && (
                  <Badge variant="demo">Демонстрационный релиз</Badge>
                )}
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D4D4D8]">
                  <Calendar className="h-3.5 w-3.5 text-[#B52A3A]" />
                  {formatDateRu(release.releaseDate)}
                </span>
                {release.labelName && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A1A1A1]">
                    <Building2 className="h-3.5 w-3.5 text-[#B52A3A]" />
                    {release.labelName}
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                {release.title}
              </h1>

              {/* Исполнители */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {primaryArtists.map(({ artist }) => (
                  <Link
                    key={artist.id}
                    href={`/artists/${artist.slug}`}
                    className="group inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/50 py-1.5 pl-1.5 pr-4 backdrop-blur-sm transition-colors hover:border-[#B52A3A] hover:bg-[#8B1E2D]/30"
                  >
                    {artist.avatarUrl ? (
                      <img
                        src={artist.avatarUrl}
                        alt={artist.name}
                        className="h-7 w-7 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#222226] text-xs font-bold">
                        {artist.name[0]}
                      </span>
                    )}
                    <span className="text-sm font-extrabold text-[#F2F2F2] group-hover:text-white">
                      {artist.name}
                    </span>
                  </Link>
                ))}

                {featuredArtists.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-sm text-[#A1A1A1]">
                    <span className="font-mono text-xs uppercase">feat.</span>
                    {featuredArtists.map(({ artist }) => (
                      <Link
                        key={artist.id}
                        href={`/artists/${artist.slug}`}
                        className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-semibold text-[#E4E4E7] hover:border-[#B52A3A] hover:text-white"
                      >
                        {artist.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Жанры */}
              {release.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {release.genres.map(({ genre }) => (
                    <Link
                      key={genre.id}
                      href={`/genres/${genre.slug}`}
                      className="rounded-md border border-white/12 bg-black/45 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#D4D4D8] hover:border-[#B52A3A] hover:text-white"
                    >
                      {genre.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Стриминги сразу в шапке релиза */}
              {release.platformLinks.length > 0 && (
                <div className="pt-2">
                  <PlatformPills links={release.platformLinks} kind="music" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Двухколоночное тело страницы релиза: Треклист слева + Контекст и кредиты справа */}
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Треклист (7 колонок) */}
          <div
            className={
              hasSidebar ? "lg:col-span-7 space-y-6" : "lg:col-span-12 space-y-6"
            }
          >
            {release.tracks.length > 0 && (
              <section className="rounded-2xl border border-white/[0.09] bg-[#121215] overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <ListMusic className="h-4 w-4 text-[#B52A3A]" />
                    <h2 className="text-base font-black uppercase tracking-wide text-[#F2F2F2]">
                      Треклист релиза
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-[#A1A1A1]">
                    {release.tracks.length} комп.
                  </span>
                </div>

                <ol className="divide-y divide-white/[0.06]">
                  {release.tracks.map((track) => (
                    <li
                      key={track.id}
                      className="group relative flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-white/[0.03]"
                    >
                      <span className="absolute inset-y-0 left-0 w-[3px] bg-[#B52A3A] opacity-0 transition-opacity group-hover:opacity-100" />
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="w-6 shrink-0 text-right font-mono text-sm font-bold text-[#8E8E96] group-hover:text-[#B52A3A]">
                          {track.number}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm sm:text-base font-bold text-[#F2F2F2] group-hover:text-white">
                              {track.title}
                            </span>
                            {track.isExplicit && (
                              <span
                                title="Explicit"
                                className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-white/15 font-mono text-[10px] font-bold text-[#F2F2F2]"
                              >
                                E
                              </span>
                            )}
                          </div>
                          {track.featuringText && (
                            <p className="truncate text-xs text-[#A1A1A1]">
                              {track.featuringText}
                            </p>
                          )}
                        </div>
                      </div>
                      {track.duration && (
                        <span className="shrink-0 font-mono text-xs text-[#A1A1A1]">
                          {track.duration}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          {/* Правая колонка: О релизе, Кредиты, Доп. поля и Материалы */}
          {hasSidebar && (
            <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
              {descriptionParagraphs.length > 0 && (
                <section className="rounded-2xl border border-white/[0.09] bg-[#121215] p-5 sm:p-6 space-y-3">
                  <h2 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#B52A3A]">
                    О релизе «{release.title}»
                  </h2>
                  <div className="space-y-3 text-sm leading-relaxed text-[#C8C8D0]">
                    {descriptionParagraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </section>
              )}

              {release.credits.length > 0 && (
                <section className="rounded-2xl border border-white/[0.09] bg-[#121215] p-5 sm:p-6">
                  <div className="mb-4 flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#B52A3A]" />
                    <h2 className="text-sm font-black uppercase tracking-wider text-[#F2F2F2]">
                      Кредиты и участники
                    </h2>
                  </div>
                  <dl className="divide-y divide-white/[0.06]">
                    {release.credits.map((credit) => (
                      <div
                        key={credit.id}
                        className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
                      >
                        <dt className="text-[11px] font-mono uppercase tracking-wider text-[#A1A1A1]">
                          {credit.customRole ||
                            CREDIT_ROLE_LABELS[credit.role] ||
                            credit.role}
                        </dt>
                        <dd className="text-right font-semibold text-[#F2F2F2]">
                          {credit.personName}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {extraFields.length > 0 && (
                <section className="rounded-2xl border border-white/[0.09] bg-[#121215] p-5 sm:p-6">
                  <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#A1A1A1]">
                    Дополнительные сведения
                  </h2>
                  <dl className="divide-y divide-white/[0.06]">
                    {extraFields.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
                      >
                        <dt className="text-xs text-[#A1A1A1]">{item.key}</dt>
                        <dd className="text-right font-semibold text-[#F2F2F2]">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {release.externalLinks.length > 0 && (
                <section className="rounded-2xl border border-white/[0.09] bg-[#121215] p-5 sm:p-6">
                  <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#A1A1A1]">
                    Дополнительные материалы
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {release.externalLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#1a1a1f] px-3.5 py-2 text-xs font-medium text-[#F2F2F2] transition-colors hover:border-[#B52A3A] hover:bg-[#8B1E2D]/25"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#B52A3A]" />
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
