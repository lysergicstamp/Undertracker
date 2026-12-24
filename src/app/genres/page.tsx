import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Tag } from "lucide-react";
import { getAllGenresWithCounts } from "@/lib/queries";
import { pluralizeRu } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Музыкальные жанры",
  description:
    "Динамический каталог музыкальных направлений и жанров русскоязычной сцены на UNDERTRACKER.",
};

export default async function GenresPage() {
  const genres = await getAllGenresWithCounts();

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b-2 border-[#B52A3A] pb-5">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#B52A3A]">
          <Tag className="h-4 w-4" />
          Навигация по звучанию
        </span>
        <h1 className="mt-1.5 text-3xl font-black uppercase tracking-tight text-[#F2F2F2] sm:text-5xl">
          Музыкальные жанры
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#A1A1A1]">
          Выберите интересующее направление, чтобы открыть связанных
          исполнителей и релизы. Все жанры загружаются из базы данных
          динамически.
        </p>
      </div>

      {genres.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#121214] p-12 text-center text-sm text-[#A1A1A1]">
          Жанры пока не добавлены. Вы можете создать их в административной
          панели.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {genres.map((genre) => {
            const accent = genre.accentColor || "#8B1E2D";
            return (
              <Link
                key={genre.id}
                href={`/genres/${genre.slug}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.1] bg-[#141417] p-6 transition-all duration-300 hover:border-[#B52A3A]/70 hover:-translate-y-0.5"
              >
                <span
                  className="absolute inset-y-0 left-0 w-1"
                  style={{ backgroundColor: accent }}
                />
                <div
                  className="pointer-events-none absolute inset-0 opacity-20 transition-opacity duration-300 group-hover:opacity-35"
                  style={{
                    background: `radial-gradient(circle at 90% 15%, ${accent}, transparent 65%)`,
                  }}
                />
                <div className="relative z-10 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-xl font-black uppercase tracking-tight text-[#F2F2F2] group-hover:text-white">
                      {genre.name}
                    </h2>
                    <span className="flex h-7 w-7 items-center justify-center rounded border border-white/15 bg-black/50 text-[#A1A1A1] transition-colors group-hover:border-[#B52A3A] group-hover:bg-[#B52A3A] group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>

                  {genre.description && (
                    <p className="line-clamp-3 text-sm leading-relaxed text-[#A8A8B0]">
                      {genre.description}
                    </p>
                  )}
                </div>

                <div className="relative z-10 mt-5 flex items-center gap-4 border-t border-white/[0.08] pt-3.5 font-mono text-xs text-[#A1A1A1]">
                  <span>
                    {pluralizeRu(
                      genre._count.artists,
                      "артист",
                      "артиста",
                      "артистов"
                    )}
                  </span>
                  <span>•</span>
                  <span>
                    {pluralizeRu(
                      genre._count.releases,
                      "релиз",
                      "релиза",
                      "релизов"
                    )}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
