import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { genreSchema } from "@/lib/validators";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = genreSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Ошибка валидации жанра." },
        { status: 400 }
      );
    }

    const conflict = await prisma.genre.findFirst({
      where: {
        id: { not: id },
        OR: [{ slug: parsed.data.slug }, { name: parsed.data.name }],
      },
    });
    if (conflict) {
      return NextResponse.json(
        { error: "Другой жанр уже использует это название или slug." },
        { status: 409 }
      );
    }

    const genre = await prisma.genre.update({
      where: { id },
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
    revalidatePath(`/genres/${genre.slug}`);
    revalidatePath("/releases");

    return NextResponse.json({ genre });
  } catch (error) {
    console.error("Update genre error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить жанр." },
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
    const existing = await prisma.genre.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Жанр не найден." }, { status: 404 });
    }

    // Связи ArtistGenre и ReleaseGenre удаляются каскадно без повреждения артистов и релизов
    await prisma.genre.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/genres");
    revalidatePath(`/genres/${existing.slug}`);
    revalidatePath("/releases");

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete genre error:", error);
    return NextResponse.json(
      { error: "Не удалось удалить жанр." },
      { status: 500 }
    );
  }
}
