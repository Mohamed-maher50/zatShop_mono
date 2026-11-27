import type { Metadata } from "next";
import { CheckoutView } from "@/features/checkout";
import { requirePageAccess } from "@/features/auth/server";
import { getCityOptions } from "@/features/cities/server";
import { getGovernmentOptions } from "@/features/governments/server";

export const metadata: Metadata = {
  title: "Checkout | zat.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  await requirePageAccess("/checkout");
  const [cities, governments] = await Promise.all([
    getCityOptions(),
    getGovernmentOptions(),
  ]);
  return <CheckoutView cities={cities} governments={governments} />;
}
