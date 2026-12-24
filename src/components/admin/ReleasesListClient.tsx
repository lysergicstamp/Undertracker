"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Disc3, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { Badge, Button } from "@/components/ui/primitives";
import { RELEASE_TYPE_LABELS } from "@/lib/constants";
import { formatDateRu } from "@/lib/utils";

interface AdminReleaseRow {
  id: string;
  title: string;
  slug: string;
  type: string;
  coverUrl: string | null;
  releaseDate: string;
  isPublished: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  artists: { artist: { id: string; name: string }; role: string }[];
  _count: { tracks: number };
}

export function ReleasesListClient({
  initialReleases,
}: {
  initialReleases: AdminReleaseRow[];
}) {
  const router = useRouter();
  const [releases, setReleases] = useState(initialReleases);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (release: AdminReleaseRow) => {
    const ok = window.confirm(
      `Удалить релиз «${release.title}»? Это действие нельзя отменить.`
    );
    if (!ok) return;

    setDeletingId(release.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/releases/${release.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка при удалении релиза.");
        return;
      }
      setReleases((prev) => prev.filter((r) => r.id !== release.id));
      router.refresh();
    } catch {
      setError("Сетевая ошибка при удалении.");
    } finally {
      setDeletingId(null);
    }
  };

  if (releases.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-12 text-center text-sm text-[#A1A1A1]">
        Релизов пока нет. Добавьте первый релиз!
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-xl border border-red-800/50 bg-red-950/35 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {releases.map((release) => (
        <div
          key={release.id}
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-white/[0.08] bg-[#121215] p-4"
        >
          <div className="flex items-center gap-4 min-w-0">
            {release.coverUrl ? (
              <img
                src={release.coverUrl}
                alt={release.title}
                className="h-14 w-14 shrink-0 rounded-xl object-cover border border-white/15"
              />
            ) : (
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#1d1d22] text-[#B52A3A]">
                <Disc3 className="h-6 w-6" />
              </span>
            )}

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-bold text-[#F2F2F2]">
                  {release.title}
                </h2>
                <Badge variant="accent">
                  {RELEASE_TYPE_LABELS[release.type] || release.type}
                </Badge>
                {release.isPublished ? (
                  <Badge variant="default">Опубликован</Badge>
                ) : (
                  <Badge variant="muted">Черновик</Badge>
                )}
                {release.isDemo && <Badge variant="demo">Демо</Badge>}
              </div>

              <p className="truncate text-xs text-[#C4C4CC]">
                {release.artists.map((a) => a.artist.name).join(", ")}
              </p>

              <p className="font-mono text-[11px] text-[#8E8E96]">
                {formatDateRu(release.releaseDate)} • Треков:{" "}
                {release._count.tracks} • /releases/{release.slug}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {release.isPublished && (
              <Link
                href={`/releases/${release.slug}`}
                target="_blank"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#19191d] px-3 text-xs text-[#D4D4D8] hover:border-white/25 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Сайт
              </Link>
            )}
            <Link
              href={`/admin/releases/${release.id}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#8B1E2D]/30 border border-[#B52A3A]/50 px-3 text-xs font-medium text-[#F2F2F2] hover:bg-[#8B1E2D]/55"
            >
              <Pencil className="h-3.5 w-3.5" />
              Редактировать
            </Link>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={deletingId === release.id}
              onClick={() => handleDelete(release)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
