import Link from "next/link";
import { ArrowUpRight, Disc3, MapPin } from "lucide-react";
import type { ArtistWithCardData } from "@/lib/queries";
import { RELEASE_TYPE_LABELS } from "@/lib/constants";
import { PlatformPills } from "@/components/ui/PlatformLinks";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function ArtistCard({ artist }: { artist: ArtistWithCardData }) {
  const hasCustomBg = Boolean(artist.cardBackgroundUrl);
  const overlayOpacity = Math.min(
    95,
    Math.max(20, artist.cardOverlayOpacity ?? 68)
  );
  const veil = overlayOpacity / 100;
  const popularReleases = artist.releases.slice(0, 3);
  const initials = artist.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#141416] transition-all duration-300",
        "hover:border-[#B52A3A]/80 hover:-translate-y-0.5 hover:shadow-[0_22px_50px_-16px_rgba(181,42,58,0.42)]"
      )}
    >
      {/* Баннер обоев: фото читается целиком, затемнение только вуалью сверху */}
      <div className="relative h-[158px] shrink-0 overflow-hidden bg-[#1c1c20]">
        {hasCustomBg ? (
          <>
            <img
              src={artist.cardBackgroundUrl!}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-[center_30%] transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(180deg, rgba(9,9,11,${(veil * 0.34).toFixed(3)}) 0%, rgba(9,9,11,${(veil * 0.1).toFixed(3)}) 48%, rgba(20,20,22,0.35) 78%, #141416 100%)`,
              }}
            />
          </>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(181,42,58,0.38),transparent_54%),linear-gradient(180deg,#1c1c20_0%,#141416_100%)]" />
        )}

        <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {artist.city ? (
              <span className="inline-flex items-center gap-1 rounded bg-black/70 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#F2F2F2] backdrop-blur-sm border border-white/15">
                <MapPin className="h-3 w-3 text-[#B52A3A]" />
                {artist.city}
              </span>
            ) : (
              <span className="rounded bg-black/65 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8C8D0] border border-white/10">
                UNDERTRACKER
              </span>
            )}
            {artist.isDemo && <Badge variant="demo">Демо</Badge>}
          </div>

          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-white/20 bg-black/65 text-[#E4E4E7] backdrop-blur-sm transition-colors group-hover:border-[#B52A3A] group-hover:bg-[#B52A3A] group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col px-4 pb-4 sm:px-5">
        <div className="-mt-11 flex items-end gap-3">
          <Link
            href={`/artists/${artist.slug}`}
            className="relative z-20 shrink-0 rounded-full bg-[#141416] p-[5px] shadow-[0_12px_28px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-[1.04]"
          >
            {artist.avatarUrl ? (
              <img
                src={artist.avatarUrl}
                alt={artist.name}
                loading="lazy"
                className="h-[84px] w-[84px] rounded-full object-cover object-center bg-[#121214] ring-2 ring-[#B52A3A]"
              />
            ) : (
              <span className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-[#1b1b1f] text-lg font-black text-[#F2F2F2] ring-2 ring-[#B52A3A]">
                {initials || "UT"}
              </span>
            )}
          </Link>

          <div className="min-w-0 flex-1 pb-1.5">
            <Link
              href={`/artists/${artist.slug}`}
              className="block truncate text-[1.35rem] font-black leading-none tracking-tight text-white transition-colors group-hover:text-[#F5C2C7] after:absolute after:inset-0 after:z-0"
            >
              {artist.name}
            </Link>
          </div>
        </div>

        {artist.genres.length > 0 && (
          <div className="relative z-10 mt-3.5 flex flex-wrap gap-1.5">
            {artist.genres.slice(0, 3).map(({ genre }) => (
              <Link
                key={genre.id}
                href={`/genres/${genre.slug}`}
                className="rounded border border-white/15 bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F2F2F2] backdrop-blur-sm transition-colors hover:border-[#B52A3A] hover:bg-[#8B1E2D]"
              >
                {genre.name}
              </Link>
            ))}
          </div>
        )}

        {artist.shortDescription && (
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#D0D0D6] sm:text-sm">
            {artist.shortDescription}
          </p>
        )}

        {popularReleases.length > 0 && (
          <div className="relative z-10 mt-4 space-y-1.5 border-t border-white/12 pt-3">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1A1]">
              Популярные релизы
            </p>
            <div className="divide-y divide-white/[0.08] overflow-hidden rounded-lg border border-white/10 bg-black/55 backdrop-blur-sm">
              {popularReleases.map(({ release }, idx) => (
                <Link
                  key={release.id}
                  href={`/releases/${release.slug}`}
                  className="flex items-center justify-between gap-2.5 px-3 py-2 text-xs transition-colors hover:bg-[#8B1E2D]/35"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="font-mono text-[11px] font-black text-[#B52A3A]">
                      {idx + 1}
                    </span>
                    {release.coverUrl ? (
                      <img
                        src={release.coverUrl}
                        alt={release.title}
                        loading="lazy"
                        className="h-6 w-6 shrink-0 rounded object-cover"
                      />
                    ) : (
                      <Disc3 className="h-4 w-4 shrink-0 text-[#B52A3A]" />
                    )}
                    <span className="truncate font-bold text-[#F2F2F2]">
                      {release.title}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] uppercase text-[#A1A1A1]">
                    {RELEASE_TYPE_LABELS[release.type] || release.type}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {(artist.platformLinks.length > 0 || artist.socialLinks.length > 0) && (
        <div className="relative z-10 mt-auto border-t border-white/10 bg-black/55 px-4 py-3 space-y-1.5 backdrop-blur-sm sm:px-5">
          {artist.platformLinks.length > 0 && (
            <PlatformPills
              links={artist.platformLinks.slice(0, 4)}
              kind="music"
              compact
            />
          )}
          {artist.socialLinks.length > 0 && (
            <PlatformPills
              links={artist.socialLinks.slice(0, 3)}
              kind="social"
              compact
            />
          )}
        </div>
      )}
    </article>
  );
}
