"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";

import {
  getTicket,
  addTicket,
  editTicket,
  TicketInput,
} from "@/lib/admin";

import { getMovies, getSessions, getHalls } from "@/lib/api";
import { Movie, Session, Hall } from "@/lib/types";

export default function TicketForm({ id }: { id?: string }) {
  const router = useRouter();

  const [movies, setMovies] = useState<Movie[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);

  const [form, setForm] = useState<TicketInput>({
    sessionId: "",
    row: 1,
    seat: 1,
    type: "standard",
    price: 50,
    available: true,
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function getData() {
      try {
        const movies = await getMovies();
        const sessions = await getSessions();
        const halls = await getHalls();

        setMovies(movies);
        setSessions(sessions);
        setHalls(halls);

        if (id) {
          const ticket = await getTicket(id);

          setForm({
            sessionId: ticket.sessionId,
            row: ticket.row,
            seat: ticket.seat,
            type: ticket.type,
            price: ticket.price,
            available: ticket.available,
          });
        } else {
          setForm((e) => ({
            ...e,
            sessionId: sessions[0]?.id || "",
          }));
        }

        setReady(true);
      } catch {
        setError("Ошибка загрузки");
      } finally {
        setLoading(false);
      }
    }

    getData();
  }, [id]);

  const session = sessions.find(
    (e) => e.id === form.sessionId
  );

  const hall = halls.find(
    (e) => e.id === session?.hallId
  );

  async function handleSubmit() {
    setSaving(true);
    setError("");

    try {
      if (id) {
        await editTicket(id, form);
      } else {
        await addTicket(form);
      }

      router.push("/admin/tickets");
    } catch (error) {
      setError(
        axios.isAxiosError(error)
          ? error.response?.data?.message || "Ошибка сохранения"
          : "Ошибка сохранения"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Загрузка...</p>;

  if (!ready) return <p className="admin-error">{error}</p>;

  return (
    <div className="mx-auto max-w-2xl admin-stack">
      <Link href="/admin/tickets" className="text-neutral-400">
        ← Все билеты
      </Link>

      <h1 className="text-4xl font-bold">
        {id ? "Редактирование билета" : "Новый билет"}
      </h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="admin-card space-y-6"
      >
        <div>
          <label>Сеанс</label>

          <select
            required
            value={form.sessionId}
            onChange={(e) =>
              setForm({
                ...form,
                sessionId: e.target.value,
                row: 1,
                seat: 1,
              })
            }
            className="mt-2 w-full"
          >
            <option value="" disabled>Выберите сеанс</option>

            {sessions.map((e) => (
              <option key={e.id} value={e.id}>
                {movies.find((m) => m.id === e.movieId)?.title}
                {" — "}
                {halls.find((h) => h.id === e.hallId)?.name}
                {" — "}
                {e.date} {e.time}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label>Ряд</label>

            <input
              required
              type="number"
              min={1}
              max={hall?.rows}
              value={form.row}
              onChange={(e) =>
                setForm({
                  ...form,
                  row: Number(e.target.value),
                })
              }
              className="mt-2 w-full"
            />
          </div>

          <div>
            <label>Место</label>

            <input
              required
              type="number"
              min={1}
              max={hall?.seatsPerRow}
              value={form.seat}
              onChange={(e) =>
                setForm({
                  ...form,
                  seat: Number(e.target.value),
                })
              }
              className="mt-2 w-full"
            />
          </div>
        </div>

        <div>
          <label>Категория</label>

          <select
            value={form.type}
            onChange={(e) => {
              const type = e.target.value as TicketInput["type"];

              setForm({
                ...form,
                type,
                price:
                  type === "vip" ? 100 :
                  type === "promo" ? 25 : 50,
              });
            }}
            className="mt-2 w-full"
          >
            <option value="promo">Promo</option>
            <option value="standard">Standard</option>
            <option value="vip">VIP</option>
          </select>
        </div>

        <div>
          <label>Стоимость — TJS</label>

          <input
            required
            type="number"
            min={0}
            step="0.01"
            value={form.price}
            onChange={(e) =>
              setForm({
                ...form,
                price: Number(e.target.value),
              })
            }
            className="mt-2 w-full"
          />
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={form.available}
            onChange={(e) =>
              setForm({
                ...form,
                available: e.target.checked,
              })
            }
          />

          Место свободно
        </label>

        {error && <p className="admin-error">{error}</p>}

        <button
          disabled={saving || !form.sessionId}
          className="admin-primary w-full"
        >
          {saving
            ? "Сохранение..."
            : id
            ? "Сохранить изменения"
            : "Создать билет"}
        </button>
      </form>
    </div>
  );
}