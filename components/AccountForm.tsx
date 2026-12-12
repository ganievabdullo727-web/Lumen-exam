"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { useLocale } from "next-intl";

import {
  registerClient,
  loginClient,
  registerAdmin,
} from "@/lib/auth";

import styles from "./AccountForm.module.css";

type Mode = "login" | "register" | "admin-register";

export default function AccountForm({
  mode,
}: {
  mode: Mode;
}) {
  const router = useRouter();
  const locale = useLocale();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isLogin = mode === "login";
  const isAdmin = mode === "admin-register";

  const labels = {
    ru: {
      login: "С возвращением",
      register: "Начните свою историю",
      admin: "Новый администратор",
      username: "Имя пользователя",
      password: "Пароль",
      confirm: "Повторите пароль",
      enter: "Войти",
      create: "Создать аккаунт",
      show: "Показать",
      hide: "Скрыть",
      loading: "Подключение...",
      noAccount: "Нет аккаунта?",
      hasAccount: "Уже есть аккаунт?",
      mismatch: "Пароли не совпадают",
      exists: "Имя пользователя уже занято",
      invalid: "Проверьте логин и пароль",
      failed: "Не удалось выполнить запрос",
      created: "Администратор успешно создан",
      description: "Ваше путешествие в мир большого кино.",
      hint: "Минимум 8 символов",
      usernameHint: "Латинские буквы, цифры, 3–32 символа",
    },
    tg: {
      login: "Хуш омадед",
      register: "Ҳикояи худро оғоз кунед",
      admin: "Администратори нав",
      username: "Номи корбар",
      password: "Рамз",
      confirm: "Рамзро такрор кунед",
      enter: "Ворид шудан",
      create: "Сохтани аккаунт",
      show: "Нишон додан",
      hide: "Пинҳон кардан",
      loading: "Пайвастшавӣ...",
      noAccount: "Аккаунт надоред?",
      hasAccount: "Аккаунт доред?",
      mismatch: "Рамзҳо мувофиқат намекунанд",
      exists: "Ин ном аллакай истифода мешавад",
      invalid: "Ном ва рамзро санҷед",
      failed: "Хатогии дархост",
      created: "Администратор сохта шуд",
      description: "Саёҳати шумо ба ҷаҳони кино.",
      hint: "Ҳадди ақал 8 аломат",
      usernameHint: "Ҳарфҳои лотинӣ ва рақамҳо",
    },
    en: {
      login: "Welcome back",
      register: "Begin your story",
      admin: "New administrator",
      username: "Username",
      password: "Password",
      confirm: "Confirm password",
      enter: "Sign in",
      create: "Create account",
      show: "Show",
      hide: "Hide",
      loading: "Connecting...",
      noAccount: "No account?",
      hasAccount: "Already registered?",
      mismatch: "Passwords do not match",
      exists: "Username already exists",
      invalid: "Check your username and password",
      failed: "Request failed",
      created: "Administrator created successfully",
      description: "Your journey into the world of cinema.",
      hint: "At least 8 characters",
      usernameHint: "Latin letters and numbers, 3–32 characters",
    },
  };

  const t =
    labels[locale as keyof typeof labels] || labels.ru;

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!isLogin && password !== confirm) {
      setError(t.mismatch);
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const data = await loginClient(username, password);

        localStorage.setItem(
          "clientToken",
          data.token
        );

        router.replace("/account");
      } else if (isAdmin) {
        await registerAdmin(username, password);

        setSuccess(t.created);

        setUsername("");
        setPassword("");
        setConfirm("");
      } else {
        await registerClient(username, password);

        const data = await loginClient(username, password);

        localStorage.setItem(
          "clientToken",
          data.token
        );

        router.replace("/account");
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        setError(
          status === 409
            ? t.exists
            : status === 401 || status === 400
            ? t.invalid
            : t.failed
        );
      } else {
        setError(t.failed);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={styles.page}>

      <div className={styles.light} />

      <div className={styles.card}>

        <div className={styles.logo}>L.</div>

        <p className={styles.eyebrow}>
          LUMEN / {isAdmin ? "STAFF" : "MEMBERSHIP"}
        </p>

        <h1>
          {isAdmin
            ? t.admin
            : isLogin
            ? t.login
            : t.register}
          <span>.</span>
        </h1>

        <p className={styles.description}>
          {t.description}
        </p>

        <form
          className={styles.form}
          onSubmit={handleSubmit}
        >

          <label>
            {t.username}

            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              placeholder={t.username}
              pattern={isLogin ? undefined : "[a-zA-Z0-9_.\\-]{3,32}"}
              title={t.usernameHint}
              required
            />
          </label>

          <label>
            {t.password}

            <div className={styles.password}>
              <input
                type={visible ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.hint}
                minLength={isLogin ? undefined : 8}
                maxLength={128}
                autoComplete={
                  isLogin
                    ? "current-password"
                    : "new-password"
                }
                required
              />

              <button
                type="button"
                onClick={() => setVisible(!visible)}
              >
                {visible ? t.hide : t.show}
              </button>
            </div>

          </label>

          {!isLogin && (
            <label>
              {t.confirm}

              <input
                type={visible ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                placeholder={t.confirm}
                required
              />
            </label>
          )}

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}

          {success && (
            <p role="status" className={styles.success}>
              {success}
            </p>
          )}

          <button
            disabled={loading}
            className={styles.submit}
            type="submit"
          >
            {loading
              ? t.loading
              : isLogin
              ? t.enter
              : t.create}

            <span>↗</span>
          </button>

        </form>

        {!isAdmin && (
          <div className={styles.footer}>
            <span>
              {isLogin ? t.noAccount : t.hasAccount}
            </span>

            <Link href={isLogin ? "/register" : "/login"}>
              {isLogin ? t.create : t.enter} →
            </Link>
          </div>
        )}

      </div>

    </section>
  );
}