import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() || "";
  if (q.length < 1) {
    return NextResponse.json({ artists: [], releases: [], genres: [] });
  }

  const qLower = q.toLocaleLowerCase("ru-RU");

  const [allArtists, allReleases, allGenres] = await Promise.all([
    prisma.artist.findMany({
      where: { isPublished: true },
      select: {
        id: true,
        name: true,
        slug: true,
        shortDescription: true,
        avatarUrl: true,
        city: true,
        genres: { include: { genre: { select: { name: true, slug: true } } } },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.release.findMany({
      where: { isPublished: true },
      select: {
        id: true,
        title: true,
        slug: true,
        type: true,
        coverUrl: true,
        releaseDate: true,
        artists: {
          orderBy: [{ role: "asc" }, { sortOrder: "asc" }],
          include: { artist: { select: { name: true, slug: true } } },
        },
      },
      orderBy: [{ releaseDate: "desc" }],
    }),
    prisma.genre.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
      },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const artists = allArtists
    .filter((a) =>
      [a.name, a.shortDescription, a.city, ...a.genres.map((g) => g.genre.name)]
        .filter(Boolean)
        .some((f) => f!.toLocaleLowerCase("ru-RU").includes(qLower))
    )
    .slice(0, 6);

  const releases = allReleases
    .filter((r) =>
      [r.title, ...r.artists.map((a) => a.artist.name)]
        .filter(Boolean)
        .some((f) => f!.toLocaleLowerCase("ru-RU").includes(qLower))
    )
    .slice(0, 6);

  const genres = allGenres
    .filter((g) => g.name.toLocaleLowerCase("ru-RU").includes(qLower))
    .slice(0, 5);

  return NextResponse.json({ artists, releases, genres });
}
