import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export const artistCardInclude = {
  genres: {
    include: { genre: true },
    orderBy: { genre: { sortOrder: "asc" } },
  },
  socialLinks: {
    orderBy: { sortOrder: "asc" },
  },
  platformLinks: {
    orderBy: { sortOrder: "asc" },
  },
  releases: {
    where: { release: { isPublished: true } },
    orderBy: [
      { isFeaturedOnCard: "desc" },
      { release: { releaseDate: "desc" } },
    ],
    include: {
      release: {
        select: {
          id: true,
          title: true,
          slug: true,
          type: true,
          coverUrl: true,
          releaseDate: true,
        },
      },
    },
  },
} satisfies Prisma.ArtistInclude;

export type ArtistWithCardData = Prisma.ArtistGetPayload<{
  include: typeof artistCardInclude;
}>;

export const releaseCardInclude = {
  artists: {
    orderBy: [{ role: "asc" }, { sortOrder: "asc" }],
    include: {
      artist: {
        select: {
          id: true,
          name: true,
          slug: true,
          avatarUrl: true,
        },
      },
    },
  },
  genres: {
    include: { genre: true },
    orderBy: { genre: { sortOrder: "asc" } },
  },
  _count: {
    select: { tracks: true },
  },
} satisfies Prisma.ReleaseInclude;

export type ReleaseWithCardData = Prisma.ReleaseGetPayload<{
  include: typeof releaseCardInclude;
}>;

export async function getAllGenresWithCounts() {
  const genres = await prisma.genre.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: {
          artists: {
            where: { artist: { isPublished: true } },
          },
          releases: {
            where: { release: { isPublished: true } },
          },
        },
      },
    },
  });
  return genres;
}

export interface ArtistCatalogParams {
  query?: string;
  genreSlugs?: string[];
  sort?: "order" | "name_asc" | "name_desc" | "newest";
  page?: number;
  pageSize?: number;
}

export async function queryPublishedArtists(params: ArtistCatalogParams) {
  const query = params.query?.trim() || "";
  const genreSlugs = (params.genreSlugs || []).filter(Boolean);
  const sort = params.sort || "order";
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(48, Math.max(1, params.pageSize || 9));

  const where: Prisma.ArtistWhereInput = {
    isPublished: true,
    ...(genreSlugs.length > 0
      ? {
          genres: {
            some: {
              genre: {
                slug: { in: genreSlugs },
              },
            },
          },
        }
      : {}),
  };

  const orderBy: Prisma.ArtistOrderByWithRelationInput[] =
    sort === "name_asc"
      ? [{ name: "asc" }]
      : sort === "name_desc"
        ? [{ name: "desc" }]
        : sort === "newest"
          ? [{ createdAt: "desc" }]
          : [{ sortOrder: "asc" }, { createdAt: "desc" }];

  if (query) {
    const qLower = query.toLocaleLowerCase("ru-RU");
    const allCandidates = await prisma.artist.findMany({
      where,
      include: artistCardInclude,
      orderBy,
    });
    const filtered = allCandidates.filter((a) =>
      [a.name, a.shortDescription, a.city]
        .filter(Boolean)
        .some((field) => field!.toLocaleLowerCase("ru-RU").includes(qLower))
    );
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const items = filtered.slice((page - 1) * pageSize, page * pageSize);
    return { items, total, page, pageSize, totalPages };
  }

  const [total, items] = await Promise.all([
    prisma.artist.count({ where }),
    prisma.artist.findMany({
      where,
      include: artistCardInclude,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export interface ReleaseCatalogParams {
  query?: string;
  genreSlugs?: string[];
  type?: string;
  sort?: "date_desc" | "date_asc" | "title_asc";
  page?: number;
  pageSize?: number;
}

export async function queryPublishedReleases(params: ReleaseCatalogParams) {
  const query = params.query?.trim() || "";
  const genreSlugs = (params.genreSlugs || []).filter(Boolean);
  const type = params.type && params.type !== "ALL" ? params.type : undefined;
  const sort = params.sort || "date_desc";
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(48, Math.max(1, params.pageSize || 12));

  const where: Prisma.ReleaseWhereInput = {
    isPublished: true,
    ...(type ? { type } : {}),
    ...(genreSlugs.length > 0
      ? {
          genres: {
            some: {
              genre: {
                slug: { in: genreSlugs },
              },
            },
          },
        }
      : {}),
  };

  const orderBy: Prisma.ReleaseOrderByWithRelationInput[] =
    sort === "date_asc"
      ? [{ releaseDate: "asc" }]
      : sort === "title_asc"
        ? [{ title: "asc" }]
        : [{ releaseDate: "desc" }, { sortOrder: "asc" }];

  if (query) {
    const qLower = query.toLocaleLowerCase("ru-RU");
    const allCandidates = await prisma.release.findMany({
      where,
      include: releaseCardInclude,
      orderBy,
    });
    const filtered = allCandidates.filter((r) => {
      const textFields = [
        r.title,
        r.labelName,
        ...r.artists.map((a) => a.artist.name),
      ].filter(Boolean);
      return textFields.some((f) =>
        f!.toLocaleLowerCase("ru-RU").includes(qLower)
      );
    });
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const items = filtered.slice((page - 1) * pageSize, page * pageSize);
    return { items, total, page, pageSize, totalPages };
  }

  const [total, items] = await Promise.all([
    prisma.release.count({ where }),
    prisma.release.findMany({
      where,
      include: releaseCardInclude,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPublishedArtistBySlug(slug: string) {
  return prisma.artist.findFirst({
    where: { slug, isPublished: true },
    include: {
      genres: {
        include: { genre: true },
        orderBy: { genre: { sortOrder: "asc" } },
      },
      socialLinks: { orderBy: { sortOrder: "asc" } },
      platformLinks: { orderBy: { sortOrder: "asc" } },
      releases: {
        where: { release: { isPublished: true } },
        orderBy: [
          { isFeaturedOnCard: "desc" },
          { release: { releaseDate: "desc" } },
        ],
        include: {
          release: {
            include: releaseCardInclude,
          },
        },
      },
    },
  });
}

export async function getPublishedReleaseBySlug(slug: string) {
  return prisma.release.findFirst({
    where: { slug, isPublished: true },
    include: {
      artists: {
        orderBy: [{ role: "asc" }, { sortOrder: "asc" }],
        include: {
          artist: {
            select: {
              id: true,
              name: true,
              slug: true,
              avatarUrl: true,
              city: true,
            },
          },
        },
      },
      genres: {
        include: { genre: true },
        orderBy: { genre: { sortOrder: "asc" } },
      },
      tracks: { orderBy: { number: "asc" } },
      credits: { orderBy: { sortOrder: "asc" } },
      platformLinks: { orderBy: { sortOrder: "asc" } },
      externalLinks: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function getCatalogStats() {
  const [artistsCount, releasesCount, genresCount, featuredReleases] =
    await Promise.all([
      prisma.artist.count({ where: { isPublished: true } }),
      prisma.release.count({ where: { isPublished: true } }),
      prisma.genre.count(),
      prisma.release.findMany({
        where: { isPublished: true, isFeatured: true },
        include: releaseCardInclude,
        orderBy: [{ releaseDate: "desc" }],
        take: 4,
      }),
    ]);

  return {
    artistsCount,
    releasesCount,
    genresCount,
    featuredReleases,
  };
}
