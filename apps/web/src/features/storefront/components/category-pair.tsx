import { useTranslations } from "next-intl";

import { categoryScenes } from "../data/home-products";
import { CategoryPairCard } from "./category-pair-card";

export function CategoryPair() {
  const t = useTranslations("homePage.pair");
  return (
    <section aria-label={t("label")} className="grid gap-5 py-8 md:grid-cols-2">
      {[
        {
          title: t("decor.title"),
          label: t("decor.label"),
          image: categoryScenes.decor,
          href: "/categories/decor",
          text: t("decor.text"),
        },
        {
          title: t("antique.title"),
          label: t("antique.label"),
          image: categoryScenes.antique,
          href: "/categories/antique",
          text: t("antique.text"),
        },
      ].map((item) => (
        <CategoryPairCard key={item.href} {...item} />
      ))}
    </section>
  );
}
