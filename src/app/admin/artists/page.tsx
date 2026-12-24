import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { ArtistsListClient } from "@/components/admin/ArtistsListClient";

export const dynamic = "force-dynamic";

export default async function AdminArtistsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const artists = await prisma.artist.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: {
      genres: { include: { genre: { select: { id: true, name: true } } } },
      _count: { select: { releases: true } },
    },
  });

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B52A3A]">
              Каталог исполнителей
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-[#F2F2F2]">
              Артисты ({artists.length})
            </h1>
          </div>
          <Link
            href="/admin/artists/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#8B1E2D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B52A3A]"
          >
            <Plus className="h-4 w-4" />
            Добавить артиста
          </Link>
        </div>

        <ArtistsListClient initialArtists={artists} />
      </div>
    </AdminShell>
  );
}
