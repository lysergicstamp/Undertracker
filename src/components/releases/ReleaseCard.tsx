import Link from "next/link";
import { Calendar, Disc3 } from "lucide-react";
import type { ReleaseWithCardData } from "@/lib/queries";
import { RELEASE_TYPE_LABELS } from "@/lib/constants";
import { formatDateRu } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";

export function ReleaseCard({ release }: { release: ReleaseWithCardData }) {
  const primaryArtists = release.artists.filter((a) => a.role === "PRIMARY");
  const featuredArtists = release.artists.filter((a) => a.role === "FEATURED");

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.1] bg-[#131316] transition-all duration-300 hover:border-[#B52A3A]/70 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-14px_rgba(181,42,58,0.35)]">
      <Link
        href={`/releases/${release.slug}`}
        className="relative aspect-square w-full overflow-hidden bg-[#1b1b1e]"
      >
        {release.coverUrl ? (
          <img
            src={release.coverUrl}
            alt={release.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#231216] to-[#111113]">
            <Disc3 className="h-14 w-14 text-[#8B1E2D]/70" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-85" />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded bg-[#B52A3A] px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-wider text-white">
            {RELEASE_TYPE_LABELS[release.type] || release.type}
          </span>
          {release.isDemo && (
            <Badge variant="demo" className="backdrop-blur-md">
              Демо
            </Badge>
          )}
        </div>
        {release._count.tracks > 0 && (
          <span className="absolute bottom-3 right-3 rounded border border-white/15 bg-black/75 px-2 py-0.5 font-mono text-[10px] font-bold text-[#E4E4E7] backdrop-blur-sm">
            {release._count.tracks} тр.
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <Link
            href={`/releases/${release.slug}`}
            className="line-clamp-1 text-base font-extrabold text-[#F2F2F2] transition-colors group-hover:text-white group-hover:underline"
          >
            {release.title}
          </Link>

          <p className="mt-1 line-clamp-1 text-xs text-[#A1A1A1]">
            {primaryArtists.map((a, idx) => (
              <span key={a.artist.id}>
                {idx > 0 && ", "}
                <Link
                  href={`/artists/${a.artist.slug}`}
                  className="font-semibold text-[#D4D4D8] hover:text-white hover:underline"
                >
                  {a.artist.name}
                </Link>
              </span>
            ))}
            {featuredArtists.length > 0 && (
              <span className="text-[#888890]">
                {" "}
                feat.{" "}
                {featuredArtists.map((a, idx) => (
                  <span key={a.artist.id}>
                    {idx > 0 && ", "}
                    <Link
                      href={`/artists/${a.artist.slug}`}
                      className="hover:text-white hover:underline"
                    >
                      {a.artist.name}
                    </Link>
                  </span>
                ))}
              </span>
            )}
          </p>
        </div>

        <div className="mt-3 space-y-2.5 border-t border-white/[0.08] pt-3">
          {release.genres.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {release.genres.slice(0, 3).map(({ genre }) => (
                <Link
                  key={genre.id}
                  href={`/genres/${genre.slug}`}
                  className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B8B8C0] hover:border-[#B52A3A] hover:text-white"
                >
                  {genre.name}
                </Link>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#7E7E86]">
            <Calendar className="h-3 w-3 text-[#B52A3A]" />
            <span>{formatDateRu(release.releaseDate)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
