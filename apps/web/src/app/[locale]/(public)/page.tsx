import type { Metadata } from "next";
import { HomeView } from "@/features/storefront/server";

export const metadata: Metadata = {
  title: "zat. — Everyday objects, thoughtfully chosen",
  description:
    "Discover considered home objects, ceramics, self-care essentials and thoughtful gifts. A little less, a little better.",
};

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <HomeView locale={locale} />;
}
