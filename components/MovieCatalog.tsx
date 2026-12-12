"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { Movie } from "@/lib/types";
import MovieCard from "./MovieCard";

export default function MovieCatalog({
  movies,
}: {
  movies: Movie[];
}) {
  const locale = useLocale();

  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const translations = {
    ru: {
      search: "Поиск фильма...",
      all: "Все фильмы",
      films: "Фильмы 2026",
      cartoons: "Мультфильмы",
      classic: "Классика",
      limit: "Показывать",
      found: "Найдено",
      previous: "Назад",
      next: "Далее",
      empty: "Фильмы не найдены",
    },
    tg: {
      search: "Ҷустуҷӯи филм...",
      all: "Ҳамаи филмҳо",
      films: "Филмҳои 2026",
      cartoons: "Мултфилмҳо",
      classic: "Классика",
      limit: "Нишон додан",
      found: "Ёфт шуд",
      previous: "Қафо",
      next: "Баъдӣ",
      empty: "Филмҳо ёфт нашуданд",
    },
    en: {
      search: "Search movies...",
      all: "All movies",
      films: "2026 movies",
      cartoons: "Animation",
      classic: "Classics",
      limit: "Show",
      found: "Found",
      previous: "Previous",
      next: "Next",
      empty: "No movies found",
    },
  };

  const t =
    translations[locale as keyof typeof translations] ||
    translations.ru;

  const categories = [
    { id: "all", name: t.all },
    { id: "2026", name: t.films },
    { id: "animation", name: t.cartoons },
    { id: "classic", name: t.classic },
  ];

  const unique = Array.from(
    new Map(movies.map((e) => [e.id, e])).values()
  );

  const filtered = unique.filter((e) => {
    const matchesSearch = e.title
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const is2026 = e.releaseDate?.startsWith("2026");

    const matchesCategory =
      category === "all" ||
      (category === "2026" &&
        is2026 &&
        e.genre !== "animation") ||
      (category === "animation" &&
        e.genre === "animation") ||
      (category === "classic" && !is2026);

    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / limit)
  );

  const currentPage = Math.min(page, totalPages);

  const start = (currentPage - 1) * limit;

  const visible = filtered.slice(start, start + limit);

  function changePage(number: number) {
    setPage(number);

    
  }

  return (
    <section id="movie-catalog" className="scroll-mt-32 space-y-8">

      {/* Поиск и Limit */}

      <div className="lumen-catalog-toolbar flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-5">

        <input
          placeholder={t.search}
          aria-label={t.search}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="min-w-48 flex-1 rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-5 py-4 outline-none transition-all focus:border-[#d6b583]"
        />

        <div className="flex items-center gap-4">

          <span className="text-sm text-[var(--site-muted)]">
            {t.limit}
          </span>

          <select
            aria-label={t.limit}
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-5 py-4 outline-none transition-all hover:border-[#d6b583]"
          >
            {[10, 20, 30, 40, 50].map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>

        </div>

      </div>

      {/* Категории */}

      <div className="lumen-catalog-filters flex flex-wrap gap-3">

        {categories.map((e) => (
          <button
            key={e.id}
            aria-pressed={category === e.id}
            onClick={() => {
              setCategory(e.id);
              setPage(1);
            }}
            className={`rounded-full border px-6 py-3 text-sm font-medium transition-all duration-300 ${
              category === e.id
                ? "border-[#e53632] bg-[#e53632] text-white"
                : "border-[var(--site-border)] bg-[var(--site-card)] hover:border-[#d6b583]"
            }`}
          >
            {e.name}
          </button>
        ))}

      </div>

      {/* Количество фильмов */}

      <p className="text-sm text-[var(--site-muted)]">
        {t.found}: {filtered.length}
      </p>

      {/* Карточки фильмов */}

      <div
        key={`${category}-${currentPage}-${limit}`}
        className="cinema-enter grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {visible.map((e) => (
          <MovieCard key={e.id} movie={e} />
        ))}
      </div>

      {visible.length === 0 && (
        <p className="py-20 text-center text-[var(--site-muted)]">
          {t.empty}
        </p>
      )}

      {/* Пагинация */}

      {totalPages > 1 && (
        <div className="lumen-catalog-pagination flex flex-wrap items-center justify-center gap-3 pt-8">

          <button
            disabled={currentPage === 1}
            onClick={() => changePage(currentPage - 1)}
            className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-5 py-3 transition-all hover:border-[#d6b583] disabled:opacity-30"
          >
            ← {t.previous}
          </button>

          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              aria-current={currentPage === i + 1 ? "page" : undefined}
              onClick={() => changePage(i + 1)}
              className={`grid h-12 w-12 place-items-center rounded-xl border font-semibold transition-all ${
                currentPage === i + 1
                  ? "border-[#e53632] bg-[#e53632] text-white"
                  : "border-[var(--site-border)] bg-[var(--site-card)] hover:border-[#d6b583]"
              }`}
            >
              {i + 1}
            </button>
          ))}

          <button
            disabled={currentPage === totalPages}
            onClick={() => changePage(currentPage + 1)}
            className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-5 py-3 transition-all hover:border-[#d6b583] disabled:opacity-30"
          >
            {t.next} →
          </button>

        </div>
      )}

    </section>
  );
}