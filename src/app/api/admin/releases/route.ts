import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { releaseSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const releases = await prisma.release.findMany({
    orderBy: [{ releaseDate: "desc" }, { sortOrder: "asc" }],
    include: {
      artists: {
        orderBy: [{ role: "asc" }, { sortOrder: "asc" }],
        include: { artist: { select: { id: true, name: true, slug: true } } },
      },
      genres: { include: { genre: true } },
      _count: { select: { tracks: true } },
    },
  });

  return NextResponse.json({ releases });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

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
    const existingSlug = await prisma.release.findUnique({
      where: { slug: data.slug },
    });
    if (existingSlug) {
      return NextResponse.json(
        { error: `Релиз со slug "${data.slug}" уже существует.` },
        { status: 409 }
      );
    }

    // Дедуплицируем артистов по artistId
    const uniqueArtists = Array.from(
      new Map(data.artists.map((a) => [a.artistId, a])).values()
    );

    const release = await prisma.release.create({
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

    revalidatePath("/");
    revalidatePath("/releases");
    revalidatePath(`/releases/${release.slug}`);
    revalidatePath("/genres");

    return NextResponse.json({ release }, { status: 201 });
  } catch (error) {
    console.error("Create release error:", error);
    return NextResponse.json(
      { error: "Не удалось создать релиз." },
      { status: 500 }
    );
  }
}
