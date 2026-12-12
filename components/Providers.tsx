"use client";

import { ThemeProvider } from "next-themes";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { useEffect, useRef } from "react";
import Header from "./Header";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const locale = useLocale();

  const contentRef = useRef<HTMLDivElement>(null);
  const previousLocale = useRef(locale);

  const isAdmin =
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  useEffect(() => {
    if (previousLocale.current === locale) return;

    previousLocale.current = locale;

    if (
      isAdmin ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const animation = contentRef.current?.animate(
      [
        {
          opacity: 0.55,
          transform: "translateY(5px)",
        },
        {
          opacity: 1,
          transform: "translateY(0)",
        },
      ],
      {
        duration: 420,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      }
    );

    return () => animation?.cancel();
  }, [locale, isAdmin]);

  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="dark"
      enableSystem={false}
      enableColorScheme={false}
      storageKey="lumen-theme"
    >
      <div className={isAdmin ? "" : "lumen-public"}>

        <Header />

        <div ref={contentRef}>
          {children}
        </div>

      </div>
    </ThemeProvider>
  );
}