import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { storeValidatedImage } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Файл изображения не передан." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const stored = await storeValidatedImage(buffer, file.name || "upload");
    return NextResponse.json(stored, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Не удалось загрузить изображение.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
