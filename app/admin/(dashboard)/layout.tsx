"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

import { getAdmin, logoutAdmin } from "@/lib/admin";

import "./dashboard.css";

const links = [
  { name: "Обзор", href: "/admin", icon: "◈" },
  { name: "Фильмы", href: "/admin/movies", icon: "▣" },
  { name: "Сеансы", href: "/admin/sessions", icon: "◷" },
  { name: "Билеты", href: "/admin/tickets", icon: "▤" },
  { name: "Бронирования", href: "/admin/reservations", icon: "✓" },
  { name: "Кинозалы", href: "/admin/halls", icon: "▦" },
  { name: "Новый администратор", href: "/admin/register", icon: "⊕" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [allowed, setAllowed] = useState(false);
  const [username, setUsername] = useState("Administrator");

  useEffect(() => {
    let active = true;

    async function checkAdmin() {
      try {
        const data = await getAdmin();

        if (active) {
          setUsername(data.username || "Administrator");
          setAllowed(true);
        }
      } catch {
        if (active) {
          localStorage.removeItem("token");
          router.replace("/admin/login");
        }
      }
    }

    checkAdmin();

    return () => {
      active = false;
    };
  }, [router]);

  async function logout() {
    try {
      await logoutAdmin();
    } finally {
      localStorage.removeItem("token");
      router.replace("/admin/login");
    }
  }

  const currentPage = links.find((e) =>
    e.href === "/admin" ? pathname === e.href : pathname.startsWith(e.href),
  );

  if (!allowed) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner" />
        <h2>LUMEN</h2>
        <p>Проверка доступа...</p>
      </div>
    );
  }

  return (
    <div className="lumen-admin">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand">
          <div className="admin-logo">L.</div>

          <div>
            <h2>LUMEN</h2>
            <small>CINEMA MANAGEMENT</small>
          </div>
        </Link>

        <div className="admin-sidebar-line" />

        <p className="admin-caption">WORKSPACE</p>

        <nav className="admin-nav">
          {links.map((e, index) => {
            const active =
              e.href === "/admin"
                ? pathname === e.href
                : pathname.startsWith(e.href);

            return (
              <Link
                key={e.href}
                href={e.href}
                aria-current={active ? "page" : undefined}
                className={active ? "active" : ""}
                style={{
                  animationDelay: `${index * 65}ms`,
                }}
              >
                <span className="admin-nav-icon">{e.icon}</span>

                <span>{e.name}</span>

                <span className="admin-nav-arrow">↗</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-system">
            <span className="admin-online-dot" />

            <div>
              <strong>Система активна</strong>
              <small>Admin workspace</small>
            </div>
          </div>

          <Link href="/" className="admin-secondary">
            ← Клиентский сайт
          </Link>

          <button onClick={logout} className="admin-danger">
            Выйти из системы
          </button>

          <p className="admin-version">LUMEN SYSTEM / 2026</p>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p>MANAGEMENT / LUMEN</p>
            <h3>{currentPage?.name || "Панель управления"}</h3>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">
              {username.charAt(0).toUpperCase()}
            </div>

            <section>
              <strong>{username}</strong>
              <small>Administrator</small>
            </section>

            <span className="admin-online-dot" />
          </div>
        </header>

        <div key={pathname} className="admin-content">
          {children}
        </div>
      </main>
    </div>
  );
}
