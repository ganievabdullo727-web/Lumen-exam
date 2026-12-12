"use client";

import Link from "next/link";
import { useLocale } from "next-intl";

export default function ClientAccountLink() {
  const locale = useLocale();

  return (
    <Link
      href="/account"
      className="inline-flex items-center justify-center gap-3 rounded-xl border border-[var(--site-border)] px-5 py-3.5 text-sm font-semibold transition-all duration-300 hover:border-[#d6b583] hover:text-[#d6b583]"
    >
      <span>◎</span>

      {locale === "en"
        ? "Account"
        : locale === "tg"
        ? "Аккаунт"
        : "Профиль"}
    </Link>
  );
}