import { notFound, redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { ReleaseForm, type ReleaseFormInitialData } from "@/components/admin/ReleaseForm";

export const dynamic = "force-dynamic";

export default async function EditReleasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const { id } = await params;
  const [release, artists, genres] = await Promise.all([
    prisma.release.findUnique({
      where: { id },
      include: {
        artists: { orderBy: [{ role: "asc" }, { sortOrder: "asc" }] },
        genres: true,
        tracks: { orderBy: { number: "asc" } },
        credits: { orderBy: { sortOrder: "asc" } },
        platformLinks: { orderBy: { sortOrder: "asc" } },
        externalLinks: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.artist.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.genre.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
  ]);

  if (!release) notFound();

  const initial: ReleaseFormInitialData = {
    id: release.id,
    title: release.title,
    slug: release.slug,
    type: release.type as ReleaseFormInitialData["type"],
    coverUrl: release.coverUrl || "",
    releaseDate: release.releaseDate.toISOString().slice(0, 10),
    description: release.description || "",
    labelName: release.labelName || "",
    extraMetadata: release.extraMetadata,
    sortOrder: release.sortOrder,
    isFeatured: release.isFeatured,
    isPublished: release.isPublished,
    isDemo: release.isDemo,
    artists: release.artists.map((a) => ({
      artistId: a.artistId,
      role: a.role as "PRIMARY" | "FEATURED",
    })),
    genreIds: release.genres.map((g) => g.genreId),
    tracks: release.tracks.map((t) => ({
      number: t.number,
      title: t.title,
      duration: t.duration || "",
      featuringText: t.featuringText || "",
      isExplicit: t.isExplicit,
    })),
    credits: release.credits.map((c) => ({
      role: c.role,
      customRole: c.customRole || "",
      personName: c.personName,
    })),
    platformLinks: release.platformLinks.map((l) => ({
      platform: l.platform,
      label: l.label || "",
      url: l.url,
    })),
    externalLinks: release.externalLinks.map((l) => ({
      label: l.label,
      url: l.url,
    })),
  };

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <div className="space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B52A3A]">
            Редактирование релиза
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#F2F2F2]">
            {release.title}
          </h1>
        </div>
        <ReleaseForm
          initial={initial}
          allArtists={artists}
          allGenres={genres}
        />
      </div>
    </AdminShell>
  );
}
