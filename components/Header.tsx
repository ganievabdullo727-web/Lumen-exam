"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useEffect, useState, useTransition } from "react";

import ClientAccountLink from "./ClientAccountLink";

const languages = ["ru", "tg", "en"] as const;

type Language = (typeof languages)[number];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const t = useTranslations("Cinema");
  const locale = useLocale();

  const { resolvedTheme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeLanguage =
    locale === "tg" || locale === "en" ? locale : "ru";

  const languageIndex = languages.indexOf(activeLanguage);

  const isLight = mounted && resolvedTheme === "light";

  function changeLanguage(language: Language) {
    if (language === activeLanguage) return;

    document.cookie =
      `LUMEN_LOCALE=${language}; path=/; max-age=31536000; SameSite=Lax`;

    startTransition(() => {
      router.refresh();
    });
  }

  function changeTheme() {
    setTheme(isLight ? "dark" : "light");
  }

  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    return null;
  }

  const links = [
    { name: t("home"), href: "/" },
    { name: t("movies"), href: "/movies" },
    { name: t("schedule"), href: "/schedule" },
  ];

  const dashboard = {
    ru: "Панель",
    tg: "Идоракунӣ",
    en: "Dashboard",
  };

  return (
    <header className="lumen-header">

      <Link href="/" className="lumen-brand">

        <div className="lumen-logo">L.</div>

        <div>
          <h2>LUMEN</h2>
          <p>C I N E M A</p>
        </div>

      </Link>

      <nav className="lumen-navigation">

        {links.map((e) => {
          const active =
            e.href === "/"
              ? pathname === "/"
              : pathname.startsWith(e.href);

          return (
            <Link
              key={e.href}
              href={e.href}
              className={active ? "active" : ""}
              aria-current={active ? "page" : undefined}
            >
              <span key={locale} className="language-text">
                {e.name}
              </span>
            </Link>
          );
        })}

      </nav>

      <div className="lumen-controls">

        {/* Language Switcher */}

        <div
          className="language-switch"
          role="group"
          aria-label="Language"
          aria-busy={pending}
        >

          <div
            className="language-indicator"
            style={{
              transform: `translateX(${languageIndex * 100}%)`,
            }}
          />

          {languages.map((language) => (
            <button
              key={language}
              type="button"
              disabled={pending}
              aria-pressed={activeLanguage === language}
              className={
                activeLanguage === language ? "active" : ""
              }
              onClick={() => changeLanguage(language)}
            >
              {language.toUpperCase()}
            </button>
          ))}

        </div>

        {/* Dark Mode */}

        <button
          type="button"
          role="switch"
          aria-checked={isLight}
          aria-label={t("theme")}
          disabled={!mounted}
          onClick={changeTheme}
          className={`theme-switch ${isLight ? "light" : ""}`}
        >

          <span className="theme-sun">☀</span>

          <span className="theme-moon">☾</span>

          <span className="theme-indicator">
            <span>{isLight ? "☀" : "☾"}</span>
          </span>

        </button>

        {/* Client Account */}

        <ClientAccountLink />

        {/* Admin Dashboard */}

        <Link
          href="/admin"
          className="lumen-admin-link"
        >

          <span key={locale} className="language-text">
            {dashboard[activeLanguage]}
          </span>

          <span className="dashboard-arrow">↗</span>

        </Link>

      </div>

    </header>
  );
}