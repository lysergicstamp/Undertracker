import type { Metadata } from "next";
import { Disc3 } from "lucide-react";
import { getAllGenresWithCounts, queryPublishedReleases } from "@/lib/queries";
import { ReleaseCatalogClient } from "@/components/releases/ReleaseCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Релизы",
  description:
    "Каталог альбомов, EP, синглов и микстейпов русскоязычных артистов на UNDERTRACKER.",
};

export default async function ReleasesPage() {
  const [catalog, genres] = await Promise.all([
    queryPublishedReleases({ page: 1, pageSize: 12, sort: "date_desc" }),
    getAllGenresWithCounts(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b-2 border-[#B52A3A] pb-5">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#B52A3A]">
          <Disc3 className="h-4 w-4" />
          Музыкальная витрина
        </span>
        <h1 className="mt-1.5 text-3xl font-black uppercase tracking-tight text-[#F2F2F2] sm:text-5xl">
          Каталог релизов
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#A1A1A1]">
          Альбомы, мини-альбомы, синглы и микстейпы артистов сцены. Используйте
          фильтры по формату, жанрам и дате выхода.
        </p>
      </div>

      <ReleaseCatalogClient
        initialReleases={catalog.items}
        initialTotal={catalog.total}
        initialTotalPages={catalog.totalPages}
        genres={genres}
        pageSize={12}
      />
    </div>
  );
}
