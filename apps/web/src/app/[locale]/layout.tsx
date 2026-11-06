import "../globals.css";

import type { ReactNode } from "react";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Noto_Kufi_Arabic, Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { CartProvider } from "@/features/cart";
import { ReactQueryProvider } from "@/providers/ReactQueryProvider";
import { routing } from "@/i18n/routing";
import { DirectionProvider } from "@/components/ui";

const arabic = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-Noto_Kufi_Arabic",
  display: "swap",
});

const english = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

// Keep request-time routes renderable during the incremental cache rollout.
export const instant = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const dir = locale === "ar" ? "rtl" : "ltr";
  return (
    <html
      lang={locale}
      dir={dir}
      className={`${arabic.variable} ${english.variable} bg-background`}
    >
      <body className="bg-background">
        <DirectionProvider direction={dir}>
          <NextIntlClientProvider>
            <ReactQueryProvider>
              <CartProvider>{children}</CartProvider>
            </ReactQueryProvider>
          </NextIntlClientProvider>
        </DirectionProvider>
      </body>
    </html>
  );
}
