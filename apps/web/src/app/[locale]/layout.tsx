import type { ReactNode } from "react";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/features/dashboard/lib/i18n/routing";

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

  const dir = locale === "ar" ? "rtl" : "ltr";
  return (
    <div
      lang={locale}
      dir={dir}
      className={
        dir === "rtl" ? "font-arabic antialiased" : "font-english antialiased"
      }
    >
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </div>
  );
}
