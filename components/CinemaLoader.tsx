"use client";

import { useLocale } from "next-intl";
import styles from "./CinemaLoader.module.css";

export default function CinemaLoader() {
  const locale = useLocale();

  const text =
    locale === "en"
      ? "Loading..."
      : locale === "tg"
      ? "Боркунӣ..."
      : "Загрузка...";

  return (
    <div className={styles.loader} role="status">

      <div className={styles.ambient} aria-hidden="true" />

      <div className={styles.content}>

        <div className={styles.scene} aria-hidden="true">

          <div className={styles.orbit} />
          <div className={styles.orbitSecond} />

          <div className={styles.reel}>

            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className={styles.hole}
                style={{
                  transform: `rotate(${i * 72}deg) translateY(-39px)`,
                }}
              />
            ))}

            <div className={styles.center} />

          </div>

        </div>

        <h1 className={styles.brand}>
          LUMEN<span>.</span>
        </h1>

        <p className={styles.subtitle}>
          C I N E M A
        </p>

        <div className={styles.progress} aria-hidden="true">
          <div className={styles.progressLine} />
        </div>

        <p className={styles.status}>{text}</p>

        <p className={styles.caption}>
          BEYOND THE ORDINARY
        </p>

      </div>

    </div>
  );
}