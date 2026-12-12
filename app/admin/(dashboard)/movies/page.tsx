"use client";

import { useEffect, useState } from "react";
import { getMovies } from "@/lib/api";
import { Movie } from "@/lib/types";

import {
  addMovie,
  editMovie,
  deleteMovie,
  MovieInput,
  adminError,
} from "@/lib/admin";

const initialForm: MovieInput = {
  title: "",
  genre: "sci-fi",
  duration: 120,
  rating: 8,
  image: "",
  description: "",
};

export default function MoviesAdmin() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [form, setForm] = useState<MovieInput>(initialForm);
  const [editId, setEditId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMovies()
      .then(setMovies)
      .catch(() => setError("Ошибка загрузки фильмов"));
  }, []);

  async function saveMovie() {
    setSaving(true);
    setError("");

    try {
      if (editId) {
        await editMovie(editId, form);
      } else {
        await addMovie(form);
      }

      setMovies(await getMovies());
      setForm(initialForm);
      setEditId("");
    } catch (error) {
      setError(adminError(error));
    } finally {
      setSaving(false);
    }
  }

  async function removeMovie(id: string) {
    if (!confirm("Удалить фильм?")) return;

    try {
      await deleteMovie(id);
      setMovies(await getMovies());
      setError("");
    } catch (error) {
      setError(adminError(error));
    }
  }

  return (
    <div className="admin-stack">

      <div>
        <p className="admin-caption">MOVIE MANAGEMENT</p>
        <h1 className="mt-3 text-4xl font-bold">Фильмы</h1>
      </div>

      {error && <p className="admin-error">{error}</p>}

      <form
        className="admin-card grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          saveMovie();
        }}
      >
        <h2 className="text-2xl font-bold">
          {editId ? "Редактировать фильм" : "Добавить фильм"}
        </h2>

        <input
          required
          placeholder="Название фильма"
          value={form.title}
          onChange={(e) =>
            setForm({ ...form, title: e.target.value })
          }
        />

        <select
          value={form.genre}
          onChange={(e) =>
            setForm({ ...form, genre: e.target.value })
          }
        >
          <option value="sci-fi">Фантастика</option>
          <option value="fantasy">Фэнтези</option>
          <option value="action">Боевик</option>
          <option value="drama">Драма</option>
        </select>

        <div className="grid grid-cols-2 gap-4">
          <label>
            Продолжительность
            <input
              required
              type="number"
              min={1}
              className="mt-2 w-full"
              value={form.duration}
              onChange={(e) =>
                setForm({
                  ...form,
                  duration: Number(e.target.value),
                })
              }
            />
          </label>

          <label>
            Рейтинг
            <input
              required
              type="number"
              min={0}
              max={10}
              step={0.1}
              className="mt-2 w-full"
              value={form.rating}
              onChange={(e) =>
                setForm({
                  ...form,
                  rating: Number(e.target.value),
                })
              }
            />
          </label>
        </div>

        <input
          required
          placeholder="/backdrops/movie.jpg"
          value={form.image}
          onChange={(e) =>
            setForm({ ...form, image: e.target.value })
          }
        />

        <textarea
          required
          placeholder="Описание фильма"
          rows={4}
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
        />

        <div className="flex gap-3">
          <button disabled={saving} className="admin-primary">
            {saving ? "Сохранение..." : editId ? "Сохранить" : "Добавить"}
          </button>

          {editId && (
            <button
              type="button"
              className="admin-secondary"
              onClick={() => {
                setEditId("");
                setForm(initialForm);
              }}
            >
              Отмена
            </button>
          )}
        </div>
      </form>

      <div className="admin-table-scroll overflow-x-auto rounded-2xl border">
        <table className="admin-table" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Название</th>
              <th scope="col" role="columnheader">Жанр</th>
              <th scope="col" role="columnheader">Время</th>
              <th scope="col" role="columnheader">Рейтинг</th>
              <th scope="col" role="columnheader">Действия</th>
            </tr>
          </thead>

          <tbody role="rowgroup">
            {movies.map((e) => (
              <tr role="row" key={e.id}>
                <td role="cell" data-label="Название">{e.title}</td>
                <td role="cell" data-label="Жанр">{e.genre}</td>
                <td role="cell" data-label="Время">{e.duration} мин.</td>
                <td role="cell" data-label="Рейтинг">★ {e.rating}</td>

                <td role="cell" data-label="Действия">
                  <div className="flex gap-3">
                    <button
                      className="admin-secondary"
                      onClick={() => {
                        setEditId(e.id);

                        setForm({
                          title: e.title,
                          genre: e.genre,
                          duration: e.duration,
                          rating: e.rating,
                          image: e.image,
                          description: e.description,
                        });

                        window.scrollTo({
                          top: 0,
                          behavior: "smooth",
                        });
                      }}
                    >
                      Edit
                    </button>

                    <button
                      className="admin-danger"
                      onClick={() => removeMovie(e.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}