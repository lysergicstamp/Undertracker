import { NextRequest, NextResponse } from "next/server";
import { queryPublishedArtists } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const query = sp.get("q") || "";
  const genresParam = sp.get("genres") || "";
  const genreSlugs = genresParam
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const sort = (sp.get("sort") || "order") as
    | "order"
    | "name_asc"
    | "name_desc"
    | "newest";
  const page = Number(sp.get("page") || "1") || 1;
  const pageSize = Number(sp.get("pageSize") || "9") || 9;

  const result = await queryPublishedArtists({
    query,
    genreSlugs,
    sort,
    page,
    pageSize,
  });

  return NextResponse.json(result);
}
