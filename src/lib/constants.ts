export const RELEASE_TYPES = [
  { value: "ALBUM", label: "Альбом" },
  { value: "EP", label: "EP" },
  { value: "SINGLE", label: "Сингл" },
  { value: "MIXTAPE", label: "Микстейп" },
  { value: "COMPILATION", label: "Сборник" },
  { value: "LIVE", label: "Live-альбом" },
] as const;

export const RELEASE_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  RELEASE_TYPES.map((t) => [t.value, t.label])
);

export const MUSIC_PLATFORMS = [
  { value: "YANDEX_MUSIC", label: "Яндекс Музыка", short: "ЯМ" },
  { value: "VK_MUSIC", label: "VK Музыка", short: "VK" },
  { value: "SPOTIFY", label: "Spotify", short: "SP" },
  { value: "APPLE_MUSIC", label: "Apple Music", short: "AM" },
  { value: "YOUTUBE_MUSIC", label: "YouTube Music", short: "YT" },
  { value: "SOUNDCLOUD", label: "SoundCloud", short: "SC" },
  { value: "BANDCAMP", label: "Bandcamp", short: "BC" },
  { value: "OTHER", label: "Другая площадка", short: "URL" },
] as const;

export const MUSIC_PLATFORM_LABELS: Record<string, string> = Object.fromEntries(
  MUSIC_PLATFORMS.map((p) => [p.value, p.label])
);

export const SOCIAL_PLATFORMS = [
  { value: "TELEGRAM", label: "Telegram", short: "TG" },
  { value: "VK", label: "ВКонтакте", short: "VK" },
  { value: "YOUTUBE", label: "YouTube", short: "YT" },
  { value: "INSTAGRAM", label: "Instagram", short: "IG" },
  { value: "TIKTOK", label: "TikTok", short: "TT" },
  { value: "WEBSITE", label: "Официальный сайт", short: "WEB" },
  { value: "OTHER", label: "Другая сеть", short: "URL" },
] as const;

export const SOCIAL_PLATFORM_LABELS: Record<string, string> =
  Object.fromEntries(SOCIAL_PLATFORMS.map((p) => [p.value, p.label]));

export const CREDIT_ROLES = [
  { value: "PRODUCER", label: "Продюсер" },
  { value: "COMPOSER", label: "Автор музыки" },
  { value: "LYRICIST", label: "Автор текста" },
  { value: "MIXING", label: "Сведение" },
  { value: "MASTERING", label: "Мастеринг" },
  { value: "COVER_ART", label: "Дизайн обложки" },
  { value: "OTHER", label: "Участник" },
] as const;

export const CREDIT_ROLE_LABELS: Record<string, string> = Object.fromEntries(
  CREDIT_ROLES.map((r) => [r.value, r.label])
);

export const SITE_NAME = "UNDERTRACKER";
export const SITE_DOMAIN = "undertracker.ru";
export const SITE_DESCRIPTION =
  "UNDERTRACKER — независимое музыкальное медиа и каталог русскоязычных артистов, релизов, дискографий и жанров.";
