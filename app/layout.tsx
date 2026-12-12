import "./globals.css";
import "./interaction.css";
import "./theme.css";
import "./cinematic.css";
import "./premieres.css";
import "./motion-plus.css";
import "./mobile.css";

import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";

import Providers from "@/components/Providers";
import CinematicMotion from "@/components/CinematicMotion";

export const metadata = {
  title: "LUMEN Cinema",
  description: "Beyond the ordinary.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider>
          <Providers>
            <CinematicMotion />
            {children}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}