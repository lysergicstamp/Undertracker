"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Trash2, UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/primitives";

const ALLOWED_CLIENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_CLIENT_BYTES = 5 * 1024 * 1024;

export function ImageUploader({
  label,
  hint,
  value,
  onChange,
  aspect = "square",
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (url: string) => void;
  aspect?: "square" | "wide" | "circle";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUrlField, setShowUrlField] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!ALLOWED_CLIENT_TYPES.has(file.type)) {
      setError("Недопустимый формат. Используйте JPEG, PNG, WebP, GIF или AVIF.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_CLIENT_BYTES) {
      setError("Размер файла превышает 5 МБ.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка загрузки изображения.");
        return;
      }
      onChange(data.url);
    } catch {
      setError("Сетевая ошибка при загрузке файла.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-[#F2F2F2]">{label}</p>
          {hint && <p className="mt-0.5 text-xs text-[#8E8E96]">{hint}</p>}
        </div>
        <button
          type="button"
          onClick={() => setShowUrlField((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[11px] text-[#A1A1A1] hover:text-white cursor-pointer"
        >
          <Link2 className="h-3 w-3" />
          URL
        </button>
      </div>

      {/* Предпросмотр */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div
          className={cn(
            "relative shrink-0 overflow-hidden border border-white/10 bg-[#19191d] flex items-center justify-center",
            aspect === "wide"
              ? "h-28 w-48 rounded-xl"
              : aspect === "circle"
                ? "h-24 w-24 rounded-full"
                : "h-24 w-24 rounded-xl"
          )}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus className="h-6 w-6 text-[#686870]" />
          )}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <Loader2 className="h-5 w-5 animate-spin text-[#B52A3A]" />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#B52A3A]/50 bg-[#8B1E2D]/25 px-3.5 py-2 text-xs font-semibold text-[#F2F2F2] transition-colors hover:bg-[#8B1E2D]/45 disabled:opacity-50 cursor-pointer"
          >
            <UploadCloud className="h-4 w-4 text-[#B52A3A]" />
            <span>{value ? "Заменить файл" : "Загрузить изображение"}</span>
          </button>

          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#18181b] px-3 py-2 text-xs text-[#D4D4D8] hover:border-red-700/50 hover:text-red-300 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Удалить</span>
            </button>
          )}
        </div>
      </div>

      {showUrlField && (
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... или /api/media/..."
          className="text-xs"
        />
      )}

      {error && (
        <p className="rounded-lg border border-red-900/40 bg-red-950/30 px-3 py-2 text-xs text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}
