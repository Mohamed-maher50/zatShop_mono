import type { Metadata } from "next";
import { FavoritesView } from "@/features/favorites";

export const metadata: Metadata = {
  title: "Your favorites | zat.",
  robots: { index: false, follow: false },
};

export default async function FavoritesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <FavoritesView locale={locale} />;
}
