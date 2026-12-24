"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import { slugify } from "@/lib/utils";

interface GenreRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  accentColor: string | null;
  sortOrder: number;
  _count: { artists: number; releases: number };
}

export function GenresManager({ initialGenres }: { initialGenres: GenreRow[] }) {
  const router = useRouter();
  const [genres, setGenres] = useState<GenreRow[]>(initialGenres);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [accentColor, setAccentColor] = useState("#8B1E2D");
  const [sortOrder, setSortOrder] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setSlugEdited(false);
    setDescription("");
    setAccentColor("#8B1E2D");
    setSortOrder(genres.length + 1);
    setError(null);
  };

  const startEdit = (g: GenreRow) => {
    setEditingId(g.id);
    setName(g.name);
    setSlug(g.slug);
    setSlugEdited(true);
    setDescription(g.description || "");
    setAccentColor(g.accentColor || "#8B1E2D");
    setSortOrder(g.sortOrder);
    setError(null);
    setSuccess(null);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugEdited) {
      setSlug(slugify(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const payload = {
        name,
        slug,
        description: description || null,
        accentColor: accentColor || "#8B1E2D",
        sortOrder: Number(sortOrder) || 0,
      };

      const url = editingId
        ? `/api/admin/genres/${editingId}`
        : "/api/admin/genres";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось сохранить жанр.");
        return;
      }

      const listRes = await fetch("/api/admin/genres");
      if (listRes.ok) {
        const listData = await listRes.json();
        setGenres(listData.genres || []);
      }

      setSuccess(editingId ? "Жанр обновлён." : "Новый жанр добавлен.");
      resetForm();
      router.refresh();
    } catch {
      setError("Сетевая ошибка при сохранении.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (g: GenreRow) => {
    const confirmed = window.confirm(
      `Удалить жанр «${g.name}»? Связанные артисты и релизы сохранятся, но отметка этого жанра будет снята.`
    );
    if (!confirmed) return;

    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/genres/${g.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка при удалении жанра.");
        return;
      }
      setGenres((prev) => prev.filter((item) => item.id !== g.id));
      if (editingId === g.id) resetForm();
      setSuccess(`Жанр «${g.name}» удалён.`);
      router.refresh();
    } catch {
      setError("Сетевая ошибка при удалении жанра.");
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Форма создания / редактирования */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 space-y-4 sticky top-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#F2F2F2]">
              {editingId ? "Редактировать жанр" : "Добавить жанр"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs text-[#A1A1A1] hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Отмена
              </button>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-red-800/50 bg-red-950/35 px-3.5 py-2.5 text-xs text-red-200">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/35 px-3.5 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
              <Check className="h-3.5 w-3.5" />
              {success}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Название жанра *
            </label>
            <Input
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Например: Пост-панк"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Slug (URL-адрес) *
            </label>
            <Input
              required
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(e.target.value.toLowerCase());
              }}
              placeholder="post-punk"
              className="font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D4D4D8]">
              Описание жанра
            </label>
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Краткое описание звучания и особенностей направления…"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D4D4D8]">
                Акцентный цвет
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-10 w-12 rounded-lg border border-white/10 bg-[#121212] p-1 cursor-pointer"
                />
                <Input
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D4D4D8]">
                Порядок
              </label>
              <Input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </div>
          </div>

          <Button type="submit" disabled={saving} className="w-full">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Сохранение…
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                {editingId ? "Сохранить изменения" : "Создать жанр"}
              </>
            )}
          </Button>
        </form>
      </div>

      {/* Список жанров */}
      <div className="lg:col-span-7 space-y-3">
        {genres.map((g) => (
          <div
            key={g.id}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-white/[0.08] bg-[#121215] p-4"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: g.accentColor || "#8B1E2D" }}
                />
                <h3 className="font-bold text-[#F2F2F2]">{g.name}</h3>
                <span className="font-mono text-xs text-[#7E7E86]">
                  /genres/{g.slug}
                </span>
              </div>
              {g.description && (
                <p className="line-clamp-2 text-xs text-[#A1A1A1]">
                  {g.description}
                </p>
              )}
              <p className="font-mono text-[11px] text-[#8E8E96]">
                Артистов: {g._count.artists} • Релизов: {g._count.releases} •
                Порядок: {g.sortOrder}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => startEdit(g)}
              >
                <Pencil className="h-3.5 w-3.5" />
                Изменить
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => handleDelete(g)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
