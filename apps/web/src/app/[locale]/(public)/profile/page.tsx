import { ProfileView } from "@/features/account";
import { requirePageAccess } from "@/features/auth/server";
import { getCityOptions } from "@/features/cities/server";
import { getGovernmentOptions } from "@/features/governments/server";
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
  await requirePageAccess("/profile");
  const { tab } = await searchParams;
  const initialTab = tab === "address" || tab === "orders" ? tab : "details";
  const [cities, governments] = await Promise.all([
    getCityOptions(),
    getGovernmentOptions(),
  ]);
  return (
    <ProfileView
      cities={cities}
      governments={governments}
      initialTab={initialTab}
    />
  );
}
