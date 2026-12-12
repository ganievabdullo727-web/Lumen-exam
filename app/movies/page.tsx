import { getMovies } from "@/lib/api";
import { getTranslations } from "next-intl/server";
import MovieCatalog from "@/components/MovieCatalog";

export const dynamic = "force-dynamic";

export default async function MoviesPage() {
  const movies = await getMovies();
  const t = await getTranslations("Cinema");

  return (
    <main className="lumen-movies-page cinema-enter mx-auto min-h-screen max-w-[1600px] px-6 pb-20 pt-16 md:px-10 lg:px-14 lg:pt-20">

      <section className="mb-12">

        <p className="mb-5 text-xs tracking-[0.4em] text-[var(--site-gold)]">
          LUMEN / CINEMA COLLECTION
        </p>

        <h1 className="text-5xl font-black md:text-8xl">
          {t("movies")}
          <span className="text-[#e53632]">.</span>
        </h1>

        <p className="mt-6 text-[var(--site-muted)]">
          {t("chooseMovie")}
        </p>

        <p className="mt-4 text-sm text-[var(--site-gold)]">
          {t("countMovies", { count: movies.length })}
        </p>

      </section>

      <MovieCatalog movies={movies} />

    </main>
  );
}