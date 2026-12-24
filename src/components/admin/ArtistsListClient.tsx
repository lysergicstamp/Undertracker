"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Image as ImageIcon,
  Pencil,
  Trash2,
} from "lucide-react";
import { Badge, Button } from "@/components/ui/primitives";

interface AdminArtistRow {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  avatarUrl: string | null;
  cardBackgroundUrl: string | null;
  sortOrder: number;
  isPublished: boolean;
  isDemo: boolean;
  genres: { genre: { id: string; name: string } }[];
  _count: { releases: number };
}

export function ArtistsListClient({
  initialArtists,
}: {
  initialArtists: AdminArtistRow[];
}) {
  const router = useRouter();
  const [artists, setArtists] = useState(initialArtists);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (artist: AdminArtistRow) => {
    const ok = window.confirm(
      `Удалить артиста «${artist.name}»? Это действие нельзя отменить.`
    );
    if (!ok) return;

    setDeletingId(artist.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/artists/${artist.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка при удалении артиста.");
        return;
      }
      setArtists((prev) => prev.filter((a) => a.id !== artist.id));
      router.refresh();
    } catch {
      setError("Сетевая ошибка при удалении.");
    } finally {
      setDeletingId(null);
    }
  };

  if (artists.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-12 text-center text-sm text-[#A1A1A1]">
        Артистов пока нет. Создайте первого исполнителя!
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

      {artists.map((artist) => (
        <div
          key={artist.id}
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-white/[0.08] bg-[#121215] p-4"
        >
          <div className="flex items-center gap-4 min-w-0">
            {artist.avatarUrl ? (
              <img
                src={artist.avatarUrl}
                alt={artist.name}
                className="h-14 w-14 shrink-0 rounded-full object-cover border border-white/15"
              />
            ) : (
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1d1d22] text-sm font-bold text-[#A1A1A1]">
                {artist.name.slice(0, 2).toUpperCase()}
              </span>
            )}

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-bold text-[#F2F2F2]">
                  {artist.name}
                </h2>
                {artist.isPublished ? (
                  <Badge variant="accent">Опубликован</Badge>
                ) : (
                  <Badge variant="muted">Черновик</Badge>
                )}
                {artist.isDemo && <Badge variant="demo">Демо</Badge>}
                {artist.cardBackgroundUrl && (
                  <span
                    title="Установлены индивидуальные обои карточки"
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#D4D4D8]"
                  >
                    <ImageIcon className="h-3 w-3 text-[#B52A3A]" />
                    Обои
                  </span>
                )}
              </div>

              <p className="truncate font-mono text-xs text-[#8E8E96]">
                /artists/{artist.slug} • Порядок: {artist.sortOrder} • Релизов:{" "}
                {artist._count.releases}
              </p>

              {artist.genres.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {artist.genres.map(({ genre }) => (
                    <span
                      key={genre.id}
                      className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] text-[#B8B8C0]"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {artist.isPublished && (
              <Link
                href={`/artists/${artist.slug}`}
                target="_blank"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#19191d] px-3 text-xs text-[#D4D4D8] hover:border-white/25 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Сайт
              </Link>
            )}
            <Link
              href={`/admin/artists/${artist.id}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#8B1E2D]/30 border border-[#B52A3A]/50 px-3 text-xs font-medium text-[#F2F2F2] hover:bg-[#8B1E2D]/55"
            >
              <Pencil className="h-3.5 w-3.5" />
              Редактировать
            </Link>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={deletingId === artist.id}
              onClick={() => handleDelete(artist)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
