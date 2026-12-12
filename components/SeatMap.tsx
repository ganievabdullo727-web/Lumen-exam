"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import axios from "axios";
import { useLocale, useTranslations } from "next-intl";

import { SeatData } from "@/lib/types";
import { getSeats } from "@/lib/api";

import {
  reserveTickets,
  Reservation,
} from "@/lib/reservations";

const Hall3D = dynamic(
  () => import("./Cinema3D").then((e) => e.Hall3D),
  { ssr: false }
);

const Ticket3D = dynamic(
  () => import("./PaperTicket3D").then((e) => e.Ticket3D),
  { ssr: false }
);

const mobileQuery = "(max-width: 800px)";
function subscribeToMobile(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function getMobileSnapshot() {
  return window.matchMedia(mobileQuery).matches;
}
function getDesktopSnapshot() {
  return false;
}

export default function SeatMap({ data }: { data: SeatData }) {
  const { hall, movie, session } = data;

  const t = useTranslations("Cinema");
  const locale = useLocale();

  const [tickets, setTickets] = useState(data.tickets);
  const [selected, setSelected] = useState<string[]>([]);
  const isMobile = useSyncExternalStore(
    subscribeToMobile, getMobileSnapshot, getDesktopSnapshot
  );
  const [modeOverride, setMode] = useState<"2d" | "3d" | null>(null);
  const mode = modeOverride ?? (isMobile ? "2d" : "3d");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reservation, setReservation] =
    useState<Reservation | null>(null);

  const labels = {
    ru: {
      reserve: "Забронировать",
      loading: "Бронирование...",
      success: "Бронирование подтверждено!",
      number: "Номер бронирования",
      new: "Новое бронирование",
      error: "Не удалось забронировать места",
      notice: "Бронирование без онлайн-оплаты",
    },
    tg: {
      reserve: "Брон кардан",
      loading: "Бронкунӣ...",
      success: "Бронкунӣ тасдиқ шуд!",
      number: "Рақами брон",
      new: "Бронкунии нав",
      error: "Брон кардани ҷойҳо имконнопазир шуд",
      notice: "Бронкунӣ бе пардохти онлайн",
    },
    en: {
      reserve: "Reserve tickets",
      loading: "Reserving...",
      success: "Reservation confirmed!",
      number: "Reservation number",
      new: "New reservation",
      error: "Reservation failed",
      notice: "Reservation without online payment",
    },
  };

  const text =
    labels[locale as keyof typeof labels] || labels.ru;

  function selectSeat(id: string) {
    if (loading) return;

    const ticket = tickets.find((e) => e.id === id);

    if (!ticket?.available) return;

    setReservation(null);
    setError("");

    setSelected((old) =>
      old.includes(id)
        ? old.filter((e) => e !== id)
        : [...old, id]
    );
  }

  const selectedTickets = tickets.filter(
    (e) => e.available && selected.includes(e.id)
  );

  const total = selectedTickets.reduce(
    (sum, e) => sum + e.price,
    0
  );

  async function handleReserve() {
    if (!selectedTickets.length || loading) return;

    setLoading(true);
    setError("");

    try {
      const result = await reserveTickets(
        session.id,
        selectedTickets.map((e) => e.id)
      );

      const reservedIds = result.seats.map((e) => e.id);

      setTickets((old) =>
        old.map((e) =>
          reservedIds.includes(e.id)
            ? { ...e, available: false }
            : e
        )
      );

      setReservation(result);
      setSelected([]);
    } catch (error) {
      setError(
        axios.isAxiosError(error)
          ? error.response?.data?.message || text.error
          : text.error
      );

      try {
        const updated = await getSeats(session.id);

        setTickets(updated.tickets);

        setSelected((old) =>
          old.filter((id) =>
            updated.tickets.some(
              (e) => e.id === id && e.available
            )
          )
        );
      } catch {
        // Сохраняем текущую схему при ошибке обновления
      }
    } finally {
      setLoading(false);
    }
  }

  const colors = {
    promo: "bg-[#32664a]",
    standard: "bg-[#a31d27]",
    vip: "bg-[#be9451]",
  };

  const previewTicket = reservation
    ? tickets.find((e) => e.id === reservation.seats[0]?.id)
    : selectedTickets[selectedTickets.length - 1];

  return (
    <div className="lumen-seat-map cinema-dark space-y-6 rounded-3xl bg-[#101010] p-5 text-white md:p-8">

      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <p className="text-xs tracking-[0.3em] text-[#d6b583]">
            LUMEN EXPERIENCE
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {hall.name}
          </h2>
        </div>

        <div className="flex gap-2 rounded-2xl bg-[#202020] p-2">
          {(["2d", "3d"] as const).map((e) => (
            <button
              key={e}
              onClick={() => setMode(e)}
              className={`rounded-xl px-6 py-3 transition-all ${
                mode === e
                  ? "bg-[#e53632] text-white"
                  : "text-neutral-400"
              }`}
            >
              {e.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {mode === "3d" ? (
        <Hall3D
          data={{ ...data, tickets }}
          selected={selected}
          onSelect={selectSeat}
        />
      ) : (
        <div className="lumen-seat-grid overflow-x-auto rounded-3xl bg-[#080809] p-6">

          <div className="lumen-seat-screen mx-auto mb-12 w-4/5 rounded-full bg-[#eee1ce] py-2 text-center text-black">
            {t("screen")}
          </div>

          <div className="lumen-seat-rows mx-auto w-max">

            {Array.from({ length: hall.rows }).map((_, row) => (
              <div
                key={row}
                className="lumen-seat-row mb-4 flex items-center gap-2"
              >
                <span className="lumen-seat-number w-8 text-neutral-500">
                  {row + 1}
                </span>

                {Array.from({
                  length: hall.seatsPerRow,
                }).map((_, seat) => {
                  const ticket = tickets.find(
                    (e) =>
                      e.row === row + 1 &&
                      e.seat === seat + 1
                  );

                  const side = Math.floor(
                    hall.seatsPerRow * 0.3
                  );

                  return (
                    <button
                      key={seat}
                      disabled={!ticket?.available || loading}
                      onClick={() =>
                        ticket && selectSeat(ticket.id)
                      }
                      style={{
                        marginLeft:
                          seat === side ||
                          seat === hall.seatsPerRow - side
                            ? "var(--lumen-seat-aisle, 18px)"
                            : 0,
                      }}
                      className={`lumen-seat h-10 w-10 rounded-t-xl rounded-b-md border-b-4 border-black/40 transition-all ${
                        !ticket?.available
                          ? "bg-neutral-800"
                          : selected.includes(ticket.id)
                          ? "bg-[#f5ddb0] text-black"
                          : colors[ticket.type]
                      }`}
                    >
                      {seat + 1}
                    </button>
                  );
                })}
              </div>
            ))}

          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-6 text-sm">
        <span className="text-green-500">● Promo</span>
        <span className="text-red-500">● Standard</span>
        <span className="text-[#d6b583]">● VIP</span>
        <span className="text-[#f5ddb0]">● {t("selected")}</span>
        <span className="text-neutral-500">● {t("unavailable")}</span>
      </div>

      <div className="lumen-seat-summary grid gap-6 lg:grid-cols-2">

        <section className="space-y-5 rounded-3xl border border-white/10 bg-[#151515] p-6">

          <h2 className="text-2xl font-bold">
            {t("selectedSeats")}
          </h2>

          {reservation ? (
            <div className="cinema-enter space-y-5 rounded-2xl border border-green-500/25 bg-green-500/10 p-6">

              <div className="grid h-14 w-14 place-items-center rounded-full bg-green-600 text-3xl">
                ✓
              </div>

              <h2 className="text-2xl font-bold text-green-400">
                {text.success}
              </h2>

              <p className="text-sm text-neutral-400">
                {text.number}
              </p>

              <p className="break-all font-mono text-xs">
                {reservation.id}
              </p>

              <h3 className="text-3xl font-bold text-[#d6b583]">
                {reservation.total} TJS
              </h3>

              <button
                onClick={() => setReservation(null)}
                className="w-full rounded-xl bg-green-700 p-4"
              >
                {text.new}
              </button>

            </div>
          ) : (
            <>
              {selectedTickets.length === 0 && (
                <p className="text-neutral-500">
                  {t("chooseSeat")}
                </p>
              )}

              {selectedTickets.map((e) => (
                <div
                  key={e.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-4"
                >
                  <div>
                    <p>
                      {t("row")} {e.row} · {t("seat")} {e.seat}
                    </p>

                    <p className="text-xs uppercase text-[#d6b583]">
                      {e.type}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <strong>{e.price} TJS</strong>

                    <button
                      disabled={loading}
                      onClick={() => selectSeat(e.id)}
                      className="text-xl text-red-500"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}

              <div className="border-t border-white/10 pt-5">
                <p className="text-neutral-500">{t("total")}</p>

                <h2 className="mt-2 text-4xl font-bold text-[#d6b583]">
                  {total} TJS
                </h2>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-red-500/10 p-4 text-red-400">
                  {error}
                </p>
              )}

              <button
                disabled={loading || selectedTickets.length === 0}
                onClick={handleReserve}
                className="w-full rounded-xl bg-[#e53632] py-4 font-bold transition-all hover:bg-red-700 disabled:opacity-40"
              >
                {loading ? text.loading : `${text.reserve} →`}
              </button>

              <button
                disabled={loading}
                onClick={() => setSelected([])}
                className="w-full rounded-xl border border-white/15 py-3 transition hover:bg-white/10"
              >
                {t("clear")}
              </button>

              <p className="text-center text-xs text-neutral-500">
                {text.notice}
              </p>
            </>
          )}

        </section>

        <section className="rounded-3xl border border-white/10 bg-[#151515] p-6">

          <h2 className="mb-5 text-2xl font-bold">
            {t("ticket")}
          </h2>

          {previewTicket ? (
            <Ticket3D
              ticket={previewTicket}
              movie={movie.title}
            />
          ) : (
            <div className="grid h-[340px] place-items-center rounded-2xl bg-[#0c0c0c] text-center text-neutral-500">
              {t("ticketEmpty")}
            </div>
          )}

        </section>

      </div>
    </div>
  );
}