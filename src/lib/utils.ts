import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CYRILLIC_MAP: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

/**
 * Преобразует строку (включая кириллицу) в безопасный URL-slug.
 */
export function slugify(input: string): string {
  const lower = input.trim().toLowerCase();
  let transliterated = "";
  for (const ch of lower) {
    transliterated += CYRILLIC_MAP[ch] ?? ch;
  }
  return transliterated
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDateRu(date: Date | string): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function formatYear(date: Date | string): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return "";
  return String(parsed.getFullYear());
}

export interface ExtraMetadataItem {
  key: string;
  value: string;
}

export function parseExtraMetadata(raw?: string | null): ExtraMetadataItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (item): item is ExtraMetadataItem =>
            Boolean(item) &&
            typeof item.key === "string" &&
            typeof item.value === "string" &&
            item.key.trim().length > 0 &&
            item.value.trim().length > 0
        )
        .map((item) => ({ key: item.key.trim(), value: item.value.trim() }));
    }
    if (parsed && typeof parsed === "object") {
      return Object.entries(parsed)
        .filter(([, v]) => typeof v === "string" && v.trim().length > 0)
        .map(([k, v]) => ({ key: k, value: String(v) }));
    }
    return [];
  } catch {
    return [];
  }
}

export function isValidSafeUrl(url: string): boolean {
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function pluralizeRu(
  count: number,
  one: string,
  few: string,
  many: string
): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} ${few}`;
  }
  return `${count} ${many}`;
}
