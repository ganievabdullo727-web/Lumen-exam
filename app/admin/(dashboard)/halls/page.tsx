"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getHalls, getSessions } from "@/lib/api";
import { Hall, Session } from "@/lib/types";

export default function HallsAdmin() {
  const [halls, setHalls] = useState<Hall[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getData() {
      try {
        setHalls(await getHalls());
        setSessions(await getSessions());
      } catch {
        setError("Ошибка загрузки кинозалов");
      }
    }

    getData();
  }, []);

  return (
    <div className="admin-stack">

      <div>
        <p className="admin-caption">CINEMA HALLS</p>
        <h1 className="mt-3 text-4xl font-bold">Кинозалы</h1>
      </div>

      {error && <p className="admin-error">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-2">

        {halls.map((e) => {
          const hallSessions = sessions.filter(
            (s) => s.hallId === e.id
          );

          return (
            <section key={e.id} className="admin-card">

              <div className="mb-6 rounded-2xl bg-[#090909] p-6">

                <div className="mx-auto mb-6 h-2 w-4/5 rounded-full bg-[#d6b583] shadow-[0_0_20px_#d6b58350]" />

                {Array.from({ length: e.rows }).map((_, row) => (
                  <div key={row} className="mb-2 flex justify-center gap-1">

                    {Array.from({
                      length: e.seatsPerRow,
                    }).map((_, seat) => (
                      <div
                        key={seat}
                        className="h-3 w-4 rounded-t-md border-b-2 border-[#570b0c] bg-[#a91c24]"
                      />
                    ))}

                  </div>
                ))}

              </div>

              <h2 className="mb-6 text-3xl font-bold">
                {e.name}
              </h2>

              <div className="mb-6 grid grid-cols-3 gap-3">

                <div>
                  <p className="text-xs text-neutral-500">Ряды</p>
                  <strong className="text-2xl">{e.rows}</strong>
                </div>

                <div>
                  <p className="text-xs text-neutral-500">Места</p>
                  <strong className="text-2xl">
                    {e.rows * e.seatsPerRow}
                  </strong>
                </div>

                <div>
                  <p className="text-xs text-neutral-500">Сеансы</p>
                  <strong className="text-2xl">
                    {hallSessions.length}
                  </strong>
                </div>

              </div>

              {hallSessions[0] && (
                <Link
                  href={`/sessions/${hallSessions[0].id}`}
                  className="admin-primary w-full"
                >
                  Исследовать 3D-кинозал →
                </Link>
              )}

            </section>
          );
        })}

      </div>
    </div>
  );
}