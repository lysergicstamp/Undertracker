import {
  ExternalLink,
  Globe,
  Headphones,
  MessageCircle,
  Music2,
  Play,
  Radio,
  Share2,
} from "lucide-react";
import {
  MUSIC_PLATFORM_LABELS,
  SOCIAL_PLATFORM_LABELS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface PlatformLinkItem {
  id?: string;
  platform: string;
  label?: string | null;
  url: string;
}

export function getPlatformDisplayLabel(
  kind: "music" | "social",
  platform: string,
  customLabel?: string | null
) {
  if (customLabel && customLabel.trim()) return customLabel.trim();
  if (kind === "music") {
    return MUSIC_PLATFORM_LABELS[platform] || platform;
  }
  return SOCIAL_PLATFORM_LABELS[platform] || platform;
}

function PlatformIcon({
  kind,
  platform,
  className,
}: {
  kind: "music" | "social";
  platform: string;
  className?: string;
}) {
  if (kind === "music") {
    if (platform === "YOUTUBE_MUSIC") return <Play className={className} />;
    if (platform === "SOUNDCLOUD" || platform === "BANDCAMP") {
      return <Radio className={className} />;
    }
    if (platform === "YANDEX_MUSIC" || platform === "VK_MUSIC") {
      return <Headphones className={className} />;
    }
    return <Music2 className={className} />;
  }
  if (platform === "TELEGRAM") return <MessageCircle className={className} />;
  if (platform === "YOUTUBE") return <Play className={className} />;
  if (platform === "WEBSITE") return <Globe className={className} />;
  return <Share2 className={className} />;
}

export function PlatformPills({
  links,
  kind,
  compact = false,
}: {
  links: PlatformLinkItem[];
  kind: "music" | "social";
  compact?: boolean;
}) {
  if (!links.length) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {links.map((link, idx) => {
        const text = getPlatformDisplayLabel(kind, link.platform, link.label);
        return (
          <a
            key={link.id || `${link.platform}-${idx}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "relative z-10 inline-flex items-center gap-1.5 rounded-lg border transition-all duration-200",
              compact
                ? "border-white/10 bg-black/50 px-2 py-1 text-[11px] text-[#D8D8DC] hover:border-[#B52A3A]/70 hover:bg-[#8B1E2D]/35 hover:text-white"
                : "border-white/12 bg-[#161619] px-3.5 py-2 text-xs font-medium text-[#F2F2F2] hover:border-[#B52A3A] hover:bg-[#8B1E2D]/25"
            )}
          >
            <PlatformIcon
              kind={kind}
              platform={link.platform}
              className={cn(
                compact ? "h-3 w-3 text-[#B52A3A]" : "h-3.5 w-3.5 text-[#B52A3A]"
              )}
            />
            <span>{text}</span>
            {!compact && <ExternalLink className="h-3 w-3 opacity-50" />}
          </a>
        );
      })}
    </div>
  );
}
