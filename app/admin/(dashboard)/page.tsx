"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getMovies, getSessions, getHalls } from "@/lib/api";
import { getTickets } from "@/lib/admin";

import {
  getReservations,
  Reservation,
} from "@/lib/reservations";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reservations, setReservations] =
    useState<Reservation[]>([]);

  const [stats, setStats] = useState({
    movies: 0,
    sessions: 0,
    tickets: 0,
    halls: 0,
    available: 0,
    reservations: 0,
    total: 0,
  });

  useEffect(() => {
    async function getData() {
      try {
        const [movies, sessions, halls, tickets, bookings] =
          await Promise.all([
            getMovies(),
            getSessions(),
            getHalls(),
            getTickets(),
            getReservations(),
          ]);

        setStats({
          movies: movies.length,
          sessions: sessions.length,
          halls: halls.length,
          tickets: tickets.length,
          available: tickets.filter((e) => e.available).length,
          reservations: bookings.length,
          total: bookings.reduce((sum, e) => sum + e.total, 0),
        });

        setReservations(
          [...bookings].sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          )
        );
      } catch {
        setError("Не удалось загрузить статистику");
      } finally {
        setLoading(false);
      }
    }

    getData();
  }, []);

  const cards = [
    {
      title: "Фильмы",
      value: stats.movies,
      icon: "▣",
      href: "/admin/movies",
    },
    {
      title: "Сеансы",
      value: stats.sessions,
      icon: "◷",
      href: "/admin/sessions",
    },
    {
      title: "Всего билетов",
      value: stats.tickets,
      icon: "▤",
      href: "/admin/tickets",
    },
    {
      title: "Свободные места",
      value: stats.available,
      icon: "◎",
      href: "/admin/tickets",
    },
    {
      title: "Бронирования",
      value: stats.reservations,
      icon: "✓",
      href: "/admin/reservations",
    },
    {
      title: "Кинозалы",
      value: stats.halls,
      icon: "▦",
      href: "/admin/halls",
    },
  ];

  const occupancy = stats.tickets
    ? Math.round(
        ((stats.tickets - stats.available) / stats.tickets) * 100
      )
    : 0;

  return (
    <div className="admin-stack">

      <section className="admin-banner">

        <div className="admin-banner-content">

          <p className="admin-caption">
            LUMEN / CONTROL CENTER
          </p>

          <h1>
            За кулисами<span>.</span>
          </h1>

          <p className="admin-banner-description">
            Управляйте фильмами, кинозалами, билетами
            и бронированиями в одном месте.
          </p>

          <div className="admin-banner-actions">
            <Link href="/admin/sessions" className="admin-primary">
              Управление сеансами ↗
            </Link>

            <Link href="/movies" className="admin-secondary">
              Смотреть афишу
            </Link>
          </div>

        </div>

        <div className="admin-banner-visual" aria-hidden="true">
          L.
        </div>

      </section>

      {error && <p className="admin-error">{error}</p>}

      <div className="admin-section-heading">
        <div>
          <p className="admin-caption">ANALYTICS</p>
          <h2>Статистика кинотеатра</h2>
        </div>
      </div>

      <div className="admin-stats">

        {cards.map((e, index) => (
          <Link
            key={e.title}
            href={e.href}
            className="admin-stat"
            style={{ "--card-delay": `${index * 75}ms` } as React.CSSProperties}
          >
            <div className="admin-stat-top">
              <span className="admin-stat-icon">{e.icon}</span>
              <span className="admin-stat-arrow">↗</span>
            </div>

            <p>{e.title}</p>

            <h2>{loading ? "..." : error ? "—" : e.value}</h2>

          </Link>
        ))}

      </div>

      <div className="admin-overview-grid">

        <section className="admin-card admin-revenue">

          <p className="admin-caption">RESERVATION VALUE</p>

          <h2 className="admin-revenue-value">
            {loading ? "..." : error ? "—" : stats.total}
            <small> TJS</small>
          </h2>

          <p>Общая стоимость бронирований</p>

          <div className="admin-graph" aria-hidden="true">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                style={{
                  height: `${25 + ((i * 17) % 75)}%`,
                  animationDelay: `${i * 45}ms`,
                }}
              />
            ))}
          </div>

        </section>

        <section className="admin-card admin-occupancy">

          <p className="admin-caption">SEAT AVAILABILITY</p>

          <h2>{loading || error ? "—" : `${occupancy}%`}</h2>

          <p>Недоступные места</p>

          <div
            className="admin-progress"
            role="progressbar"
            aria-label="Недоступные места"
            aria-valuenow={occupancy}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div style={{ width: `${occupancy}%` }} />
          </div>

          <Link href="/admin/tickets" className="admin-secondary">
            Управление билетами ↗
          </Link>

        </section>

      </div>

      <section className="admin-card">

        <div className="admin-section-heading">
          <div>
            <p className="admin-caption">RECENT ACTIVITY</p>
            <h2>Последние бронирования</h2>
          </div>

          <Link
            href="/admin/reservations"
            className="admin-secondary"
          >
            Все бронирования ↗
          </Link>
        </div>

        {loading ? (
          <p className="admin-empty">Загрузка...</p>
        ) : error ? (
          <p className="admin-empty">Данные недоступны</p>
        ) : reservations.length === 0 ? (
          <p className="admin-empty">Бронирований пока нет</p>
        ) : (
          <div className="admin-table-scroll admin-table-wrap">

            <table className="admin-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">Фильм</th>
                  <th scope="col" role="columnheader">Кинозал</th>
                  <th scope="col" role="columnheader">Места</th>
                  <th scope="col" role="columnheader">Сумма</th>
                  <th scope="col" role="columnheader">Статус</th>
                </tr>
              </thead>

              <tbody role="rowgroup">
                {reservations.slice(0, 5).map((e) => (
                  <tr role="row" key={e.id}>
                    <td role="cell" data-label="Фильм">{e.movie}</td>
                    <td role="cell" data-label="Кинозал">{e.hall}</td>
                    <td role="cell" data-label="Места">{e.seats.length}</td>
                    <td role="cell" data-label="Сумма">{e.total} TJS</td>
                    <td role="cell" data-label="Статус">
                      <span className="admin-status">
                        ● Подтверждено
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </section>

    </div>
  );
}