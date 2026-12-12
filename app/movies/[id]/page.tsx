import Link from "next/link";
import { getLocale } from "next-intl/server";

import {
  getMovie,
  getSessions,
  getHalls,
} from "@/lib/api";

import { getMovieDetails } from "@/lib/movieDetails";
import { getMovieBackdrop } from "@/lib/movieImages";

import styles from "./movie-details.module.css";

export const dynamic = "force-dynamic";

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const locale = await getLocale();

  const [movie, sessions, halls, details] = await Promise.all([
    getMovie(id),
    getSessions(id),
    getHalls(),
    getMovieDetails(id, locale),
  ]);

  const labels = {
    ru: {
      back: "Вся афиша",
      about: "О фильме",
      story: "История фильма",
      director: "Режиссёр",
      release: "Дата премьеры",
      duration: "Продолжительность",
      country: "Страна",
      genre: "Жанр",
      language: "Язык оригинальной версии",
      cast: "Актёрский состав",
      gallery: "Кадры из фильма",
      trailer: "Официальный трейлер",
      sessions: "Выберите сеанс",
      empty: "Пока нет доступных сеансов",
      choose: "Выбрать места",
      minutes: "мин.",
      votes: "оценок",
    },
    tg: {
      back: "Ҳамаи филмҳо",
      about: "Дар бораи филм",
      story: "Сюжети филм",
      director: "Коргардон",
      release: "Санаи нахустнамоиш",
      duration: "Давомнокӣ",
      country: "Кишвар",
      genre: "Жанр",
      language: "Забони филм",
      cast: "Ҳайати ҳунармандон",
      gallery: "Кадрҳо аз филм",
      trailer: "Трейлер",
      sessions: "Сеансро интихоб кунед",
      empty: "Ҳоло сеансҳо дастрас нестанд",
      choose: "Интихоби ҷойҳо",
      minutes: "дақ.",
      votes: "баҳо",
    },
    en: {
      back: "All movies",
      about: "About the movie",
      story: "The story",
      director: "Director",
      release: "Release date",
      duration: "Runtime",
      country: "Country",
      genre: "Genre",
      language: "Original version language",
      cast: "Cast",
      gallery: "Movie gallery",
      trailer: "Official trailer",
      sessions: "Select your session",
      empty: "No sessions available yet",
      choose: "Select seats",
      minutes: "min.",
      votes: "votes",
    },
  };

  const t =
    labels[locale as keyof typeof labels] || labels.ru;

  const title = details?.title || movie.title;

  const rating = details?.rating || movie.rating;

  const duration = details?.duration || movie.duration;

  const backdrop =
    details?.backdrop || getMovieBackdrop(movie);

  const trailerKey =
    details?.trailerKey || movie.trailerKey;

  const information = [
    {
      title: t.director,
      value: details?.directors.join(", "),
    },
    {
      title: t.release,
      value: details?.releaseDate || movie.releaseDate,
    },
    {
      title: t.duration,
      value: duration ? `${duration} ${t.minutes}` : "",
    },
    {
      title: t.country,
      value: details?.countries.join(", "),
    },
    {
      title: t.genre,
      value: details?.genres.join(", ") || movie.genre,
    },
    {
      title: t.language,
      value: details?.languages.join(", "),
    },
  ].filter((e) => e.value);

  return (
    <main className={styles.page}>

      {/* CINEMATIC HERO */}

      <section className={styles.hero}>

        <div
          className={styles.backdrop}
          style={{
            backgroundImage: `url("${backdrop}")`,
          }}
        />

        <div className={styles.heroOverlay} />

        <div className={styles.heroInner}>

          <Link href="/movies" className={styles.back}>
            ← {t.back}
          </Link>

          <div className={styles.heroGrid}>

            <div
              className={styles.poster}
              style={{
                backgroundImage: `url("${
                  details?.poster || backdrop
                }")`,
              }}
            />

            <div className={styles.heroContent}>

              <p className={styles.eyebrow}>
                LUMEN CINEMA / MOVIE EXPERIENCE
              </p>

              <h1>{title}</h1>

              {details?.originalTitle &&
                details.originalTitle !== title && (
                  <p className={styles.originalTitle}>
                    {details.originalTitle}
                  </p>
                )}

              <div className={styles.meta}>

                {rating > 0 && (
                  <span className={styles.rating}>
                    ★ {rating.toFixed(1)}
                  </span>
                )}

                <span>{duration} {t.minutes}</span>

                <span>
                  {details?.releaseDate?.slice(0, 4) ||
                    movie.releaseDate?.slice(0, 4)}
                </span>

                {details?.votes ? (
                  <span>
                    {details.votes.toLocaleString()} {t.votes}
                  </span>
                ) : null}

              </div>

              {details?.tagline && (
                <p className={styles.tagline}>
                  {details.tagline}
                </p>
              )}

              <div className={styles.actions}>

                <a href="#sessions" className={styles.primary}>
                  {t.sessions} ↗
                </a>

                {trailerKey && (
                  <a href="#trailer" className={styles.secondary}>
                    ▶ {t.trailer}
                  </a>
                )}

              </div>

            </div>

          </div>

        </div>

      </section>

      <div className={styles.container}>

        {/* ПОДРОБНОСТИ */}

        <section className={styles.section}>

          <p className={styles.eyebrow}>
            01 / THE STORY
          </p>

          <h2>{t.about}<span>.</span></h2>

          <div className={styles.aboutGrid}>

            <article className={styles.story}>

              <h3>{t.story}</h3>

              <p>
                {details?.description || movie.description}
              </p>

            </article>

            <div className={styles.info}>

              {information.map((e) => (
                <div key={e.title}>
                  <span>{e.title}</span>
                  <strong>{e.value}</strong>
                </div>
              ))}

            </div>

          </div>

        </section>

        {/* АКТЁРЫ */}

        {!!details?.cast.length && (
          <section className={styles.section}>

            <p className={styles.eyebrow}>
              02 / THE PEOPLE
            </p>

            <h2>{t.cast}<span>.</span></h2>

            <div className={styles.cast}>

              {details.cast.map((actor, index) => (
                <article
                  key={`${actor.id}-${index}`}
                  className={styles.actor}
                  style={{
                    animationDelay: `${index * 80}ms`,
                  }}
                >

                  <div
                    className={styles.actorImage}
                    style={{
                      backgroundImage: actor.image
                        ? `url("${actor.image}")`
                        : undefined,
                    }}
                  />

                  <div className={styles.actorInfo}>
                    <h3>{actor.name}</h3>
                    <p>{actor.character}</p>
                  </div>

                </article>
              ))}

            </div>

          </section>
        )}

        {/* ТРЕЙЛЕР */}

        {trailerKey &&
          /^[A-Za-z0-9_-]{11}$/.test(trailerKey) && (
            <section
              id="trailer"
              className={styles.section}
            >

              <p className={styles.eyebrow}>
                03 / MOTION PICTURE
              </p>

              <h2>{t.trailer}<span>.</span></h2>

              <div className={styles.video}>

                <iframe
                  loading="lazy"
                  src={`https://www.youtube-nocookie.com/embed/${trailerKey}`}
                  title={`${title} — Trailer`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />

              </div>

              <a
                className={styles.external}
                href={`https://www.youtube.com/watch?v=${trailerKey}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                YouTube ↗
              </a>

            </section>
          )}

        {/* КАДРЫ ИЗ ФИЛЬМА */}

        {!!details?.gallery.length && (
          <section className={styles.section}>

            <p className={styles.eyebrow}>
              04 / BEHIND THE FRAME
            </p>

            <h2>{t.gallery}<span>.</span></h2>

            <div className={styles.gallery}>

              {details.gallery.map((image, index) => (
                <a
                  href={image}
                  key={`${image}-${index}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${title} ${index + 1}`}
                  className={styles.galleryCard}
                >
                  <div
                    style={{
                      backgroundImage: `url("${image}")`,
                    }}
                  />

                  <span>↗</span>
                </a>
              ))}

            </div>

          </section>
        )}

        {/* СЕАНСЫ */}

        <section id="sessions" className={styles.section}>

          <p className={styles.eyebrow}>
            05 / YOUR CINEMA EXPERIENCE
          </p>

          <h2>{t.sessions}<span>.</span></h2>

          <div className={styles.sessions}>

            {sessions.map((session) => (
              <Link
                key={session.id}
                href={`/sessions/${session.id}`}
                className={styles.session}
              >

                <div>
                  <p>{session.date}</p>
                  <h3>{session.time}</h3>
                </div>

                <strong>
                  {halls.find((e) => e.id === session.hallId)?.name}
                </strong>

                <span>
                  {t.choose} ↗
                </span>

              </Link>
            ))}

            {!sessions.length && (
              <p className={styles.empty}>
                {t.empty}
              </p>
            )}

          </div>

        </section>

        <footer className={styles.footer}>
          LUMEN CINEMA / TMDB

          <p>
            This product uses the TMDB API but is not
            endorsed or certified by TMDB.
          </p>
        </footer>

      </div>

    </main>
  );
}