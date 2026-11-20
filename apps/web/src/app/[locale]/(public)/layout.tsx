import type { Metadata } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import AuthSessionProvider from "@/providers/AuthSessionProvider";
import { AppToaster } from "@/components/ui/app-toaster";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { StorefrontFooter, StorefrontHeader } from "@/features/storefront";
import { CartProvider } from "@/features/cart";
import { routing } from "@/i18n/routing";
import { getSiteOrigin } from "@/app/site-origin";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  title: "zat. — Everyday objects, thoughtfully chosen",
  description:
    "Explore home decor, vintage-inspired details, mugs, self-care essentials and thoughtful gifts.",
  openGraph: {
    siteName: "zat.",
    type: "website",
    images: ["/home/editorial-hero.webp"],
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

  return (
    <div
      id="top"
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="min-h-screen bg-background antialiased"
    >
      <AuthSessionProvider>
        <CartProvider>
          <StorefrontHeader />
          <NuqsAdapter>{children}</NuqsAdapter>
          <StorefrontFooter />
          <AppToaster />
        </CartProvider>
      </AuthSessionProvider>
    </div>
  );
}
