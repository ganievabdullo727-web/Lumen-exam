"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

import { getTickets, deleteTicket } from "@/lib/admin";
import { getMovies, getSessions, getHalls } from "@/lib/api";

import {
  Ticket,
  Movie,
  Session,
  Hall,
} from "@/lib/types";

const Ticket3D = dynamic(
  () => import("@/components/PaperTicket3D").then((e) => e.Ticket3D),
  { ssr: false }
);

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);

  const [sessionId, setSessionId] = useState("");
  const [type, setType] = useState("");
  const [preview, setPreview] = useState<Ticket | null>(null);
  const [limit, setLimit] = useState(80);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getData() {
      try {
        setTickets(await getTickets());
        setMovies(await getMovies());
        setSessions(await getSessions());
        setHalls(await getHalls());
      } catch {
        setError("Ошибка загрузки данных");
      }
    }

    getData();
  }, []);

  function getMovieTitle(ticket: Ticket) {
    const session = sessions.find(
      (e) => e.id === ticket.sessionId
    );

    return movies.find(
      (e) => e.id === session?.movieId
    )?.title || "";
  }

  async function handleDelete(id: string) {
    if (!confirm("Удалить билет?")) return;

    try {
      await deleteTicket(id);

      setTickets(await getTickets());

      if (preview?.id === id) {
        setPreview(null);
      }

      setError("");
    } catch {
      setError("Ошибка удаления");
    }
  }

  const filtered = tickets.filter(
    (e) =>
      (!sessionId || e.sessionId === sessionId) &&
      (!type || e.type === type)
  );

  return (
    <div className="admin-stack">

      <div className="flex flex-wrap items-center justify-between gap-5">

        <div>
          <p className="admin-caption">
            LUMEN / TICKET MANAGEMENT
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            Управление билетами
          </h1>

          <p className="mt-2 text-neutral-500">
            Всего: {tickets.length}
          </p>
        </div>

        <Link
          href="/admin/tickets/new"
          className="admin-primary"
        >
          + Добавить билет
        </Link>

      </div>

      {error && <p className="admin-error">{error}</p>}

      {preview && (
        <section className="admin-card">

          <div className="mb-5 flex justify-between">

            <h2 className="text-2xl font-bold">
              3D Ticket Preview
            </h2>

            <button
              onClick={() => setPreview(null)}
              className="admin-secondary"
            >
              Закрыть
            </button>

          </div>

          <Ticket3D
            ticket={preview}
            movie={getMovieTitle(preview)}
          />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

            <p>
              Ряд {preview.row} · Место {preview.seat} ·
              {" "}{preview.price} TJS
            </p>

            <Link
              href={`/admin/tickets/${preview.id}/edit`}
              className="admin-primary"
            >
              Редактировать
            </Link>

          </div>

        </section>
      )}

      <div className="admin-card flex flex-wrap gap-4">

        <select
          value={sessionId}
          onChange={(e) => {
            setSessionId(e.target.value);
            setLimit(80);
          }}
        >
          <option value="">Все сеансы</option>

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

        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setLimit(80);
          }}
        >
          <option value="">Все категории</option>
          <option value="promo">Promo</option>
          <option value="standard">Standard</option>
          <option value="vip">VIP</option>
        </select>

      </div>

      <div className="admin-table-scroll overflow-x-auto rounded-2xl border">

        <table className="admin-table" role="table">

          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Фильм</th>
              <th scope="col" role="columnheader">Ряд</th>
              <th scope="col" role="columnheader">Место</th>
              <th scope="col" role="columnheader">Категория</th>
              <th scope="col" role="columnheader">Цена</th>
              <th scope="col" role="columnheader">Статус</th>
              <th scope="col" role="columnheader">Действия</th>
            </tr>
          </thead>

          <tbody role="rowgroup">

            {filtered.slice(0, limit).map((e) => (
              <tr role="row" key={e.id}>

                <td role="cell" data-label="Фильм">{getMovieTitle(e)}</td>

                <td role="cell" data-label="Ряд">{e.row}</td>

                <td role="cell" data-label="Место">{e.seat}</td>

                <td role="cell" data-label="Категория" className={
                  e.type === "vip"
                    ? "text-[#d6b583]"
                    : e.type === "promo"
                    ? "text-green-500"
                    : "text-red-400"
                }>
                  {e.type.toUpperCase()}
                </td>

                <td role="cell" data-label="Цена">{e.price} TJS</td>

                <td role="cell" data-label="Статус">
                  {e.available ? "Свободно" : "Занято"}
                </td>

                <td role="cell" data-label="Действия">
                  <div className="flex gap-2">

                    <button
                      onClick={() => {
                        setPreview(e);
                        window.scrollTo({
                          top: 0,
                          behavior: "smooth",
                        });
                      }}
                      className="admin-secondary"
                    >
                      3D
                    </button>

                    <Link
                      href={`/admin/tickets/${e.id}/edit`}
                      className="admin-secondary"
                    >
                      Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(e.id)}
                      className="admin-danger"
                    >
                      Delete
                    </button>

                  </div>
                </td>

              </tr>
            ))}

          </tbody>

        </table>

        {filtered.length === 0 && (
          <p className="p-8 text-center text-neutral-500">
            Билеты не найдены
          </p>
        )}

      </div>

      {limit < filtered.length && (
        <button
          onClick={() => setLimit(limit + 80)}
          className="admin-secondary"
        >
          Показать ещё
        </button>
      )}

    </div>
  );
}