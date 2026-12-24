import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenresManager } from "@/components/admin/GenresManager";

export const dynamic = "force-dynamic";

export default async function AdminGenresPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const genres = await prisma.genre.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { artists: true, releases: true } },
    },
  });

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <div className="space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B52A3A]">
            Динамические категории
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#F2F2F2]">
            Управление жанрами
          </h1>
          <p className="mt-1 text-sm text-[#A1A1A1]">
            Любые добавленные или изменённые здесь жанры сразу появляются в
            фильтрах главной страницы и каталога.
          </p>
        </div>

        <GenresManager initialGenres={genres} />
      </div>
    </AdminShell>
  );
}
