"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import axios from "axios";

import { loginAdmin } from "@/lib/admin";

import styles from "./login.module.css";

const LoginCinema3D = dynamic(
  () => import("@/components/LoginCinema3D"),
  {
    ssr: false,

    loading: () => (
      <div className="absolute inset-0 grid place-items-center bg-[#100909] text-[#d6b583]">
        <p className="animate-pulse tracking-[0.4em]">
          LUMEN CINEMA
        </p>
      </div>
    ),
  }
);

export default function Login() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    setLoading(true);
    setError("");

    try {
      const data = await loginAdmin(username, password);

      localStorage.setItem("token", data.token);

      router.replace("/admin");
    } catch (error) {
      setError(
        axios.isAxiosError(error) &&
          error.response?.status === 401
          ? "Неверный логин или пароль"
          : "Сервер недоступен"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>

      {/* Реалистичный 3D-кинозал */}

      <section className={styles.cinema}>

        <LoginCinema3D />

        <div className={styles.brand}>
          <div className={styles.logo}>
            L
          </div>

          <div>
            <h2>LUMEN</h2>
            <span>C I N E M A</span>
          </div>
        </div>

        <div className={styles.cinemaFooter}>
          <span>01 / LUMEN EXPERIENCE</span>
          <span>EST. 2026</span>
        </div>

      </section>

      {/* Авторизация */}

      <section className={styles.auth}>

        <Link href="/" className={styles.back}>
          <span>←</span>
          На главную
        </Link>

        <div className={styles.content}>

          <div className={styles.badge}>
            <span />
            STAFF ACCESS
          </div>

          <h1>
            За кулисами<span>.</span>
          </h1>

          <p className={styles.description}>
            Каждый великий сеанс начинается здесь.
            Войдите в систему управления LUMEN Cinema.
          </p>

          <form
            className={styles.form}
            onPointerMove={(e) => {
              const rect =
                e.currentTarget.getBoundingClientRect();

              e.currentTarget.style.setProperty(
                "--x",
                `${e.clientX - rect.left}px`
              );

              e.currentTarget.style.setProperty(
                "--y",
                `${e.clientY - rect.top}px`
              );
            }}
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin();
            }}
          >

            <label htmlFor="username">
              Имя пользователя
            </label>

            <input
              id="username"
              autoComplete="username"
              placeholder="Введите логин"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
              required
            />

            <label htmlFor="password">
              Пароль
            </label>

            <div className={styles.password}>

              <input
                id="password"
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                placeholder="Введите пароль"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
              />

              <button
                type="button"
                className={styles.showPassword}
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? "Скрыть" : "Показать"}
              </button>

            </div>

            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={styles.login}
            >
              <span>
                {loading
                  ? "Подключение..."
                  : "Войти в систему"}
              </span>

              <span>↗</span>
            </button>

          </form>

          <div className={styles.security}>
            <span>◈</span>
            Только для сотрудников кинотеатра
          </div>

        </div>

        <footer className={styles.footer}>
          LUMEN CINEMA © 2026

          <span>ADMINISTRATION SYSTEM</span>
        </footer>

      </section>

    </main>
  );
}