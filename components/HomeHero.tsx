"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { Movie } from "@/lib/types";
import { getMovieBackdrop } from "@/lib/movieImages";

export default function HomeHero({
  movies,
}: {
  movies: Movie[];
}) {
  const t = useTranslations("Cinema");
  const locale = useLocale();

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);

  const count = movies.length;
  const activeIndex = count ? index % count : 0;
  const movie = movies[activeIndex];

  useEffect(() => {
    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      setPaused(true);
    }
  }, []);

  useEffect(() => {
    if (paused || hovered || count < 2) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setIndex((old) => (old + 1) % count);
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [paused, hovered, count]);

  function changeSlide(direction: number) {
    if (!count) return;

    setIndex(
      (old) => (old + direction + count) % count
    );
  }

  if (!movie) return null;

  const controls =
    locale === "tg"
      ? {
          pause: "Таваққуф",
          play: "Идома",
          previous: "Пешина",
          next: "Навбатӣ",
        }
      : locale === "en"
      ? {
          pause: "Pause",
          play: "Play",
          previous: "Previous",
          next: "Next",
        }
      : {
          pause: "Пауза",
          play: "Продолжить",
          previous: "Предыдущий",
          next: "Следующий",
        };

  return (
    <section
      className="lumen-hero cinema-dark"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(e) => {
        if (
          !e.currentTarget.contains(
            e.relatedTarget as Node | null
          )
        ) {
          setPaused(true);
        }
      }}
    >

      {/* Плавная смена изображений */}

      <div
        className={`hero-backgrounds ${
          paused ? "hero-paused" : ""
        }`}
      >
        {movies.map((e, i) => (
          <div
            key={e.id}
            aria-hidden="true"
            className={`hero-background ${
              i === activeIndex ? "active" : ""
            }`}
          >
            <Image
              src={getMovieBackdrop(e)}
              alt=""
              fill
              unoptimized
              priority={i === 0}
              sizes="100vw"
              onError={(event) => {
                event.currentTarget.style.opacity = "0";
              }}
              className="hero-movie-image"
            />
          </div>
        ))}
      </div>

      <div className="hero-overlay" />
      <div className="hero-vignette" />

      {/* Информация о фильме */}

      <div
        key={movie.id}
        className="hero-information"
        aria-live={paused ? "polite" : "off"}
      >

        <p className="hero-eyebrow">
          LUMEN CINEMA / {String(activeIndex + 1).padStart(2, "0")}
        </p>

        <span className="hero-badge">
          {t("now")}
        </span>

        <h1>{movie.title}</h1>

        <div className="hero-meta">
          <span className="text-[#d6b583]">
            ★ {movie.rating}
          </span>

          <span>
            {t("duration", {
              count: movie.duration,
            })}
          </span>

          <span>{movie.genre}</span>
        </div>

        <p className="hero-description">
          {movie.description}
        </p>

        <div className="hero-actions">

          <Link
            href={`/movies/${movie.id}`}
            className="hero-primary"
          >
            {t("selectSession")}
            <span>↗</span>
          </Link>

          <Link
            href="/movies"
            className="hero-secondary"
          >
            {t("watchMovies")}
          </Link>

        </div>

      </div>

      {/* Переключение фильмов */}

      <div className="hero-bottom">

        <div className="hero-pagination">

          {movies.map((e, i) => (
            <button
              key={e.id}
              type="button"
              aria-label={e.title}
              aria-pressed={activeIndex === i}
              onClick={() => setIndex(i)}
              className={
                activeIndex === i ? "active" : ""
              }
            />
          ))}

        </div>

        <div className="hero-controls">

          <button
            type="button"
            aria-label={controls.previous}
            onClick={() => changeSlide(-1)}
          >
            ←
          </button>

          <button
            type="button"
            aria-label={
              paused ? controls.play : controls.pause
            }
            onClick={() => setPaused(!paused)}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>

          <button
            type="button"
            aria-label={controls.next}
            onClick={() => changeSlide(1)}
          >
            →
          </button>

        </div>

      </div>

      <div
        className={`hero-timeline ${
          paused || hovered ? "stopped" : ""
        }`}
      >
        <div key={movie.id} />
      </div>

    </section>
  );
}