import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { artistSchema } from "@/lib/validators";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const artist = await prisma.artist.findUnique({
    where: { id },
    include: {
      genres: { include: { genre: true } },
      socialLinks: { orderBy: { sortOrder: "asc" } },
      platformLinks: { orderBy: { sortOrder: "asc" } },
      releases: {
        include: {
          release: {
            select: { id: true, title: true, slug: true, type: true, coverUrl: true },
          },
        },
        orderBy: { release: { releaseDate: "desc" } },
      },
    },
  });

  if (!artist) {
    return NextResponse.json({ error: "Артист не найден." }, { status: 404 });
  }

  return NextResponse.json({ artist });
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
    const parsed = artistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Ошибка валидации артиста." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const existing = await prisma.artist.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Артист не найден." }, { status: 404 });
    }

    const conflict = await prisma.artist.findFirst({
      where: { slug: data.slug, id: { not: id } },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `Другой артист уже использует slug "${data.slug}".` },
        { status: 409 }
      );
    }

    const artist = await prisma.$transaction(async (tx) => {
      await tx.artistGenre.deleteMany({ where: { artistId: id } });
      await tx.musicPlatformLink.deleteMany({ where: { artistId: id } });
      await tx.socialLink.deleteMany({ where: { artistId: id } });

      // Обновляем статус популярных релизов на карточке артиста
      await tx.releaseArtist.updateMany({
        where: { artistId: id },
        data: { isFeaturedOnCard: false },
      });
      if (data.featuredReleaseIds.length > 0) {
        await tx.releaseArtist.updateMany({
          where: {
            artistId: id,
            releaseId: { in: data.featuredReleaseIds },
          },
          data: { isFeaturedOnCard: true },
        });
      }

      return tx.artist.update({
        where: { id },
        data: {
          name: data.name,
          slug: data.slug,
          city: data.city || null,
          shortDescription: data.shortDescription || null,
          biography: data.biography || null,
          avatarUrl: data.avatarUrl || null,
          cardBackgroundUrl: data.cardBackgroundUrl || null,
          cardOverlayOpacity: data.cardOverlayOpacity,
          heroBackgroundUrl: data.heroBackgroundUrl || null,
          sortOrder: data.sortOrder,
          isPublished: data.isPublished,
          isDemo: data.isDemo,
          genres: {
            create: data.genreIds.map((genreId) => ({ genreId })),
          },
          platformLinks: {
            create: data.platformLinks.map((link, idx) => ({
              platform: link.platform,
              label: link.label || null,
              url: link.url,
              sortOrder: link.sortOrder ?? idx,
            })),
          },
          socialLinks: {
            create: data.socialLinks.map((link, idx) => ({
              platform: link.platform,
              label: link.label || null,
              url: link.url,
              sortOrder: link.sortOrder ?? idx,
            })),
          },
        },
        include: {
          genres: { include: { genre: true } },
          platformLinks: true,
          socialLinks: true,
        },
      });
    });

    revalidatePath("/");
    revalidatePath("/genres");
    revalidatePath("/releases");
    revalidatePath(`/artists/${existing.slug}`);
    revalidatePath(`/artists/${artist.slug}`);

    return NextResponse.json({ artist });
  } catch (error) {
    console.error("Update artist error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить данные артиста." },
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
    const existing = await prisma.artist.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Артист не найден." }, { status: 404 });
    }

    await prisma.artist.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/genres");
    revalidatePath("/releases");
    revalidatePath(`/artists/${existing.slug}`);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete artist error:", error);
    return NextResponse.json(
      { error: "Не удалось удалить артиста." },
      { status: 500 }
    );
  }
}
