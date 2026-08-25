import type React from "react";
import type { Metadata } from "next";
import { Inter, Tajawal } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import Providers from "@/components/provides";
import { NuqsAdapter } from "nuqs/adapters/next/app";
const _Inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const _Tajawal = Tajawal({
  variable: "--font-tajawal",
  weight: ["200", "900", "800", "300", "400", "500"],
});
import { Toaster } from "sonner";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/lib/i18n/routing";
import AuthSessionProvider from "@/providers/AuthSessionProvider";
export const metadata: Metadata = {
  title: "Zat Admin Dashboard",
  description: "Manage your online store with ease",
  generator: "Mohamed maher",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  const dir = locale === "ar" ? "rtl" : "ltr";

  const FONT = dir == "rtl" ? _Tajawal : _Inter;
  return (
    <html lang={locale} dir={dir}>
      <body
        className={`${FONT.variable} rtl:font-tajawal font-inter antialiased`}
      >
        <AuthSessionProvider>
          <NextIntlClientProvider>
            <NuqsAdapter>
              <Providers>{children}</Providers>
            </NuqsAdapter>
            <Analytics />
          </NextIntlClientProvider>
          <Toaster position="top-center" richColors />
        </AuthSessionProvider>
      </body>
    </html>
  );
}
