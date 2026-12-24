import { notFound, redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { ArtistForm } from "@/components/admin/ArtistForm";

export const dynamic = "force-dynamic";

export default async function EditArtistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const { id } = await params;
  const [artist, genres] = await Promise.all([
    prisma.artist.findUnique({
      where: { id },
      include: {
        genres: true,
        platformLinks: { orderBy: { sortOrder: "asc" } },
        socialLinks: { orderBy: { sortOrder: "asc" } },
        releases: {
          orderBy: { release: { releaseDate: "desc" } },
          include: {
            release: {
              select: { id: true, title: true, slug: true, type: true },
            },
          },
        },
      },
    }),
    prisma.genre.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true },
    }),
  ]);

  if (!artist) notFound();

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <div className="space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B52A3A]">
            Редактирование профиля
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#F2F2F2]">
            {artist.name}
          </h1>
        </div>

        <ArtistForm
          genres={genres}
          initial={{
            id: artist.id,
            name: artist.name,
            slug: artist.slug,
            city: artist.city || "",
            shortDescription: artist.shortDescription || "",
            biography: artist.biography || "",
            avatarUrl: artist.avatarUrl || "",
            cardBackgroundUrl: artist.cardBackgroundUrl || "",
            cardOverlayOpacity: artist.cardOverlayOpacity,
            heroBackgroundUrl: artist.heroBackgroundUrl || "",
            sortOrder: artist.sortOrder,
            isPublished: artist.isPublished,
            isDemo: artist.isDemo,
            genreIds: artist.genres.map((g) => g.genreId),
            featuredReleaseIds: artist.releases
              .filter((r) => r.isFeaturedOnCard)
              .map((r) => r.releaseId),
            platformLinks: artist.platformLinks.map((l) => ({
              platform: l.platform,
              label: l.label || "",
              url: l.url,
            })),
            socialLinks: artist.socialLinks.map((l) => ({
              platform: l.platform,
              label: l.label || "",
              url: l.url,
            })),
            releases: artist.releases,
          }}
        />
      </div>
    </AdminShell>
  );
}
