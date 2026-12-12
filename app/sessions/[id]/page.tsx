import Link from "next/link";
import { getSeats } from "@/lib/api";
import SeatMap from "@/components/SeatMap";

export const dynamic = "force-dynamic";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getSeats(id);

  const links = [
    {
      name: "← К фильму",
      href: `/movies/${data.movie.id}`,
    },
    {
      name: "Афиша",
      href: "/movies",
    },
    {
      name: "Расписание",
      href: "/schedule",
    },
  ];

  return (
    <main className="lumen-session-page cinema-enter mx-auto max-w-[1800px] px-5 py-6 lg:px-10">

      {/* Быстрая навигация */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#151515] p-4 text-white">

        <nav className="flex flex-wrap gap-2">

          {links.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className="rounded-xl px-4 py-3 text-sm text-neutral-400 transition hover:bg-white/5 hover:text-white"
            >
              {e.name}
            </Link>
          ))}

        </nav>

        <div className="flex flex-wrap gap-3">

          <Link
            href="/admin/tickets"
            className="rounded-xl border border-[#d6b583]/30 px-5 py-3 text-sm text-[#d6b583] transition hover:bg-[#d6b583]/10"
          >
            ▤ Управление билетами
          </Link>

          <Link
            href="/admin"
            className="rounded-xl bg-[#e53632] px-5 py-3 text-sm font-semibold transition hover:bg-red-700"
          >
            ◈ Dashboard ↗
          </Link>

        </div>

      </div>

      {/* Информация о фильме */}

      <section className="lumen-session-info my-8 flex flex-wrap items-end justify-between gap-6">

        <div>

          <p className="mb-4 text-xs tracking-[0.35em] text-[#d6b583]">
            LUMEN / CINEMA EXPERIENCE
          </p>

          <h1 className="text-5xl font-black tracking-tight md:text-7xl">
            {data.movie.title}
          </h1>

          <p className="mt-5 text-sm text-neutral-400">
            {data.movie.duration} мин.
            {" · "}
            ★ {data.movie.rating}
            {" · "}
            {data.movie.genre}
          </p>

        </div>

        <div className="flex flex-wrap gap-3 text-white">

          {[
            { label: "КИНОЗАЛ", value: data.hall.name },
            { label: "ДАТА", value: data.session.date },
            { label: "НАЧАЛО", value: data.session.time },
          ].map((e) => (
            <div
              key={e.label}
              className="rounded-xl border border-white/10 bg-[#151515] px-5 py-4"
            >
              <p className="text-[10px] tracking-widest text-neutral-500">
                {e.label}
              </p>

              <p className="mt-2 font-bold">
                {e.value}
              </p>
            </div>
          ))}

        </div>

      </section>

      {/* Интерактивный кинозал */}

      <SeatMap key={id} data={data} />

    </main>
  );
}