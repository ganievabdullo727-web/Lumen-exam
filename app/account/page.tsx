"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { useLocale } from "next-intl";

import {
  getClient,
  logoutClient,
  type Account,
} from "@/lib/auth";

import CinemaLoader from "@/components/CinemaLoader";

export default function AccountPage() {
  const router = useRouter();
  const locale = useLocale();

  const [user, setUser] = useState<Account | null>(null);
  const [error, setError] = useState(false);

  const labels =
    locale === "en"
      ? [
          "Welcome",
          "Your personal account",
          "Movies",
          "Schedule",
          "Sign out",
          "Connection error",
        ]
      : locale === "tg"
      ? [
          "Хуш омадед",
          "Ҳуҷраи шахсӣ",
          "Филмҳо",
          "Ҷадвал",
          "Баромадан",
          "Хатогии пайвастшавӣ",
        ]
      : [
          "Добро пожаловать",
          "Ваш личный кабинет",
          "Афиша",
          "Расписание",
          "Выйти",
          "Ошибка подключения",
        ];

  useEffect(() => {
    let active = true;

    async function load() {
      if (!localStorage.getItem("clientToken")) {
        router.replace("/login");
        return;
      }

      try {
        const data = await getClient();

        if (active) {
          setUser(data);
        }
      } catch (error) {
        if (!active) return;

        if (
          axios.isAxiosError(error) &&
          error.response?.status === 401
        ) {
          localStorage.removeItem("clientToken");

          router.replace("/login");
        } else {
          setError(true);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [router]);

  async function logout() {
    try {
      await logoutClient();
    } finally {
      localStorage.removeItem("clientToken");

      router.replace("/login");
    }
  }

  if (error) {
    return (
      <div className="grid min-h-[70vh] place-items-center p-8">
        <div className="text-center">

          <p className="mb-6 text-red-500">
            {labels[5]}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="hero-primary"
          >
            ↻
          </button>

        </div>
      </div>
    );
  }

  if (!user) {
    return <CinemaLoader />;
  }

  return (
    <main className="lumen-account-page cinema-enter mx-auto min-h-screen max-w-6xl px-6 py-20">

      <section className="cinema-promo cinema-dark">

        <div className="cinema-promo-light" />

        <div className="relative z-10">

          <div className="mb-8 grid h-20 w-20 place-items-center rounded-2xl bg-[#e53632] text-4xl font-bold text-white">
            {user.username.charAt(0).toUpperCase()}
          </div>

          <p className="text-xs tracking-[0.4em] text-[#d6b583]">
            LUMEN / MEMBERSHIP
          </p>

          <h1 className="my-6 text-5xl font-black">
            {labels[0]}, {user.username}
            <span className="text-[#e53632]">.</span>
          </h1>

          <p className="text-neutral-400">
            {labels[1]}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">

            <Link href="/movies" className="hero-primary">
              {labels[2]} ↗
            </Link>

            <Link href="/schedule" className="hero-secondary">
              {labels[3]} →
            </Link>

          </div>

        </div>

      </section>

      <button
        onClick={logout}
        className="mt-8 rounded-xl border border-red-500/30 px-7 py-4 text-red-500 transition-all hover:bg-red-500/10"
      >
        {labels[4]} →
      </button>

    </main>
  );
}