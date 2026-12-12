"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getMovies, getHalls, getSessions } from "@/lib/api";
import { Movie, Hall, Session } from "@/lib/types";

import {
  addSession,
  editSession,
  deleteSession,
  SessionInput,
  adminError,
} from "@/lib/admin";

const initialForm: SessionInput = {
  movieId: "",
  hallId: "",
  date: "",
  time: "",
};

export default function SessionsAdmin() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);

  const [form, setForm] = useState<SessionInput>(initialForm);
  const [editId, setEditId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function getData() {
      try {
        setMovies(await getMovies());
        setHalls(await getHalls());
        setSessions(await getSessions());
      } catch {
        setError("Ошибка загрузки");
      }
    }

    getData();
  }, []);

  async function saveSession() {
    setSaving(true);
    setError("");

    try {
      if (editId) {
        await editSession(editId, form);
      } else {
        await addSession(form);
      }

      setSessions(await getSessions());
      setForm(initialForm);
      setEditId("");
    } catch (error) {
      setError(adminError(error));
    } finally {
      setSaving(false);
    }
  }

  async function removeSession(id: string) {
    if (!confirm("Удалить сеанс и все его билеты?")) return;

    try {
      await deleteSession(id);
      setSessions(await getSessions());
      setError("");
    } catch (error) {
      setError(adminError(error));
    }
  }

  return (
    <div className="admin-stack">
      <div>
        <p className="admin-caption">SHOWTIME MANAGEMENT</p>
        <h1 className="mt-3 text-4xl font-bold">Сеансы</h1>
      </div>

      {error && <p className="admin-error">{error}</p>}

      <form
        className="admin-card grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          saveSession();
        }}
      >
        <h2 className="text-2xl font-bold">
          {editId ? "Редактировать сеанс" : "Новый сеанс"}
        </h2>

        <select
          required
          value={form.movieId}
          onChange={(e) =>
            setForm({ ...form, movieId: e.target.value })
          }
        >
          <option value="">Выберите фильм</option>

          {movies.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>

        <select
          required
          value={form.hallId}
          onChange={(e) =>
            setForm({ ...form, hallId: e.target.value })
          }
        >
          <option value="">Выберите кинозал</option>

          {halls.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-5">
          <input
            required
            type="date"
            value={form.date}
            onChange={(e) =>
              setForm({ ...form, date: e.target.value })
            }
          />

          <input
            required
            type="time"
            value={form.time}
            onChange={(e) =>
              setForm({ ...form, time: e.target.value })
            }
          />
        </div>

        <div className="flex gap-3">
          <button disabled={saving} className="admin-primary">
            {saving
              ? "Сохранение..."
              : editId
              ? "Сохранить"
              : "Создать сеанс"}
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
              <th scope="col" role="columnheader">Фильм</th>
              <th scope="col" role="columnheader">Зал</th>
              <th scope="col" role="columnheader">Дата</th>
              <th scope="col" role="columnheader">Время</th>
              <th scope="col" role="columnheader">Действия</th>
            </tr>
          </thead>

          <tbody role="rowgroup">
            {sessions.map((e) => (
              <tr role="row" key={e.id}>
                <td role="cell" data-label="Фильм">
                  {movies.find((m) => m.id === e.movieId)?.title}
                </td>

                <td role="cell" data-label="Зал">
                  {halls.find((h) => h.id === e.hallId)?.name}
                </td>

                <td role="cell" data-label="Дата">{e.date}</td>
                <td role="cell" data-label="Время">{e.time}</td>

                <td role="cell" data-label="Действия">
                  <div className="flex gap-2">
                    <Link
                      href={`/sessions/${e.id}`}
                      className="admin-secondary"
                    >
                      3D-зал
                    </Link>

                    <button
                      className="admin-secondary"
                      onClick={() => {
                        setEditId(e.id);

                        setForm({
                          movieId: e.movieId,
                          hallId: e.hallId,
                          date: e.date,
                          time: e.time,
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
                      onClick={() => removeSession(e.id)}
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