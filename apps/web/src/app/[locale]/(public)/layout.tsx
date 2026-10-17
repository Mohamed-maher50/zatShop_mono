import type { Metadata } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import AuthSessionProvider from "@/providers/AuthSessionProvider";
import { AppToaster } from "@/components/ui/app-toaster";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { StorefrontFooter, StorefrontHeader } from "@/features/storefront";

const supportedLocales = ["ar", "en"] as const;

export const metadata: Metadata = {
  title: "zat. — Everyday objects, thoughtfully chosen",
  description:
    "Explore home decor, vintage-inspired details, mugs, self-care essentials and thoughtful gifts.",
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(supportedLocales, locale)) {
    notFound();
  }

  return (
    <div
      id="top"
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="min-h-screen bg-background antialiased"
    >
      <AuthSessionProvider>
        <StorefrontHeader locale={locale} />
        <NuqsAdapter>{children}</NuqsAdapter>
        <StorefrontFooter locale={locale} />
        <AppToaster />
      </AuthSessionProvider>
    </div>
  );
}
