import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Database,
  Disc3,
  Plus,
  Tag,
  Users,
} from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/primitives";
import { RELEASE_TYPE_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const [
    artistsCount,
    releasesCount,
    genresCount,
    mediaCount,
    recentArtists,
    recentReleases,
  ] = await Promise.all([
    prisma.artist.count(),
    prisma.release.count(),
    prisma.genre.count(),
    prisma.mediaAsset.count(),
    prisma.artist.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { genres: { include: { genre: true } } },
    }),
    prisma.release.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: {
        artists: { include: { artist: { select: { name: true } } } },
      },
    }),
  ]);

  const storageDriver =
    process.env.STORAGE_DRIVER === "s3" ? "S3 Object Storage" : "PostgreSQL / DB MediaAsset";

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B52A3A]">
              Панель редакции
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-[#F2F2F2] sm:text-3xl">
              Управление UNDERTRACKER
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/artists/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B1E2D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B52A3A]"
            >
              <Plus className="h-4 w-4" />
              Новый артист
            </Link>
            <Link
              href="/admin/releases/new"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#161619] px-4 py-2.5 text-xs font-semibold text-[#F2F2F2] hover:border-[#B52A3A]"
            >
              <Plus className="h-4 w-4 text-[#B52A3A]" />
              Новый релиз
            </Link>
          </div>
        </div>

        {/* Метрики */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/admin/artists"
            className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 transition-colors hover:border-[#B52A3A]/50"
          >
            <div className="flex items-center justify-between text-[#A1A1A1]">
              <span className="text-xs font-mono uppercase">Артисты</span>
              <Users className="h-4 w-4 text-[#B52A3A]" />
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#F2F2F2]">
              {artistsCount}
            </p>
          </Link>

          <Link
            href="/admin/releases"
            className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 transition-colors hover:border-[#B52A3A]/50"
          >
            <div className="flex items-center justify-between text-[#A1A1A1]">
              <span className="text-xs font-mono uppercase">Релизы</span>
              <Disc3 className="h-4 w-4 text-[#B52A3A]" />
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#F2F2F2]">
              {releasesCount}
            </p>
          </Link>

          <Link
            href="/admin/genres"
            className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 transition-colors hover:border-[#B52A3A]/50"
          >
            <div className="flex items-center justify-between text-[#A1A1A1]">
              <span className="text-xs font-mono uppercase">Жанры</span>
              <Tag className="h-4 w-4 text-[#B52A3A]" />
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#F2F2F2]">
              {genresCount}
            </p>
          </Link>

          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
            <div className="flex items-center justify-between text-[#A1A1A1]">
              <span className="text-xs font-mono uppercase">Медиафайлы</span>
              <Database className="h-4 w-4 text-[#B52A3A]" />
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#F2F2F2]">
              {mediaCount}
            </p>
            <p className="mt-1 font-mono text-[10px] text-[#7E7E86]">
              {storageDriver}
            </p>
          </div>
        </div>

        {/* Последние изменения */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#F2F2F2]">
                Недавние артисты
              </h2>
              <Link
                href="/admin/artists"
                className="inline-flex items-center gap-1 text-xs text-[#D96877] hover:text-white"
              >
                Все <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {recentArtists.map((a) => (
                <Link
                  key={a.id}
                  href={`/admin/artists/${a.id}`}
                  className="flex items-center justify-between gap-3 py-3 hover:bg-white/[0.02] rounded-lg px-2 -mx-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {a.avatarUrl ? (
                      <img
                        src={a.avatarUrl}
                        alt={a.name}
                        className="h-9 w-9 rounded-full object-cover border border-white/15"
                      />
                    ) : (
                      <span className="h-9 w-9 rounded-full bg-[#222226]" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F2F2F2]">
                        {a.name}
                      </p>
                      <p className="truncate text-xs text-[#8E8E96]">
                        /{a.slug}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!a.isPublished && <Badge variant="muted">Скрыт</Badge>}
                    {a.isDemo && <Badge variant="demo">Демо</Badge>}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#F2F2F2]">
                Недавние релизы
              </h2>
              <Link
                href="/admin/releases"
                className="inline-flex items-center gap-1 text-xs text-[#D96877] hover:text-white"
              >
                Все <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {recentReleases.map((r) => (
                <Link
                  key={r.id}
                  href={`/admin/releases/${r.id}`}
                  className="flex items-center justify-between gap-3 py-3 hover:bg-white/[0.02] rounded-lg px-2 -mx-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {r.coverUrl ? (
                      <img
                        src={r.coverUrl}
                        alt={r.title}
                        className="h-9 w-9 rounded-lg object-cover border border-white/15"
                      />
                    ) : (
                      <span className="h-9 w-9 rounded-lg bg-[#222226]" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#F2F2F2]">
                        {r.title}
                      </p>
                      <p className="truncate text-xs text-[#8E8E96]">
                        {r.artists.map((ar) => ar.artist.name).join(", ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="accent">
                      {RELEASE_TYPE_LABELS[r.type] || r.type}
                    </Badge>
                    {!r.isPublished && <Badge variant="muted">Черновик</Badge>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
