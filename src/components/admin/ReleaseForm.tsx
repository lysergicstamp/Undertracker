"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  Button,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { ImageUploader } from "@/components/admin/ImageUploader";
import {
  CREDIT_ROLES,
  MUSIC_PLATFORMS,
  RELEASE_TYPES,
} from "@/lib/constants";
import { cn, parseExtraMetadata, slugify } from "@/lib/utils";

interface OptionItem {
  id: string;
  name: string;
}

interface ArtistAssignment {
  artistId: string;
  role: "PRIMARY" | "FEATURED";
}

interface TrackEntry {
  number: number;
  title: string;
  duration: string;
  featuringText: string;
  isExplicit: boolean;
}

interface CreditEntry {
  role: string;
  customRole: string;
  personName: string;
}

interface PlatformLinkEntry {
  platform: string;
  label: string;
  url: string;
}

interface ExternalLinkEntry {
  label: string;
  url: string;
}

interface ExtraFieldEntry {
  key: string;
  value: string;
}

export interface ReleaseFormInitialData {
  id?: string;
  title: string;
  slug: string;
  type: "SINGLE" | "EP" | "ALBUM" | "MIXTAPE" | "COMPILATION" | "LIVE";
  coverUrl: string;
  releaseDate: string;
  description: string;
  labelName: string;
  extraMetadata: string | null;
  sortOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
  isDemo: boolean;
  artists: ArtistAssignment[];
  genreIds: string[];
  tracks: TrackEntry[];
  credits: CreditEntry[];
  platformLinks: PlatformLinkEntry[];
  externalLinks: ExternalLinkEntry[];
}

export function ReleaseForm({
  initial,
  allArtists,
  allGenres,
}: {
  initial?: ReleaseFormInitialData;
  allArtists: OptionItem[];
  allGenres: OptionItem[];
}) {
  const router = useRouter();
  const isEdit = Boolean(initial?.id);

  const [title, setTitle] = useState(initial?.title || "");
  const [slug, setSlug] = useState(initial?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initial?.slug));
  const [type, setType] = useState<ReleaseFormInitialData["type"]>(
    initial?.type || "ALBUM"
  );
  const [coverUrl, setCoverUrl] = useState(initial?.coverUrl || "");
  const [releaseDate, setReleaseDate] = useState(
    initial?.releaseDate || new Date().toISOString().slice(0, 10)
  );
  const [labelName, setLabelName] = useState(initial?.labelName || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 0);
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? true);
  const [isDemo, setIsDemo] = useState(initial?.isDemo ?? false);

  const [artists, setArtists] = useState<ArtistAssignment[]>(
    initial?.artists && initial.artists.length > 0
      ? initial.artists
      : allArtists[0]
        ? [{ artistId: allArtists[0].id, role: "PRIMARY" }]
        : []
  );
  const [genreIds, setGenreIds] = useState<string[]>(initial?.genreIds || []);
  const [tracks, setTracks] = useState<TrackEntry[]>(initial?.tracks || []);
  const [credits, setCredits] = useState<CreditEntry[]>(initial?.credits || []);
  const [platformLinks, setPlatformLinks] = useState<PlatformLinkEntry[]>(
    initial?.platformLinks || []
  );
  const [externalLinks, setExternalLinks] = useState<ExternalLinkEntry[]>(
    initial?.externalLinks || []
  );
  const [extraFields, setExtraFields] = useState<ExtraFieldEntry[]>(
    parseExtraMetadata(initial?.extraMetadata)
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugEdited) {
      setSlug(slugify(val));
    }
  };

  const toggleGenre = (id: string) => {
    setGenreIds((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(null);

    try {
      const cleanedExtra = extraFields.filter(
        (f) => f.key.trim() && f.value.trim()
      );

      const payload = {
        title,
        slug,
        type,
        coverUrl: coverUrl || null,
        releaseDate,
        description: description || null,
        labelName: labelName || null,
        extraMetadata:
          cleanedExtra.length > 0 ? JSON.stringify(cleanedExtra) : null,
        sortOrder: Number(sortOrder) || 0,
        isFeatured,
        isPublished,
        isDemo,
        artists: artists.map((a, idx) => ({
          artistId: a.artistId,
          role: a.role,
          sortOrder: idx,
        })),
        genreIds,
        tracks: tracks
          .filter((t) => t.title.trim())
          .map((t, idx) => ({
            number: Number(t.number) || idx + 1,
            title: t.title.trim(),
            duration: t.duration.trim() || null,
            featuringText: t.featuringText.trim() || null,
            isExplicit: Boolean(t.isExplicit),
          })),
        credits: credits
          .filter((c) => c.personName.trim())
          .map((c, idx) => ({
            role: c.role,
            customRole: c.customRole.trim() || null,
            personName: c.personName.trim(),
            sortOrder: idx,
          })),
        platformLinks: platformLinks
          .filter((l) => l.url.trim())
          .map((l, idx) => ({
            platform: l.platform,
            label: l.label.trim() || null,
            url: l.url.trim(),
            sortOrder: idx,
          })),
        externalLinks: externalLinks
          .filter((l) => l.label.trim() && l.url.trim())
          .map((l, idx) => ({
            label: l.label.trim(),
            url: l.url.trim(),
            sortOrder: idx,
          })),
      };

      const url = isEdit
        ? `/api/admin/releases/${initial!.id}`
        : "/api/admin/releases";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось сохранить релиз.");
        return;
      }

      if (!isEdit && data.release?.id) {
        router.push(`/admin/releases/${data.release.id}`);
        router.refresh();
      } else {
        setSavedNotice("Релиз сохранён и обновлён на сайте.");
        router.refresh();
      }
    } catch {
      setError("Сетевая ошибка при сохранении релиза.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/releases"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1A1] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Назад к списку релизов
        </Link>

        <Button type="submit" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Сохранение…
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {isEdit ? "Сохранить изменения" : "Опубликовать релиз"}
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-800/50 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}
      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-800/50 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-200">
          <Check className="h-4 w-4" />
          {savedNotice}
        </div>
      )}

      {/* Основные параметры */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-5">
        <h2 className="text-base font-bold text-[#F2F2F2]">
          Паспорт релиза
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Название релиза *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Например: БЕТОН И СИГНАЛЫ"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Slug (URL /releases/slug) *
            </label>
            <Input
              required
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(e.target.value.toLowerCase());
              }}
              placeholder="beton-i-signaly"
              className="font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Тип релиза *
            </label>
            <Select
              value={type}
              onChange={(e) =>
                setType(e.target.value as ReleaseFormInitialData["type"])
              }
            >
              {RELEASE_TYPES.map((rt) => (
                <option key={rt.value} value={rt.value}>
                  {rt.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Дата выхода *
            </label>
            <Input
              type="date"
              required
              value={releaseDate}
              onChange={(e) => setReleaseDate(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Лейбл / дистрибьютор
            </label>
            <Input
              value={labelName}
              onChange={(e) => setLabelName(e.target.value)}
              placeholder="Например: UNDERTRACKER RECORDS"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Порядок сортировки
            </label>
            <Input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>
        </div>

        <ImageUploader
          label="Обложка релиза"
          hint="Квадратное изображение высокого качества (JPEG, PNG, WebP)"
          value={coverUrl}
          onChange={setCoverUrl}
          aspect="square"
        />

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#D4D4D8]">
            Описание релиза
          </label>
          <Textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Концепция альбома, история записи, ключевые детали…"
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2.5 text-sm text-[#F2F2F2] cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded accent-[#B52A3A]"
            />
            <span>Опубликован</span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-sm text-[#F2F2F2] cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 rounded accent-[#B52A3A]"
            />
            <span>Вывести в «В фокусе редакции» на главной</span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-sm text-[#A1A1A1] cursor-pointer">
            <input
              type="checkbox"
              checked={isDemo}
              onChange={(e) => setIsDemo(e.target.checked)}
              className="h-4 w-4 rounded accent-[#B52A3A]"
            />
            <span>Демо-релиз</span>
          </label>
        </div>
      </section>

      {/* Исполнители */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#F2F2F2]">
              Исполнители релиза *
            </h2>
            <p className="text-xs text-[#A1A1A1]">
              Можно привязать одного или нескольких основных и приглашённых
              артистов.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              allArtists[0] &&
              setArtists((prev) => [
                ...prev,
                { artistId: allArtists[0].id, role: "FEATURED" },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить артиста
          </Button>
        </div>

        <div className="space-y-2.5">
          {artists.map((entry, idx) => (
            <div
              key={idx}
              className="grid gap-2 sm:grid-cols-12 items-center rounded-xl border border-white/[0.06] bg-[#17171b] p-3"
            >
              <div className="sm:col-span-7">
                <Select
                  value={entry.artistId}
                  onChange={(e) => {
                    const next = [...artists];
                    next[idx] = { ...entry, artistId: e.target.value };
                    setArtists(next);
                  }}
                >
                  {allArtists.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-4">
                <Select
                  value={entry.role}
                  onChange={(e) => {
                    const next = [...artists];
                    next[idx] = {
                      ...entry,
                      role: e.target.value as "PRIMARY" | "FEATURED",
                    };
                    setArtists(next);
                  }}
                >
                  <option value="PRIMARY">Основной исполнитель</option>
                  <option value="FEATURED">Приглашённый (feat.)</option>
                </Select>
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={artists.length <= 1}
                  onClick={() =>
                    setArtists((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Жанры */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-[#F2F2F2]">Жанры релиза</h2>
        <div className="flex flex-wrap gap-2">
          {allGenres.map((g) => {
            const active = genreIds.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => toggleGenre(g.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                  active
                    ? "border-[#B52A3A] bg-[#8B1E2D] text-white"
                    : "border-white/10 bg-[#19191d] text-[#C4C4CA] hover:border-white/25"
                )}
              >
                {g.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Треклист */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#F2F2F2]">Треклист</h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              setTracks((prev) => [
                ...prev,
                {
                  number: prev.length + 1,
                  title: "",
                  duration: "",
                  featuringText: "",
                  isExplicit: false,
                },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить трек
          </Button>
        </div>

        {tracks.length === 0 ? (
          <p className="text-xs text-[#8E8E96]">
            Треки пока не добавлены. Нажмите «Добавить трек», чтобы заполнить
            треклист.
          </p>
        ) : (
          <div className="space-y-2.5">
            {tracks.map((track, idx) => (
              <div
                key={idx}
                className="grid gap-2 sm:grid-cols-12 items-center rounded-xl border border-white/[0.06] bg-[#17171b] p-3"
              >
                <div className="sm:col-span-1">
                  <Input
                    type="number"
                    min={1}
                    value={track.number}
                    onChange={(e) => {
                      const next = [...tracks];
                      next[idx] = { ...track, number: Number(e.target.value) };
                      setTracks(next);
                    }}
                    placeholder="#"
                    className="text-center font-mono text-xs"
                  />
                </div>
                <div className="sm:col-span-4">
                  <Input
                    value={track.title}
                    onChange={(e) => {
                      const next = [...tracks];
                      next[idx] = { ...track, title: e.target.value };
                      setTracks(next);
                    }}
                    placeholder="Название композиции"
                  />
                </div>
                <div className="sm:col-span-3">
                  <Input
                    value={track.featuringText}
                    onChange={(e) => {
                      const next = [...tracks];
                      next[idx] = { ...track, featuringText: e.target.value };
                      setTracks(next);
                    }}
                    placeholder="feat. (необяз.)"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    value={track.duration}
                    onChange={(e) => {
                      const next = [...tracks];
                      next[idx] = { ...track, duration: e.target.value };
                      setTracks(next);
                    }}
                    placeholder="03:24"
                    className="font-mono text-xs"
                  />
                </div>
                <div className="sm:col-span-1 flex items-center justify-center">
                  <label
                    title="Explicit (E)"
                    className="inline-flex items-center gap-1 text-xs text-[#A1A1A1] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={track.isExplicit}
                      onChange={(e) => {
                        const next = [...tracks];
                        next[idx] = { ...track, isExplicit: e.target.checked };
                        setTracks(next);
                      }}
                      className="h-4 w-4 accent-[#B52A3A]"
                    />
                    E
                  </label>
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() =>
                      setTracks((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Участники и кредиты */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#F2F2F2]">
            Продюсеры, авторы и звукорежиссёры
          </h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              setCredits((prev) => [
                ...prev,
                { role: "PRODUCER", customRole: "", personName: "" },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить участника
          </Button>
        </div>

        <div className="space-y-2.5">
          {credits.map((credit, idx) => (
            <div
              key={idx}
              className="grid gap-2 sm:grid-cols-12 items-center rounded-xl border border-white/[0.06] bg-[#17171b] p-3"
            >
              <div className="sm:col-span-4">
                <Select
                  value={credit.role}
                  onChange={(e) => {
                    const next = [...credits];
                    next[idx] = { ...credit, role: e.target.value };
                    setCredits(next);
                  }}
                >
                  {CREDIT_ROLES.map((cr) => (
                    <option key={cr.value} value={cr.value}>
                      {cr.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-3">
                <Input
                  value={credit.customRole}
                  onChange={(e) => {
                    const next = [...credits];
                    next[idx] = { ...credit, customRole: e.target.value };
                    setCredits(next);
                  }}
                  placeholder="Своя роль (необяз.)"
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  value={credit.personName}
                  onChange={(e) => {
                    const next = [...credits];
                    next[idx] = { ...credit, personName: e.target.value };
                    setCredits(next);
                  }}
                  placeholder="Имя / псевдоним"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    setCredits((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ссылки на музыкальные площадки */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#F2F2F2]">
            Ссылки на музыкальные площадки
          </h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              setPlatformLinks((prev) => [
                ...prev,
                { platform: "YANDEX_MUSIC", label: "", url: "" },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить площадку
          </Button>
        </div>

        <div className="space-y-2.5">
          {platformLinks.map((link, idx) => (
            <div
              key={idx}
              className="grid gap-2 sm:grid-cols-12 items-center rounded-xl border border-white/[0.06] bg-[#17171b] p-3"
            >
              <div className="sm:col-span-3">
                <Select
                  value={link.platform}
                  onChange={(e) => {
                    const next = [...platformLinks];
                    next[idx] = { ...link, platform: e.target.value };
                    setPlatformLinks(next);
                  }}
                >
                  {MUSIC_PLATFORMS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-3">
                <Input
                  value={link.label}
                  onChange={(e) => {
                    const next = [...platformLinks];
                    next[idx] = { ...link, label: e.target.value };
                    setPlatformLinks(next);
                  }}
                  placeholder="Подпись (необяз.)"
                />
              </div>
              <div className="sm:col-span-5">
                <Input
                  value={link.url}
                  onChange={(e) => {
                    const next = [...platformLinks];
                    next[idx] = { ...link, url: e.target.value };
                    setPlatformLinks(next);
                  }}
                  placeholder="https://..."
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    setPlatformLinks((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Дополнительные ссылки и расширяемые поля */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#F2F2F2]">
              Дополнительные материалы
            </h2>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                setExternalLinks((prev) => [...prev, { label: "", url: "" }])
              }
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="space-y-2.5">
            {externalLinks.map((ext, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <Input
                  value={ext.label}
                  onChange={(e) => {
                    const next = [...externalLinks];
                    next[idx] = { ...ext, label: e.target.value };
                    setExternalLinks(next);
                  }}
                  placeholder="Клип / Пресс-релиз"
                />
                <Input
                  value={ext.url}
                  onChange={(e) => {
                    const next = [...externalLinks];
                    next[idx] = { ...ext, url: e.target.value };
                    setExternalLinks(next);
                  }}
                  placeholder="https://..."
                />
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    setExternalLinks((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#F2F2F2]">
              Дополнительные поля
            </h2>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                setExtraFields((prev) => [...prev, { key: "", value: "" }])
              }
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="space-y-2.5">
            {extraFields.map((field, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <Input
                  value={field.key}
                  onChange={(e) => {
                    const next = [...extraFields];
                    next[idx] = { ...field, key: e.target.value };
                    setExtraFields(next);
                  }}
                  placeholder="Параметр (напр. Формат)"
                />
                <Input
                  value={field.value}
                  onChange={(e) => {
                    const next = [...extraFields];
                    next[idx] = { ...field, value: e.target.value };
                    setExtraFields(next);
                  }}
                  placeholder="Значение"
                />
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    setExtraFields((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Сохранение…
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {isEdit ? "Сохранить релиз" : "Опубликовать релиз"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
