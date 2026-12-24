import { NextRequest, NextResponse } from "next/server";
import { queryPublishedReleases } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const query = sp.get("q") || "";
  const genresParam = sp.get("genres") || "";
  const genreSlugs = genresParam
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const type = sp.get("type") || "ALL";
  const sort = (sp.get("sort") || "date_desc") as
    | "date_desc"
    | "date_asc"
    | "title_asc";
  const page = Number(sp.get("page") || "1") || 1;
  const pageSize = Number(sp.get("pageSize") || "12") || 12;

  const result = await queryPublishedReleases({
    query,
    genreSlugs,
    type,
    sort,
    page,
    pageSize,
  });

  return NextResponse.json(result);
}
