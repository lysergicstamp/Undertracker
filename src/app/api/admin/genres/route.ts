import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { genreSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const genres = await prisma.genre.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: { artists: true, releases: true },
      },
    },
  });

  return NextResponse.json({ genres });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = genreSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Ошибка валидации жанра." },
        { status: 400 }
      );
    }

    const existing = await prisma.genre.findFirst({
      where: {
        OR: [{ slug: parsed.data.slug }, { name: parsed.data.name }],
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Жанр с таким названием или slug уже существует." },
        { status: 409 }
      );
    }

    const genre = await prisma.genre.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || null,
        accentColor: parsed.data.accentColor || "#8B1E2D",
        sortOrder: parsed.data.sortOrder,
      },
    });

    revalidatePath("/");
    revalidatePath("/genres");
    revalidatePath("/releases");

    return NextResponse.json({ genre }, { status: 201 });
  } catch (error) {
    console.error("Create genre error:", error);
    return NextResponse.json(
      { error: "Не удалось создать жанр." },
      { status: 500 }
    );
  }
}
