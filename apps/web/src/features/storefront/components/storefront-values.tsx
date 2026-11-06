import { HeartHandshake, PackageCheck, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";

import { StorefrontValueCard } from "./storefront-value-card";

export function StorefrontValues() {
  const t = useTranslations("homePage.values");
  const values = [
    { icon: PackageCheck, title: t("care.title"), text: t("care.text") },
    {
      icon: HeartHandshake,
      title: t("personal.title"),
      text: t("personal.text"),
    },
    { icon: Sparkles, title: t("less.title"), text: t("less.text") },
  ];
  return (
    <section
      aria-label={t("label")}
      className="mb-16 grid gap-7 border-y py-9 sm:grid-cols-3 sm:gap-10"
    >
      {values.map(({ icon: Icon, title, text }) => (
        <StorefrontValueCard
          key={title}
          icon={Icon}
          title={title}
          text={text}
        />
      ))}
    </section>
  );
}
