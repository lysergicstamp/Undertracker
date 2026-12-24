import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { ReleasesListClient } from "@/components/admin/ReleasesListClient";

export const dynamic = "force-dynamic";

export default async function AdminReleasesPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const releases = await prisma.release.findMany({
    orderBy: [{ releaseDate: "desc" }, { sortOrder: "asc" }],
    include: {
      artists: {
        orderBy: [{ role: "asc" }, { sortOrder: "asc" }],
        include: { artist: { select: { id: true, name: true } } },
      },
      _count: { select: { tracks: true } },
    },
  });

  const serialized = releases.map((r) => ({
    ...r,
    releaseDate: r.releaseDate.toISOString(),
  }));

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B52A3A]">
              Дискографии и витрина
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-[#F2F2F2]">
              Релизы ({releases.length})
            </h1>
          </div>
          <Link
            href="/admin/releases/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#8B1E2D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B52A3A]"
          >
            <Plus className="h-4 w-4" />
            Добавить релиз
          </Link>
        </div>

        <ReleasesListClient initialReleases={serialized} />
      </div>
    </AdminShell>
  );
}
