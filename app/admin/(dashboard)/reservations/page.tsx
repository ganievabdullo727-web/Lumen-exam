"use client";

import { useEffect, useState } from "react";
import axios from "axios";

import {
  getManagedReservations,
  getManagedReservation,
  editReservation,
  deleteReservation,
  type ManagedReservation,
} from "@/lib/reservationManagement";

import { Ticket } from "@/lib/types";
import CinemaLoader from "@/components/CinemaLoader";

export default function ReservationsPage() {
  const [reservations, setReservations] =
    useState<ManagedReservation[]>([]);

  const [editing, setEditing] =
    useState<ManagedReservation | null>(null);

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  const [deleting, setDeleting] =
    useState<ManagedReservation | null>(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    setReservations(
      await getManagedReservations()
    );
  }

  function showError(error: unknown) {
    if (axios.isAxiosError(error)) {
      setError(
        error.response?.data?.message ||
          "Ошибка подключения"
      );
    } else {
      setError("Не удалось выполнить запрос");
    }
  }

  useEffect(() => {
    load()
      .catch(showError)
      .finally(() => setLoading(false));
  }, []);

  // Открываем редактирование

  async function openEdit(id: string) {
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const data = await getManagedReservation(id);

      setEditing(data.reservation);
      setTickets(data.tickets);

      setSelected(
        data.reservation.seats.map((e) =>
          String(e.id)
        )
      );
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  function toggleTicket(ticket: Ticket) {
    const id = String(ticket.id);

    setSelected((old) =>
      old.includes(id)
        ? old.filter((e) => e !== id)
        : [...old, id]
    );
  }

  // Сохраняем бронирование

  async function save() {
    if (!editing || !selected.length) return;

    setBusy(true);
    setError("");

    try {
      await editReservation(editing.id, selected);

      await load();

      setEditing(null);
      setSuccess("Бронирование обновлено");
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  // Отмена бронирования

  async function remove() {
    if (!deleting) return;

    setBusy(true);
    setError("");

    try {
      await deleteReservation(deleting.id);

      await load();

      setDeleting(null);
      setSuccess("Бронирование отменено. Места освобождены.");
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  const filtered = reservations.filter((e) =>
    `${e.movie} ${e.hall}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const selectedTickets = tickets.filter((e) =>
    selected.includes(String(e.id))
  );

  const total = selectedTickets.reduce(
    (sum, e) => sum + e.price,
    0
  );

  const rows = Array.from(
    new Set(tickets.map((e) => e.row))
  ).sort((a, b) => a - b);

  if (loading) return <CinemaLoader />;

  return (
    <div className="admin-stack">

      {/* Заголовок */}

      <section className="admin-banner">

        <p className="admin-caption">
          LUMEN / RESERVATION MANAGEMENT
        </p>

        <h1>
          Бронирования<span>.</span>
        </h1>

        <p className="admin-banner-description">
          Управляйте билетами, изменяйте места
          и отменяйте бронирования.
        </p>

        <div className="mt-8 text-4xl font-bold text-[#d6b583]">
          {reservations.length}
        </div>

      </section>

      {error && (
        <div role="alert" className="admin-error">
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-green-500/20 bg-green-500/10 p-5 text-green-400"
        >
          ✓ {success}
        </div>
      )}

      {/* Поиск */}

      <div className="admin-card">

        <input
          className="w-full"
          placeholder="Поиск фильма или кинозала..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      {/* Бронирования */}

      {filtered.map((reservation) => (
        <article
          key={reservation.id}
          className="admin-card"
        >

          <div className="flex flex-wrap items-center justify-between gap-5">

            <div>

              <p className="admin-caption">
                LUMEN / RESERVED
              </p>

              <h2 className="mt-3 text-3xl font-bold">
                {reservation.movie}
              </h2>

              <p className="mt-3 text-sm text-neutral-400">
                {reservation.hall}
                {" • "}
                {reservation.date}
                {" • "}
                {reservation.time}
              </p>

            </div>

            <div className="text-3xl font-bold text-[#d6b583]">
              {reservation.total} TJS
            </div>

          </div>

          {/* Бумажные билеты */}

          <div className="my-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {reservation.seats.map((ticket) => (
              <div
                key={ticket.id}
                className="group relative overflow-hidden rounded-xl bg-[#e6d9bf] p-5 text-[#292018] shadow-lg transition-all duration-500 hover:-translate-y-2 hover:rotate-1"
              >

                <div className="mb-5 flex items-center justify-between border-b border-dashed border-[#927957] pb-3">

                  <span className="font-black tracking-widest">
                    LUMEN
                  </span>

                  <span className="rounded-md bg-[#a42129] px-3 py-1 text-xs font-bold uppercase text-white">
                    {ticket.type}
                  </span>

                </div>

                <h3 className="font-bold">
                  {reservation.movie}
                </h3>

                <div className="my-5 grid grid-cols-3 gap-3">

                  <div>
                    <p className="text-xs">Ряд</p>
                    <strong className="text-2xl">
                      {ticket.row}
                    </strong>
                  </div>

                  <div>
                    <p className="text-xs">Место</p>
                    <strong className="text-2xl">
                      {ticket.seat}
                    </strong>
                  </div>

                  <div>
                    <p className="text-xs">Цена</p>
                    <strong>{ticket.price} TJS</strong>
                  </div>

                </div>

                <div className="border-t border-dashed border-[#927957] pt-4">

                  <div
                    aria-hidden="true"
                    className="h-9 opacity-70"
                    style={{
                      background:
                        "repeating-linear-gradient(90deg, #292018 0px 2px, transparent 2px 5px, #292018 5px 6px, transparent 6px 10px)",
                    }}
                  />

                </div>

              </div>
            ))}

          </div>

          {/* EDIT / DELETE */}

          <div className="flex flex-wrap items-center gap-4">

            <button
              disabled={busy}
              onClick={() => openEdit(reservation.id)}
              className="admin-primary"
            >
              ✎ Редактировать
            </button>

            <button
              disabled={busy}
              onClick={() => {
                setError("");
                setDeleting(reservation);
              }}
              className="admin-danger"
            >
              Отменить бронирование
            </button>

            <span className="admin-status">
              ● Забронировано
            </span>

          </div>

        </article>
      ))}

      {!filtered.length && (
        <div className="admin-card admin-empty">
          Бронирования не найдены
        </div>
      )}

      {/* EDIT DIALOG */}

      {editing && (
        <div className="admin-modal fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/80 p-5 backdrop-blur-sm">

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-title"
            className="admin-card cinema-enter max-h-[90vh] w-full max-w-4xl overflow-y-auto !p-8"
          >

            <div className="mb-8 flex items-center justify-between gap-5">

              <div>

                <p className="admin-caption">
                  EDIT RESERVATION
                </p>

                <h2
                  id="edit-title"
                  className="mt-3 text-3xl font-bold"
                >
                  {editing.movie}
                </h2>

              </div>

              <button
                disabled={busy}
                onClick={() => setEditing(null)}
                className="admin-secondary"
              >
                ✕
              </button>

            </div>

            <div className="mb-10 rounded-t-[50%] border-t-4 border-[#d6b583] bg-[#d6b583]/10 p-5 text-center text-xs tracking-[0.5em] text-[#d6b583]">
              ЭКРАН
            </div>

            {/* Кресла */}

            <div className="admin-seat-grid space-y-3 overflow-x-auto pb-4">

              {rows.map((row) => (
                <div
                  key={row}
                  className="admin-seat-row flex min-w-max items-center justify-center gap-2"
                >

                  <span className="admin-seat-number mr-3 w-6 text-sm text-neutral-500">
                    {row}
                  </span>

                  {tickets
                    .filter((e) => e.row === row)
                    .sort((a, b) => a.seat - b.seat)
                    .map((ticket) => {
                      const active = selected.includes(
                        String(ticket.id)
                      );

                      const own = editing.seats.some(
                        (e) => e.id === ticket.id
                      );

                      const disabled =
                        !ticket.available && !own;

                      return (
                        <button
                          key={ticket.id}
                          disabled={disabled || busy}
                          onClick={() => toggleTicket(ticket)}
                          aria-pressed={active}
                          title={`Ряд ${ticket.row}, место ${ticket.seat}, ${ticket.price} TJS`}
                          className={`admin-seat h-11 w-11 shrink-0 rounded-t-xl border-b-4 text-xs font-bold transition-all duration-300 ${
                            disabled
                              ? "cursor-not-allowed border-neutral-700 bg-neutral-800 text-neutral-600"
                              : active
                              ? "scale-105 border-[#9a783f] bg-[#d6b583] text-black shadow-[0_0_15px_#d6b58340]"
                              : ticket.type === "vip"
                              ? "border-yellow-700 bg-yellow-600 text-white"
                              : ticket.type === "promo"
                              ? "border-green-900 bg-green-700 text-white"
                              : "border-red-900 bg-red-700 text-white"
                          }`}
                        >
                          {ticket.seat}
                        </button>
                      );
                    })}

                </div>
              ))}

            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-5 text-xs">

              <span className="text-green-500">● Promo</span>
              <span className="text-red-500">● Standard</span>
              <span className="text-yellow-600">● VIP</span>
              <span className="text-[#d6b583]">● Выбрано</span>
              <span className="text-neutral-500">● Недоступно</span>

            </div>

            {/* Выбранные билеты */}

            <div className="mt-8 space-y-3">

              {selectedTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 p-4"
                >

                  <div>
                    Ряд {ticket.row} • Место {ticket.seat}
                  </div>

                  <div className="flex items-center gap-4">

                    <strong className="text-[#d6b583]">
                      {ticket.price} TJS
                    </strong>

                    <button
                      disabled={busy}
                      onClick={() => toggleTicket(ticket)}
                      className="admin-danger"
                    >
                      ✕
                    </button>

                  </div>

                </div>
              ))}

            </div>

            {error && (
              <p className="admin-error mt-5">
                {error}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-6">

              <div>

                <p className="text-sm text-neutral-400">
                  Общая стоимость
                </p>

                <h3 className="mt-2 text-3xl font-bold text-[#d6b583]">
                  {total} TJS
                </h3>

              </div>

              <div className="flex flex-wrap gap-3">

                <button
                  disabled={busy}
                  onClick={() => setEditing(null)}
                  className="admin-secondary"
                >
                  Назад
                </button>

                <button
                  disabled={busy || !selected.length}
                  onClick={save}
                  className="admin-primary"
                >
                  {busy ? "Сохранение..." : "Сохранить изменения"}
                </button>

              </div>

            </div>

            {!selected.length && (
              <p className="mt-4 text-sm text-neutral-400">
                Выберите хотя бы одно место или отмените
                бронирование полностью.
              </p>
            )}

          </section>

        </div>
      )}

      {/* DELETE DIALOG */}

      {deleting && (
        <div className="admin-modal fixed inset-0 z-[100] grid place-items-center bg-black/80 p-5 backdrop-blur-sm">

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="admin-card cinema-enter w-full max-w-lg !p-8"
          >

            <div className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-red-500/10 text-3xl text-red-500">
              !
            </div>

            <h2
              id="delete-title"
              className="text-2xl font-bold"
            >
              Отменить бронирование?
            </h2>

            <p className="my-5 leading-7 text-neutral-400">
              Все места на фильм {deleting.movie}
              снова станут доступными для бронирования.
            </p>

            {error && (
              <p className="admin-error mb-5">
                {error}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-3">

              <button
                disabled={busy}
                onClick={() => setDeleting(null)}
                className="admin-secondary"
              >
                Назад
              </button>

              <button
                disabled={busy}
                onClick={remove}
                className="admin-danger"
              >
                {busy ? "Удаление..." : "Подтвердить отмену"}
              </button>

            </div>

          </section>

        </div>
      )}

    </div>
  );
}