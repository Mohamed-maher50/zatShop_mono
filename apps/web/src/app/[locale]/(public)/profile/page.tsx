import { ProfileView } from "@/features/account";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your profile | zat.",
  robots: { index: false, follow: false },
};

export default async function ProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const [{ locale }, { tab }] = await Promise.all([params, searchParams]);
  const initialTab = tab === "address" || tab === "orders" ? tab : "details";
  return <ProfileView locale={locale} initialTab={initialTab} />;
}
