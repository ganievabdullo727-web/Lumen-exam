import Link from "next/link";
import Image from "next/image";
import { Movie } from "@/lib/types";
import { getMovieBackdrop } from "@/lib/movieImages";

export default function MovieCard({ movie }: { movie: Movie }) {
  const genres: Record<string, string> = {
    "sci-fi": "Фантастика",
    fantasy: "Фэнтези",
    action: "Боевик",
    drama: "Драма",
  };

  return (
    <Link
      href={`/movies/${movie.id}`}
      className="cinema-card group block overflow-hidden rounded-2xl border border-white/10 bg-[#151515]"
    >

      <div className="relative aspect-video overflow-hidden bg-[#241717]">

        <Image
          src={getMovieBackdrop(movie)}
          alt={movie.title}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

        <div className="absolute right-4 top-4 rounded-lg bg-black/80 px-3 py-2 text-sm text-[#d6b583]">
          ★ {movie.rating}
        </div>

        <div className="absolute bottom-4 left-4 rounded-md bg-[#e53632] px-3 py-1 text-[10px] font-bold tracking-widest">
          В ПРОКАТЕ
        </div>

      </div>

      <div className="space-y-4 p-5">

        <h2 className="text-2xl font-bold">
          {movie.title}
        </h2>

        <div className="flex gap-3 text-xs text-neutral-400">
          <span>{genres[movie.genre] || movie.genre}</span>
          <span>•</span>
          <span>{movie.duration} мин.</span>
        </div>

        <p className="line-clamp-2 min-h-10 text-sm leading-relaxed text-neutral-500">
          {movie.description}
        </p>

        <div className="flex items-center justify-between border-t border-white/10 pt-4">

          <span className="text-sm font-semibold text-[#d6b583]">
            Выбрать сеанс
          </span>

          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#242424] transition group-hover:bg-[#e53632]">
            →
          </span>

        </div>

      </div>

    </Link>
  );
}