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
import { MUSIC_PLATFORMS, SOCIAL_PLATFORMS } from "@/lib/constants";
import { cn, slugify } from "@/lib/utils";

interface GenreOption {
  id: string;
  name: string;
  slug: string;
}

interface LinkEntry {
  platform: string;
  label: string;
  url: string;
}

interface ArtistReleaseItem {
  releaseId: string;
  isFeaturedOnCard: boolean;
  release: {
    id: string;
    title: string;
    slug: string;
    type: string;
  };
}

export interface ArtistFormInitialData {
  id?: string;
  name: string;
  slug: string;
  city: string;
  shortDescription: string;
  biography: string;
  avatarUrl: string;
  cardBackgroundUrl: string;
  cardOverlayOpacity: number;
  heroBackgroundUrl: string;
  sortOrder: number;
  isPublished: boolean;
  isDemo: boolean;
  genreIds: string[];
  featuredReleaseIds: string[];
  platformLinks: LinkEntry[];
  socialLinks: LinkEntry[];
  releases?: ArtistReleaseItem[];
}

export function ArtistForm({
  initial,
  genres,
}: {
  initial?: ArtistFormInitialData;
  genres: GenreOption[];
}) {
  const router = useRouter();
  const isEdit = Boolean(initial?.id);

  const [name, setName] = useState(initial?.name || "");
  const [slug, setSlug] = useState(initial?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initial?.slug));
  const [city, setCity] = useState(initial?.city || "");
  const [shortDescription, setShortDescription] = useState(
    initial?.shortDescription || ""
  );
  const [biography, setBiography] = useState(initial?.biography || "");
  const [avatarUrl, setAvatarUrl] = useState(initial?.avatarUrl || "");
  const [cardBackgroundUrl, setCardBackgroundUrl] = useState(
    initial?.cardBackgroundUrl || ""
  );
  const [cardOverlayOpacity, setCardOverlayOpacity] = useState(
    initial?.cardOverlayOpacity ?? 68
  );
  const [heroBackgroundUrl, setHeroBackgroundUrl] = useState(
    initial?.heroBackgroundUrl || ""
  );
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 0);
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? true);
  const [isDemo, setIsDemo] = useState(initial?.isDemo ?? false);
  const [genreIds, setGenreIds] = useState<string[]>(initial?.genreIds || []);
  const [featuredReleaseIds, setFeaturedReleaseIds] = useState<string[]>(
    initial?.featuredReleaseIds || []
  );
  const [platformLinks, setPlatformLinks] = useState<LinkEntry[]>(
    initial?.platformLinks || []
  );
  const [socialLinks, setSocialLinks] = useState<LinkEntry[]>(
    initial?.socialLinks || []
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugEdited) {
      setSlug(slugify(val));
    }
  };

  const toggleGenre = (id: string) => {
    setGenreIds((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const toggleFeaturedRelease = (releaseId: string) => {
    setFeaturedReleaseIds((prev) =>
      prev.includes(releaseId)
        ? prev.filter((id) => id !== releaseId)
        : [...prev, releaseId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(null);

    try {
      const payload = {
        name,
        slug,
        city: city || null,
        shortDescription: shortDescription || null,
        biography: biography || null,
        avatarUrl: avatarUrl || null,
        cardBackgroundUrl: cardBackgroundUrl || null,
        cardOverlayOpacity: Number(cardOverlayOpacity),
        heroBackgroundUrl: heroBackgroundUrl || null,
        sortOrder: Number(sortOrder) || 0,
        isPublished,
        isDemo,
        genreIds,
        featuredReleaseIds,
        platformLinks: platformLinks
          .filter((l) => l.url.trim())
          .map((l, idx) => ({
            platform: l.platform,
            label: l.label || null,
            url: l.url.trim(),
            sortOrder: idx,
          })),
        socialLinks: socialLinks
          .filter((l) => l.url.trim())
          .map((l, idx) => ({
            platform: l.platform,
            label: l.label || null,
            url: l.url.trim(),
            sortOrder: idx,
          })),
      };

      const url = isEdit
        ? `/api/admin/artists/${initial!.id}`
        : "/api/admin/artists";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось сохранить артиста.");
        return;
      }

      if (!isEdit && data.artist?.id) {
        router.push(`/admin/artists/${data.artist.id}`);
        router.refresh();
      } else {
        setSavedNotice("Изменения артиста сохранены и опубликованы.");
        router.refresh();
      }
    } catch {
      setError("Сетевая ошибка при сохранении.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/artists"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1A1] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Назад к списку артистов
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
              {isEdit ? "Сохранить изменения" : "Создать артиста"}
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

      {/* Основная информация */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-5">
        <h2 className="text-base font-bold text-[#F2F2F2]">
          Основная информация
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Имя / псевдоним артиста *
            </label>
            <Input
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Например: СЕВЕРНЫЙ ШУМ"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Slug (URL /artists/slug) *
            </label>
            <Input
              required
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(e.target.value.toLowerCase());
              }}
              placeholder="severny-shum"
              className="font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Город / сцена
            </label>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Москва"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Порядок на главной (меньше — выше)
            </label>
            <Input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#D4D4D8]">
            Короткое описание для карточки
          </label>
          <Textarea
            rows={2}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Краткое описание звучания для карточки каталога…"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#D4D4D8]">
            Полная музыкальная биография
          </label>
          <Textarea
            rows={6}
            value={biography}
            onChange={(e) => setBiography(e.target.value)}
            placeholder="История проекта, стиль, ключевые этапы творчества…"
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
            <span>Опубликован на сайте</span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-sm text-[#A1A1A1] cursor-pointer">
            <input
              type="checkbox"
              checked={isDemo}
              onChange={(e) => setIsDemo(e.target.checked)}
              className="h-4 w-4 rounded accent-[#B52A3A]"
            />
            <span>Пометить как демо-профиль</span>
          </label>
        </div>
      </section>

      {/* Изображения и кастомные обои карточки */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-[#F2F2F2]">
            Аватар и индивидуальные обои карточки
          </h2>
          <p className="mt-1 text-xs text-[#A1A1A1]">
            Загрузите аватар, индивидуальный фон для карточки в каталоге и
            настройте степень затемнения для идеальной читаемости текста.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <ImageUploader
            label="Аватар артиста"
            hint="Рекомендуется квадратное изображение (JPEG, PNG, WebP)"
            value={avatarUrl}
            onChange={setAvatarUrl}
            aspect="circle"
          />

          <ImageUploader
            label="Обои карточки (индивидуальный фон)"
            hint="Отображается фоном карточки в каталоге на главной"
            value={cardBackgroundUrl}
            onChange={setCardBackgroundUrl}
            aspect="wide"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 items-center">
          <div className="space-y-4">
            <div className="space-y-2 rounded-xl border border-white/[0.06] bg-[#16161a] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#D4D4D8]">
                  Затемнение фона карточки
                </span>
                <span className="font-mono text-[#B52A3A]">
                  {cardOverlayOpacity}%
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={92}
                value={cardOverlayOpacity}
                onChange={(e) => setCardOverlayOpacity(Number(e.target.value))}
                className="w-full accent-[#B52A3A] cursor-pointer"
              />
            </div>

            <ImageUploader
              label="Фон шапки страницы артиста (необязательно)"
              hint="Если не задан, используется фон карточки"
              value={heroBackgroundUrl}
              onChange={setHeroBackgroundUrl}
              aspect="wide"
            />
          </div>

          {/* Живой мини-предпросмотр карточки */}
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1A1]">
              Предпросмотр карточки
            </p>
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#141416]">
              <div className="relative h-28 overflow-hidden bg-[#1c1c20]">
                {cardBackgroundUrl ? (
                  <>
                    <img
                      src={cardBackgroundUrl}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover object-[center_30%]"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(180deg, rgba(9,9,11,${((cardOverlayOpacity / 100) * 0.34).toFixed(3)}) 0%, rgba(9,9,11,${((cardOverlayOpacity / 100) * 0.1).toFixed(3)}) 48%, rgba(20,20,22,0.35) 78%, #141416 100%)`,
                      }}
                    />
                  </>
                ) : (
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(181,42,58,0.38),transparent_54%),linear-gradient(180deg,#1c1c20_0%,#141416_100%)]" />
                )}
                {city && (
                  <span className="absolute left-3 top-3 rounded bg-black/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F2F2F2]">
                    {city}
                  </span>
                )}
              </div>

              <div className="px-4 pb-4">
                <div className="-mt-7 flex items-end gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#141416] p-[3px] shadow-[0_8px_18px_rgba(0,0,0,0.55)]">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt=""
                        className="h-full w-full rounded-full object-cover ring-2 ring-[#B52A3A]"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center rounded-full bg-[#1b1b1f] text-xs font-bold ring-2 ring-[#B52A3A]">
                        {(name || "UT").slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <p className="truncate pb-1 font-black text-[#F2F2F2]">
                    {name || "Имя артиста"}
                  </p>
                </div>
                <p className="mt-3 line-clamp-2 text-xs text-[#C6C6CC]">
                  {shortDescription ||
                    "Короткое описание артиста. Обои остаются в шапке карточки, аватар лежит поверх них."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Жанры */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-[#F2F2F2]">
          Музыкальные жанры
        </h2>
        <div className="flex flex-wrap gap-2">
          {genres.map((g) => {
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

      {/* Популярные релизы на карточке (при редактировании) */}
      {isEdit && initial?.releases && initial.releases.length > 0 && (
        <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-3">
          <div>
            <h2 className="text-base font-bold text-[#F2F2F2]">
              Популярные релизы (приоритет на карточке)
            </h2>
            <p className="text-xs text-[#A1A1A1]">
              Отмеченные релизы показываются первыми на карточке и в профиле
              артиста.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {initial.releases.map((item) => {
              const checked = featuredReleaseIds.includes(item.release.id);
              return (
                <label
                  key={item.release.id}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors",
                    checked
                      ? "border-[#B52A3A]/60 bg-[#8B1E2D]/20 text-white"
                      : "border-white/10 bg-[#17171b] text-[#C4C4CA]"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFeaturedRelease(item.release.id)}
                    className="h-4 w-4 accent-[#B52A3A]"
                  />
                  <span className="truncate font-medium">
                    {item.release.title}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      )}

      {/* Ссылки на музыкальные площадки */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#F2F2F2]">
            Музыкальные площадки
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

        <div className="space-y-3">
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
                  placeholder="https://music.yandex.ru/artist/..."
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

      {/* Социальные сети */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#F2F2F2]">
            Социальные сети
          </h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              setSocialLinks((prev) => [
                ...prev,
                { platform: "TELEGRAM", label: "", url: "" },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить соцсеть
          </Button>
        </div>

        <div className="space-y-3">
          {socialLinks.map((link, idx) => (
            <div
              key={idx}
              className="grid gap-2 sm:grid-cols-12 items-center rounded-xl border border-white/[0.06] bg-[#17171b] p-3"
            >
              <div className="sm:col-span-3">
                <Select
                  value={link.platform}
                  onChange={(e) => {
                    const next = [...socialLinks];
                    next[idx] = { ...link, platform: e.target.value };
                    setSocialLinks(next);
                  }}
                >
                  {SOCIAL_PLATFORMS.map((p) => (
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
                    const next = [...socialLinks];
                    next[idx] = { ...link, label: e.target.value };
                    setSocialLinks(next);
                  }}
                  placeholder="Подпись (необяз.)"
                />
              </div>
              <div className="sm:col-span-5">
                <Input
                  value={link.url}
                  onChange={(e) => {
                    const next = [...socialLinks];
                    next[idx] = { ...link, url: e.target.value };
                    setSocialLinks(next);
                  }}
                  placeholder="https://t.me/..."
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    setSocialLinks((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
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
              {isEdit ? "Сохранить артиста" : "Создать артиста"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
