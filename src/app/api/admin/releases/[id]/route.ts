import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { releaseSchema } from "@/lib/validators";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const release = await prisma.release.findUnique({
    where: { id },
    include: {
      artists: {
        orderBy: [{ role: "asc" }, { sortOrder: "asc" }],
        include: { artist: { select: { id: true, name: true, slug: true } } },
      },
      genres: { include: { genre: true } },
      tracks: { orderBy: { number: "asc" } },
      credits: { orderBy: { sortOrder: "asc" } },
      platformLinks: { orderBy: { sortOrder: "asc" } },
      externalLinks: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!release) {
    return NextResponse.json({ error: "Релиз не найден." }, { status: 404 });
  }

  return NextResponse.json({ release });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = releaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Ошибка валидации релиза." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const existing = await prisma.release.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Релиз не найден." }, { status: 404 });
    }

    const conflict = await prisma.release.findFirst({
      where: { slug: data.slug, id: { not: id } },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `Другой релиз уже использует slug "${data.slug}".` },
        { status: 409 }
      );
    }

    const uniqueArtists = Array.from(
      new Map(data.artists.map((a) => [a.artistId, a])).values()
    );

    const existingFeaturedRows = await prisma.releaseArtist.findMany({
      where: { releaseId: id, isFeaturedOnCard: true },
      select: { artistId: true },
    });
    const featuredArtistIds = new Set(
      existingFeaturedRows.map((r) => r.artistId)
    );

    const release = await prisma.$transaction(async (tx) => {
      await tx.releaseArtist.deleteMany({ where: { releaseId: id } });
      await tx.releaseGenre.deleteMany({ where: { releaseId: id } });
      await tx.track.deleteMany({ where: { releaseId: id } });
      await tx.releaseCredit.deleteMany({ where: { releaseId: id } });
      await tx.musicPlatformLink.deleteMany({ where: { releaseId: id } });
      await tx.releaseExternalLink.deleteMany({ where: { releaseId: id } });

      return tx.release.update({
        where: { id },
        data: {
          title: data.title,
          slug: data.slug,
          type: data.type,
          coverUrl: data.coverUrl || null,
          releaseDate: new Date(data.releaseDate),
          description: data.description || null,
          labelName: data.labelName || null,
          extraMetadata: data.extraMetadata || null,
          sortOrder: data.sortOrder,
          isFeatured: data.isFeatured,
          isPublished: data.isPublished,
          isDemo: data.isDemo,
          artists: {
            create: uniqueArtists.map((a, idx) => ({
              artistId: a.artistId,
              role: a.role,
              isFeaturedOnCard: featuredArtistIds.has(a.artistId),
              sortOrder: a.sortOrder ?? idx,
            })),
          },
          genres: {
            create: data.genreIds.map((genreId) => ({ genreId })),
          },
          tracks: {
            create: data.tracks.map((t, idx) => ({
              number: t.number || idx + 1,
              title: t.title,
              duration: t.duration || null,
              featuringText: t.featuringText || null,
              isExplicit: t.isExplicit,
            })),
          },
          credits: {
            create: data.credits.map((c, idx) => ({
              role: c.role,
              customRole: c.customRole || null,
              personName: c.personName,
              sortOrder: c.sortOrder ?? idx,
            })),
          },
          platformLinks: {
            create: data.platformLinks.map((l, idx) => ({
              platform: l.platform,
              label: l.label || null,
              url: l.url,
              sortOrder: l.sortOrder ?? idx,
            })),
          },
          externalLinks: {
            create: data.externalLinks.map((l, idx) => ({
              label: l.label,
              url: l.url,
              sortOrder: l.sortOrder ?? idx,
            })),
          },
        },
      });
    });

    revalidatePath("/");
    revalidatePath("/releases");
    revalidatePath(`/releases/${existing.slug}`);
    revalidatePath(`/releases/${release.slug}`);
    revalidatePath("/genres");

    return NextResponse.json({ release });
  } catch (error) {
    console.error("Update release error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить релиз." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const existing = await prisma.release.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Релиз не найден." }, { status: 404 });
    }

    await prisma.release.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/releases");
    revalidatePath(`/releases/${existing.slug}`);
    revalidatePath("/genres");

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete release error:", error);
    return NextResponse.json(
      { error: "Не удалось удалить релиз." },
      { status: 500 }
    );
  }
}
