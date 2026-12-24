import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { artistSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const artists = await prisma.artist.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: {
      genres: { include: { genre: true } },
      socialLinks: { orderBy: { sortOrder: "asc" } },
      platformLinks: { orderBy: { sortOrder: "asc" } },
      releases: {
        include: {
          release: {
            select: { id: true, title: true, slug: true, type: true },
          },
        },
      },
    },
  });

  return NextResponse.json({ artists });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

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
    const existingSlug = await prisma.artist.findUnique({
      where: { slug: data.slug },
    });
    if (existingSlug) {
      return NextResponse.json(
        { error: `Артист со slug "${data.slug}" уже существует.` },
        { status: 409 }
      );
    }

    const artist = await prisma.artist.create({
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

    revalidatePath("/");
    revalidatePath("/genres");
    revalidatePath(`/artists/${artist.slug}`);

    return NextResponse.json({ artist }, { status: 201 });
  } catch (error) {
    console.error("Create artist error:", error);
    return NextResponse.json(
      { error: "Не удалось создать артиста." },
      { status: 500 }
    );
  }
}
