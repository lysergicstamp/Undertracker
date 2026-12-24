import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Disc3, Tag, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  artistCardInclude,
  releaseCardInclude,
} from "@/lib/queries";
import { SITE_NAME } from "@/lib/constants";
import { ArtistCard } from "@/components/artists/ArtistCard";
import { ReleaseCard } from "@/components/releases/ReleaseCard";
import { pluralizeRu } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const genre = await prisma.genre.findUnique({ where: { slug } });
  if (!genre) return { title: "Жанр не найден" };

  return {
    title: `${genre.name} — Артисты и релизы`,
    description:
      genre.description ||
      `Исполнители и релизы в жанре «${genre.name}» в каталоге ${SITE_NAME}.`,
  };
}

export default async function GenreDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const genre = await prisma.genre.findUnique({ where: { slug } });
  if (!genre) {
    notFound();
  }

  const [artists, releases] = await Promise.all([
    prisma.artist.findMany({
      where: {
        isPublished: true,
        genres: { some: { genreId: genre.id } },
      },
      include: artistCardInclude,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.release.findMany({
      where: {
        isPublished: true,
        genres: { some: { genreId: genre.id } },
      },
      include: releaseCardInclude,
      orderBy: [{ releaseDate: "desc" }],
      take: 12,
    }),
  ]);

  const accent = genre.accentColor || "#8B1E2D";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 space-y-10">
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-[#121215] p-6 sm:p-9">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(ellipse 60% 80% at 88% 15%, ${accent}, transparent 65%)`,
          }}
        />
        <div className="relative z-10 space-y-4">
          <Link
            href="/genres"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-[#D4D4D8] hover:border-[#B52A3A] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Ко всем жанрам</span>
          </Link>

          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15"
              style={{ backgroundColor: `${accent}33` }}
            >
              <Tag className="h-5 w-5 text-[#F2F2F2]" />
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {genre.name}
            </h1>
          </div>

          {genre.description && (
            <p className="max-w-3xl text-sm sm:text-base leading-relaxed text-[#C4C4CC]">
              {genre.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs text-[#A1A1A1]">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#B52A3A]" />
              {pluralizeRu(artists.length, "артист", "артиста", "артистов")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Disc3 className="h-3.5 w-3.5 text-[#B52A3A]" />
              {pluralizeRu(releases.length, "релиз", "релиза", "релизов")}
            </span>
          </div>
        </div>
      </div>

      {/* Артисты этого жанра */}
      <section className="space-y-5">
        <h2 className="text-xl font-extrabold tracking-tight text-[#F2F2F2]">
          Артисты жанра «{genre.name}»
        </h2>

        {artists.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#121214] p-10 text-center text-sm text-[#A1A1A1]">
            В этом жанре пока нет опубликованных артистов.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {artists.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </div>
        )}
      </section>

      {/* Релизы этого жанра */}
      {releases.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-xl font-extrabold tracking-tight text-[#F2F2F2]">
            Релизы в жанре «{genre.name}»
          </h2>
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {releases.map((release) => (
              <ReleaseCard key={release.id} release={release} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
