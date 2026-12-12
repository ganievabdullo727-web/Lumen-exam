import Link from "next/link";
import Image from "next/image";

import {
  getMovies,
  getSessions,
  getHalls,
} from "@/lib/api";

import { getMovieBackdrop } from "@/lib/movieImages";

export const dynamic = "force-dynamic";

export default async function Schedule() {
  const movies = await getMovies();
  const sessions = await getSessions();
  const halls = await getHalls();

  const dates = Array.from(
    new Set(sessions.map((e) => e.date))
  ).sort();

  return (
    <main className="lumen-schedule-page cinema-enter mx-auto min-h-screen max-w-[1500px] px-6 py-14 lg:px-12">

      <p className="mb-5 text-xs tracking-[0.4em] text-[#d6b583]">
        LUMEN / SHOWTIMES
      </p>

      <h1 className="text-5xl font-bold md:text-7xl">
        Расписание<span className="text-[#e53632]">.</span>
      </h1>

      <p className="mb-12 mt-6 text-neutral-400">
        Найдите удобное время для кино.
      </p>

      {dates.map((date) => (
        <section key={date} className="mb-14">

          <h2 className="mb-6 border-l-4 border-[#e53632] pl-5 text-2xl font-semibold">
            {date}
          </h2>

          <div className="space-y-4">

            {sessions
              .filter((e) => e.date === date)
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((e) => {
                const movie = movies.find(
                  (m) => m.id === e.movieId
                );

                const hall = halls.find(
                  (h) => h.id === e.hallId
                );

                return (
                  <div
                    key={e.id}
                    className="lumen-showtime-card flex flex-wrap items-center gap-6 rounded-2xl border border-white/10 bg-[#151515] p-5 transition hover:border-[#d6b583]/40"
                  >

                    {movie && (
                      <div className="lumen-showtime-image relative h-24 w-40 shrink-0 overflow-hidden rounded-xl">

                        <Image
                          src={getMovieBackdrop(movie)}
                          alt={movie.title}
                          fill
                          unoptimized
                          sizes="160px"
                          className="object-cover"
                        />

                      </div>
                    )}

                    <div className="lumen-showtime-info min-w-40 flex-1">

                      <h3 className="text-xl font-bold">
                        {movie?.title}
                      </h3>

                      <p className="mt-2 text-sm text-[#d6b583]">
                        {hall?.name}
                      </p>

                    </div>

                    <div className="px-4">

                      <p className="text-xs text-neutral-500">
                        Начало
                      </p>

                      <h3 className="mt-1 text-3xl font-bold">
                        {e.time}
                      </h3>

                    </div>

                    <Link
                      href={`/sessions/${e.id}`}
                      className="rounded-xl bg-[#e53632] px-6 py-4 text-sm font-semibold transition hover:bg-red-700"
                    >
                      Выбрать место →
                    </Link>

                  </div>
                );
              })}

          </div>

        </section>
      ))}

    </main>
  );
}