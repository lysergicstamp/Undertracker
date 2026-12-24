import { z } from "zod";
import { isValidSafeUrl } from "./utils";

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || isValidSafeUrl(v), {
    message: "Укажите корректный URL (http://, https:// или /...)",
  });

const requiredUrlSchema = z
  .string()
  .trim()
  .min(1, "Укажите ссылку")
  .refine(isValidSafeUrl, {
    message: "Укажите корректный URL (http:// или https://)",
  });

export const linkItemSchema = z.object({
  platform: z.string().trim().min(1, "Выберите платформу"),
  label: z.string().trim().max(60).optional().nullable(),
  url: requiredUrlSchema,
  sortOrder: z.number().int().min(0).default(0),
});

export const genreSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Название жанра обязательно")
    .max(60, "Максимум 60 символов"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug обязателен")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug может содержать только латиницу, цифры и дефис"),
  description: z.string().trim().max(500).optional().nullable(),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Укажите цвет в формате HEX (#8B1E2D)")
    .optional()
    .nullable(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const artistSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Имя артиста обязательно")
    .max(100, "Максимум 100 символов"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug обязателен")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug может содержать только латиницу, цифры и дефис"),
  city: z.string().trim().max(80).optional().nullable(),
  shortDescription: z.string().trim().max(260).optional().nullable(),
  biography: z.string().trim().max(10000).optional().nullable(),
  avatarUrl: optionalUrlSchema,
  cardBackgroundUrl: optionalUrlSchema,
  cardOverlayOpacity: z.coerce.number().int().min(0).max(95).default(68),
  heroBackgroundUrl: optionalUrlSchema,
  sortOrder: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
  isDemo: z.boolean().default(false),
  genreIds: z.array(z.string().min(1)).default([]),
  featuredReleaseIds: z.array(z.string().min(1)).default([]),
  platformLinks: z.array(linkItemSchema).default([]),
  socialLinks: z.array(linkItemSchema).default([]),
});

export const trackInputSchema = z.object({
  number: z.coerce.number().int().min(1).max(999),
  title: z.string().trim().min(1, "Название трека обязательно").max(160),
  duration: z.string().trim().max(16).optional().nullable(),
  featuringText: z.string().trim().max(160).optional().nullable(),
  isExplicit: z.boolean().default(false),
});

export const creditInputSchema = z.object({
  role: z.string().trim().min(1),
  customRole: z.string().trim().max(60).optional().nullable(),
  personName: z.string().trim().min(1, "Укажите имя участника").max(120),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const externalLinkInputSchema = z.object({
  label: z.string().trim().min(1, "Укажите название ссылки").max(80),
  url: requiredUrlSchema,
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const releaseArtistInputSchema = z.object({
  artistId: z.string().min(1),
  role: z.enum(["PRIMARY", "FEATURED"]).default("PRIMARY"),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const releaseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Название релиза обязательно")
    .max(140, "Максимум 140 символов"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug обязателен")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug может содержать только латиницу, цифры и дефис"),
  type: z.enum(["SINGLE", "EP", "ALBUM", "MIXTAPE", "COMPILATION", "LIVE"]),
  coverUrl: optionalUrlSchema,
  releaseDate: z
    .string()
    .trim()
    .min(1, "Укажите дату релиза")
    .refine((v) => !Number.isNaN(new Date(v).getTime()), "Некорректная дата"),
  description: z.string().trim().max(10000).optional().nullable(),
  labelName: z.string().trim().max(120).optional().nullable(),
  extraMetadata: z.string().trim().max(4000).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  isDemo: z.boolean().default(false),
  artists: z
    .array(releaseArtistInputSchema)
    .min(1, "Выберите хотя бы одного исполнителя"),
  genreIds: z.array(z.string().min(1)).default([]),
  tracks: z.array(trackInputSchema).default([]),
  credits: z.array(creditInputSchema).default([]),
  platformLinks: z.array(linkItemSchema).default([]),
  externalLinks: z.array(externalLinkInputSchema).default([]),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Введите корректный email"),
  password: z.string().min(1, "Введите пароль"),
});
