"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const effects: Record<string, Keyframe[]> = {
  up: [
    { opacity: 0, transform: "translateY(35px)" },
    { opacity: 1, transform: "translateY(0)" },
  ],

  left: [
    { opacity: 0, transform: "translateX(-35px)" },
    { opacity: 1, transform: "translateX(0)" },
  ],

  right: [
    { opacity: 0, transform: "translateX(35px)" },
    { opacity: 1, transform: "translateX(0)" },
  ],

  scale: [
    { opacity: 0, transform: "scale(0.92)" },
    { opacity: 1, transform: "scale(1)" },
  ],

  rotate: [
    { opacity: 0, transform: "rotate(-3deg) scale(0.95)" },
    { opacity: 1, transform: "rotate(0deg) scale(1)" },
  ],

  fade: [
    { opacity: 0 },
    { opacity: 1 },
  ],
};

export default function CinematicMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const preference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (preference.matches) return;

    const animations = new Set<Animation>();
    const observed = new WeakSet<Element>();

    const elementEffects = new WeakMap<Element, string>();

    const rules: [string, string][] = [];

    // HOME

    if (pathname === "/") {
      rules.push(
        [".cinema-card:nth-child(odd)", "left"],
        [".cinema-card:nth-child(even)", "right"],
        [".cinema-feature", "scale"],
        [".cinema-promo", "up"]
      );
    }

    // MOVIES

    else if (pathname === "/movies") {
      rules.push(
        ["main h1", "up"],
        ["#movie-catalog input", "left"],
        ["#movie-catalog select", "right"],
        ["#movie-catalog .cinema-card:nth-child(4n+1)", "left"],
        ["#movie-catalog .cinema-card:nth-child(4n+2)", "scale"],
        ["#movie-catalog .cinema-card:nth-child(4n+3)", "right"],
        ["#movie-catalog .cinema-card:nth-child(4n+4)", "up"]
      );
    }

    // MOVIE DETAILS

    else if (pathname.startsWith("/movies/")) {
      rules.push(
        ["main h1", "left"],
        ["main .cinema-card", "up"]
      );
    }

    // SCHEDULE

    else if (pathname === "/schedule") {
      rules.push(
        ["main h1", "up"],
        ["main section h2", "left"],
        ["main .space-y-4 > div:nth-child(odd)", "left"],
        ["main .space-y-4 > div:nth-child(even)", "right"]
      );
    }

    // CINEMA HALL

    else if (pathname.startsWith("/sessions/")) {
      rules.push(
        ["main h1", "up"],
        [".cinema-dark > .grid > section:first-child", "left"],
        [".cinema-dark > .grid > section:last-child", "right"]
      );
    }

    // ADMIN LOGIN

    else if (pathname === "/admin/login") {
      rules.push(
        ["main h1", "right"],
        ["main form", "scale"]
      );
    }

    // ADMIN DASHBOARD

    else if (pathname.startsWith("/admin")) {
      rules.push(
        [".admin-content h1", "up"],
        [".admin-stat", "scale"],
        [".admin-card", "up"],
        [".admin-table tbody tr", "fade"]
      );
    }

    // OTHER PAGES

    else {
      rules.push(
        ["main h1", "up"],
        [".cinema-card", "scale"]
      );
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (!entry.isIntersecting) return;

          observer.unobserve(entry.target);

          if (preference.matches) return;

          const requestedEffect = elementEffects.get(entry.target) || "up";
          const effect =
            window.matchMedia("(max-width: 800px)").matches &&
            (requestedEffect === "left" || requestedEffect === "right")
              ? "up" : requestedEffect;

          entry.target.setAttribute(
            "data-lumen-reveal",
            "true"
          );

          const animation = entry.target.animate(
            effects[effect],
            {
              duration: 750,
              delay: (index % 4) * 65,
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
              fill: "backwards",
            }
          );

          animations.add(animation);

          animation.onfinish = () => {
            animations.delete(animation);
          };
        });
      },
      { threshold: 0.05 }
    );

    function observe() {
      rules.forEach(([selector, effect]) => {
        document.querySelectorAll(selector).forEach((element) => {
          if (observed.has(element)) return;

          observed.add(element);

          elementEffects.set(element, effect);

          observer.observe(element);
        });
      });
    }

    observe();

    // Анимации новых данных после Axios,
    // поиска, фильтрации и пагинации.

    let frame = 0;

    const mutation = new MutationObserver(() => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(observe);
    });

    mutation.observe(document.body, {
      childList: true,
      subtree: true,
    });

    function stopMotion() {
      if (preference.matches) {
        animations.forEach((animation) => animation.cancel());
        animations.clear();
      }
    }

    preference.addEventListener("change", stopMotion);

    return () => {
      observer.disconnect();
      mutation.disconnect();

      cancelAnimationFrame(frame);

      animations.forEach((animation) => animation.cancel());

      preference.removeEventListener("change", stopMotion);
    };
  }, [pathname]);

  return (
    <div
      key={pathname}
      className="lumen-route-animation"
      aria-hidden="true"
    />
  );
}