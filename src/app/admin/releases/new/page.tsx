import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { ReleaseForm } from "@/components/admin/ReleaseForm";

export const dynamic = "force-dynamic";

export default async function NewReleasePage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const [artists, genres] = await Promise.all([
    prisma.artist.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.genre.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name} adminEmail={admin.email}>
      <div className="space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#B52A3A]">
            Новый релиз
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#F2F2F2]">
            Добавить музыкальный релиз
          </h1>
        </div>
        <ReleaseForm allArtists={artists} allGenres={genres} />
      </div>
    </AdminShell>
  );
}
