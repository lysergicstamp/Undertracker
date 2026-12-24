import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import crypto from "crypto";
import { prisma } from "./prisma";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 МБ

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

interface DetectedImageType {
  mimeType: string;
  extension: string;
}

/**
 * Проверяет реальную сигнатуру (magic bytes) файла, чтобы исключить загрузку
 * исполняемых файлов, HTML, скриптов или поддельных расширений.
 */
export function detectImageByMagicBytes(
  buffer: Buffer
): DetectedImageType | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: "image/png", extension: "png" };
  }

  // GIF: GIF87a или GIF89a
  const header6 = buffer.subarray(0, 6).toString("ascii");
  if (header6 === "GIF87a" || header6 === "GIF89a") {
    return { mimeType: "image/gif", extension: "gif" };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mimeType: "image/webp", extension: "webp" };
  }

  // AVIF: ....ftypavif или ....ftypavis
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buffer.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") {
      return { mimeType: "image/avif", extension: "avif" };
    }
  }

  return null;
}

export interface StoredImageResult {
  id: string;
  url: string;
  mimeType: string;
  size: number;
  driver: "s3" | "database";
}

function isS3Configured(): boolean {
  return (
    process.env.STORAGE_DRIVER === "s3" &&
    Boolean(
      process.env.S3_BUCKET &&
        process.env.S3_ACCESS_KEY_ID &&
        process.env.S3_SECRET_ACCESS_KEY
    )
  );
}

export async function storeValidatedImage(
  buffer: Buffer,
  originalFilename: string
): Promise<StoredImageResult> {
  if (buffer.length === 0) {
    throw new Error("Файл пустой.");
  }
  if (buffer.length > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("Размер изображения превышает допустимый лимит 5 МБ.");
  }

  const detected = detectImageByMagicBytes(buffer);
  if (!detected || !ALLOWED_IMAGE_MIME_TYPES.has(detected.mimeType)) {
    throw new Error(
      "Недопустимый формат файла. Разрешены только JPEG, PNG, WebP, GIF и AVIF."
    );
  }

  const safeBaseName = originalFilename
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.[^.]+$/, "")
    .slice(0, 48);
  const uniqueName = `${safeBaseName || "image"}-${crypto.randomUUID()}.${detected.extension}`;

  if (isS3Configured()) {
    const bucket = process.env.S3_BUCKET!;
    const region = process.env.S3_REGION || "us-east-1";
    const endpoint = process.env.S3_ENDPOINT;
    const key = `undertracker/${uniqueName}`;

    const client = new S3Client({
      region,
      ...(endpoint ? { endpoint, forcePathStyle: true } : {}),
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
    });

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: detected.mimeType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );

    const publicBase =
      process.env.S3_PUBLIC_BASE_URL?.replace(/\/+$/, "") ||
      (endpoint
        ? `${endpoint.replace(/\/+$/, "")}/${bucket}`
        : `https://${bucket}.s3.${region}.amazonaws.com`);

    return {
      id: uniqueName,
      url: `${publicBase}/${key}`,
      mimeType: detected.mimeType,
      size: buffer.length,
      driver: "s3",
    };
  }

  const asset = await prisma.mediaAsset.create({
    data: {
      filename: uniqueName,
      mimeType: detected.mimeType,
      size: buffer.length,
      data: Uint8Array.from(buffer),
    },
    select: { id: true, mimeType: true, size: true },
  });

  return {
    id: asset.id,
    url: `/api/media/${asset.id}`,
    mimeType: asset.mimeType,
    size: asset.size,
    driver: "database",
  };
}
