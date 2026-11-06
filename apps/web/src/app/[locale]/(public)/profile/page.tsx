import { ProfileView } from "@/features/account";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your profile | zat.",
  robots: { index: false, follow: false },
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const { tab } = await searchParams;
  const initialTab = tab === "address" || tab === "orders" ? tab : "details";
  return <ProfileView initialTab={initialTab} />;
}
