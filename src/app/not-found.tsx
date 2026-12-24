import Link from "next/link";
import { ArrowLeft, Disc3 } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#B52A3A]/40 bg-[#8B1E2D]/20 crimson-glow">
        <Disc3 className="h-8 w-8 text-[#B52A3A]" />
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#B52A3A]">
        Ошибка 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#F2F2F2] sm:text-4xl">
        Страница не найдена
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A1A1A1]">
        Запрашиваемый профиль артиста, релиз или раздел отсутствует либо был
        снят с публикации.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B1E2D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B52A3A]"
        >
          <ArrowLeft className="h-4 w-4" />
          На главную
        </Link>
        <Link
          href="/releases"
          className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#161619] px-5 py-2.5 text-sm font-medium text-[#F2F2F2] hover:border-white/30"
        >
          К релизам
        </Link>
      </div>
    </div>
  );
}
