import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "@/lib/navigation";
import { authOptions } from "@/features/auth/server";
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
  const [{ locale }, session] = await Promise.all([
    params,
    getServerSession(authOptions),
  ]);
  if (!session?.user) redirect({ href: "/auth/login", locale });
  return <FavoritesView />;
}
