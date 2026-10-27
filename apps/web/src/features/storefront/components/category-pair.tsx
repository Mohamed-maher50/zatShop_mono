import { categoryScenes } from "../data/home-products";
import { CategoryPairCard } from "./category-pair-card";

export function CategoryPair({ locale }: { locale: string }) {
  return (
    <section
      aria-label="Discover more collections"
      className="grid gap-5 py-8 md:grid-cols-2"
    >
      {[
        {
          title: "A space with soul.",
          label: "The decor collection",
          image: categoryScenes.decor,
          href: "/categories/decor",
          text: "Layers of texture. A considered corner.",
        },
        {
          title: "A story in every detail.",
          label: "The antique collection",
          image: categoryScenes.antique,
          href: "/categories/antique",
          text: "Old-world character, a fresh perspective.",
        },
      ].map((item) => (
        <CategoryPairCard key={item.href} {...item} locale={locale} />
      ))}
    </section>
  );
}
