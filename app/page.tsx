import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { getMovies, getSessions } from "@/lib/api";

import HomeHero from "@/components/HomeHero";
import HomeCollection from "@/components/HomeCollection";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [movies, sessions] = await Promise.all([
    getMovies(),
    getSessions(),
  ]);

  const t = await getTranslations("Cinema");

  // Убираем повторяющиеся фильмы

  const unique = Array.from(
    new Map(movies.map((e) => [e.id, e])).values()
  );

  // В слайдере максимум 8 фильмов с сеансами

  const featured = unique
    .filter((movie) =>
      sessions.some((session) => session.movieId === movie.id)
    )
    .slice(0, 8);

  // В коллекции другие фильмы, без повторения слайдера

  const collection = unique
    .filter(
      (movie) => !featured.some((e) => e.id === movie.id)
    )
    .sort(
      (a, b) =>
        Number(b.releaseDate?.startsWith("2026")) -
        Number(a.releaseDate?.startsWith("2026"))
    );

  return (
    <main>

      {/* Автоматический слайдер */}

      <HomeHero movies={featured} />

      {/* Движущаяся кинолента */}

      <div className="cinema-marquee" aria-hidden="true">

        <div className="cinema-marquee-track">

          {[1, 2].map((e) => (
            <div key={e} className="cinema-marquee-group">

              <span>LUMEN CINEMA</span>
              <b>✦</b>

              <span>IMAX EXPERIENCE</span>
              <b>✦</b>

              <span>PREMIERES 2026</span>
              <b>✦</b>

              <span>PREMIUM SEATS</span>
              <b>✦</b>

              <span>DOLBY SOUND</span>
              <b>✦</b>

              <span>INTERACTIVE 3D</span>
              <b>✦</b>

            </div>
          ))}

        </div>

      </div>

      {/* Новая коллекция с Limit */}

      <HomeCollection movies={collection} />

      {/* Преимущества кинотеатра */}

      <section className="mx-auto max-w-[1600px] px-[5%] py-16">

        <div className="grid gap-6 md:grid-cols-3">

          {[
            {
              title: "IMAX",
              icon: "◎",
              description: "Immersive cinema experience",
            },
            {
              title: "DOLBY",
              icon: "◉",
              description: "Powerful cinematic sound",
            },
            {
              title: "VIP",
              icon: "✦",
              description: "Premium comfort",
            },
          ].map((e) => (
            <article
              key={e.title}
              className="cinema-feature"
            >
              <div className="feature-icon">{e.icon}</div>

              <h3>{e.title}</h3>

              <p>{e.description}</p>
            </article>
          ))}

        </div>

      </section>

      {/* Премиальный баннер */}

      <section className="mx-auto max-w-[1600px] px-[5%] py-16">

        <div className="cinema-promo cinema-dark">

          <div className="cinema-promo-light" />

          <div className="relative z-10">

            <p className="text-xs tracking-[0.4em] text-[#d6b583]">
              THE LUMEN EXPERIENCE
            </p>

            <h2 className="my-7 max-w-3xl text-4xl font-bold md:text-6xl">
              {t("experience")}
            </h2>

            <p className="max-w-xl leading-8 text-neutral-400">
              {t("experienceText")}
            </p>

            <Link
              href="/schedule"
              className="hero-primary mt-8"
            >
              {t("explore")} ↗
            </Link>

          </div>

          <div className="cinema-promo-logo">
            L.
          </div>

        </div>

      </section>

      {/* Footer */}

      <footer className="border-t border-[var(--site-border)] px-[5%] py-12">

        <h2 className="text-3xl font-black tracking-widest">
          LUMEN CINEMA
        </h2>

        <p className="mt-4 text-sm text-[var(--site-muted)]">
          Beyond the ordinary.
        </p>

        <p className="mt-6 text-xs text-[var(--site-muted)]">
          This product uses the TMDB API but is not endorsed
          or certified by TMDB.
        </p>

        <p className="mt-5 text-xs text-[var(--site-muted)]">
          © 2026 LUMEN Cinema
        </p>

      </footer>

    </main>
  );
}