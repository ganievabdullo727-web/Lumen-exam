"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";

import { Movie } from "@/lib/types";
import { getMovieBackdrop } from "@/lib/movieImages";

import styles from "./HomeCollection.module.css";

export default function HomeCollection({
  movies,
}: {
  movies: Movie[];
}) {
  const locale = useLocale();

  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);

  const gridRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const labels = {
    ru: {
      title: "Откройте мир кино",
      description: "Новые истории. Новые эмоции. Ваш следующий фильм.",
      limit: "Показывать",
      all: "Вся афиша",
      details: "Подробнее",
      animation: "Мультфильм",
      collection: "КОЛЛЕКЦИЯ LUMEN",
      shown: "Показано",
      previous: "Назад",
      next: "Далее",
      page: "Страница",
      of: "из",
    },
    tg: {
      title: "Ҷаҳони киноро кашф кунед",
      description: "Ҳикояҳои нав. Эҳсосоти нав. Филми навбатии шумо.",
      limit: "Нишон додан",
      all: "Ҳамаи филмҳо",
      details: "Муфассал",
      animation: "Мултфилм",
      collection: "КОЛЛЕКСИЯИ LUMEN",
      shown: "Нишон дода шуд",
      previous: "Қафо",
      next: "Баъдӣ",
      page: "Саҳифа",
      of: "аз",
    },
    en: {
      title: "Discover the world of cinema",
      description: "New stories. New emotions. Your next movie.",
      limit: "Show",
      all: "Explore movies",
      details: "Discover",
      animation: "Animation",
      collection: "LUMEN COLLECTION",
      shown: "Showing",
      previous: "Previous",
      next: "Next",
      page: "Page",
      of: "of",
    },
  };

  const t =
    labels[locale as keyof typeof labels] || labels.ru;

  // PAGINATION

  const totalPages = Math.max(
    1,
    Math.ceil(movies.length / limit)
  );

  const currentPage = Math.min(page, totalPages);

  const start = (currentPage - 1) * limit;

  const visible = movies.slice(start, start + limit);

  const pages = Array.from(
    new Set([
      1,
      currentPage - 1,
      currentPage,
      currentPage + 1,
      totalPages,
    ])
  )
    .filter((e) => e >= 1 && e <= totalPages)
    .sort((a, b) => a - b);

  function changePage(number: number) {
    if (
      number < 1 ||
      number > totalPages ||
      number === currentPage
    ) {
      return;
    }

    setPage(number);

    
  }

  // Анимация появления новых карточек

  useEffect(() => {
    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.setAttribute("data-reveal", "true");

          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.1,
      }
    );

    gridRef.current
      ?.querySelectorAll("[data-home-card]")
      .forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [currentPage, limit, movies]);

  if (!movies.length) return null;

  return (
    <section
      ref={sectionRef}
      className={`${styles.collection} scroll-mt-28`}
    >

      {/* Заголовок */}

      <div className={styles.heading}>

        <div>
          <p className={styles.eyebrow}>
            <span />
            {t.collection}
          </p>

          <h2>
            {t.title}<span>.</span>
          </h2>

          <p className={styles.description}>
            {t.description}
          </p>
        </div>

        <Link href="/movies" className={styles.allButton}>
          {t.all}
          <span>↗</span>
        </Link>

      </div>

      {/* Выбор количества фильмов */}

      <div className={styles.toolbar}>

        <p aria-live="polite">
          {t.shown}:{" "}
          <strong>
            {start + 1}–{start + visible.length}
          </strong>
          {" / "}
          {movies.length}
        </p>

        <label className={styles.limit}>
          {t.limit}

          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
          >
            {[10, 20, 30, 40, 50].map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>

        </label>

      </div>

      {/* BENTO GRID */}

      <div
        key={`${currentPage}-${limit}`}
        ref={gridRef}
        className={styles.grid}
      >

        {visible.map((movie, index) => (
          <Link
            key={movie.id}
            href={`/movies/${movie.id}`}
            data-home-card
            className={`${styles.card} ${
              index === 0 ? styles.featured : ""
            }`}
          >

            <Image
              src={getMovieBackdrop(movie)}
              alt={movie.title}
              fill
              unoptimized
              sizes={
                index === 0
                  ? "(max-width: 700px) 100vw, 50vw"
                  : "(max-width: 700px) 100vw, 25vw"
              }
              className={styles.image}
              onError={(e) => {
                e.currentTarget.style.visibility = "hidden";
              }}
            />

            <div className={styles.overlay} />

            <div className={styles.top}>

              <span className={styles.badge}>
                {movie.genre === "animation"
                  ? t.animation
                  : movie.releaseDate?.slice(0, 4) || "LUMEN"}
              </span>

              {movie.rating > 0 && (
                <span className={styles.rating}>
                  ★ {movie.rating}
                </span>
              )}

            </div>

            <div className={styles.content}>

              <div className={styles.movieNumber}>
                LUMEN /{" "}
                {String(start + index + 1).padStart(2, "0")}
              </div>

              <h3>{movie.title}</h3>

              {index === 0 && (
                <p className={styles.movieDescription}>
                  {movie.description}
                </p>
              )}

              <div className={styles.bottom}>

                <span>{t.details}</span>

                <span className={styles.arrow}>
                  ↗
                </span>

              </div>

            </div>

          </Link>
        ))}

      </div>

      {/* PREMIUM PAGINATION */}

      {totalPages > 1 && (
        <nav
          aria-label={t.page}
          className="lumen-collection-pagination mt-16 rounded-[28px] border border-[var(--site-border)] bg-[var(--site-card)] p-5 md:p-8"
        >

          {/* Индикатор прогресса */}

          <div className="mb-8">

            <div className="mb-4 flex items-center justify-between">

              <p className="text-[10px] tracking-[0.3em] text-[var(--site-gold)]">
                LUMEN / COLLECTION
              </p>

              <p
                aria-live="polite"
                className="text-sm text-[var(--site-muted)]"
              >
                {t.page}{" "}
                <strong className="text-[var(--site-fg)]">
                  {currentPage}
                </strong>
                {" "}{t.of} {totalPages}
              </p>

            </div>

            <div className="h-[3px] overflow-hidden rounded-full bg-[var(--site-border)]">

              <div
                className="h-full rounded-full bg-gradient-to-r from-[#a91b22] via-[#e53632] to-[#d6b583] transition-all duration-700 ease-out"
                style={{
                  width: `${(currentPage / totalPages) * 100}%`,
                }}
              />

            </div>

          </div>

          {/* Кнопки навигации */}

          <div className="lumen-pagination-row flex flex-wrap items-center justify-between gap-5">

            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => changePage(currentPage - 1)}
              className="group flex items-center gap-4 rounded-2xl border border-[var(--site-border)] px-5 py-3 text-sm font-semibold transition-all duration-500 hover:border-[#d6b583] hover:text-[#d6b583] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <span className="text-xl transition-transform duration-300 group-hover:-translate-x-1">
                ←
              </span>

              {t.previous}
            </button>

            {/* Номера страниц */}

            <div className="lumen-pagination-numbers flex flex-wrap items-center justify-center gap-2">

              {pages.map((number, index) => (
                <div
                  key={number}
                  className="flex items-center gap-2"
                >

                  {index > 0 &&
                    number - pages[index - 1] > 1 && (
                      <span className="px-2 text-[var(--site-muted)]">
                        ...
                      </span>
                    )}

                  <button
                    type="button"
                    aria-label={`${t.page} ${number}`}
                    aria-current={
                      currentPage === number
                        ? "page"
                        : undefined
                    }
                    onClick={() => changePage(number)}
                    className={`relative grid h-12 w-12 place-items-center overflow-hidden rounded-xl border text-sm font-bold transition-all duration-500 ${
                      currentPage === number
                        ? "scale-110 border-[#e53632] bg-[#e53632] text-white shadow-[0_5px_25px_#e5363240]"
                        : "border-[var(--site-border)] bg-[var(--site-bg)] text-[var(--site-muted)] hover:scale-105 hover:border-[#d6b583] hover:text-[#d6b583]"
                    }`}
                  >

                    {String(number).padStart(2, "0")}

                    {currentPage === number && (
                      <span className="absolute bottom-1 h-[2px] w-4 rounded-full bg-white/70" />
                    )}

                  </button>

                </div>
              ))}

            </div>

            {/* Следующая страница */}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => changePage(currentPage + 1)}
              className="group flex items-center gap-4 rounded-2xl bg-gradient-to-br from-[#ef453d] to-[#be1922] px-6 py-3 text-sm font-bold text-white transition-all duration-500 hover:shadow-[0_8px_30px_#e5363240] disabled:cursor-not-allowed disabled:opacity-30"
            >

              {t.next}

              <span className="text-xl transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>

            </button>

          </div>

        </nav>
      )}

    </section>
  );
}