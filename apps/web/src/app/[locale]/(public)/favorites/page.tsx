import type { Metadata } from "next";
import { requirePageAccess } from "@/features/auth/server";
import { FavoritesView } from "@/features/favorites";

export const metadata: Metadata = {
  title: "Your favorites | zat.",
  robots: { index: false, follow: false },
};

export default async function FavoritesPage() {
  await requirePageAccess("/favorites");
  return <FavoritesView />;
}
