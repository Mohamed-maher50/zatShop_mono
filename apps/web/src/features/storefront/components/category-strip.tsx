import { homeCategories } from "../data/home-products";
import { CategoryStripCard } from "./category-strip-card";

export function CategoryStrip({ locale }: { locale: string }) {
  return (
    <section
      aria-labelledby="browse-again-title"
      className="my-10 border-y bg-muted/50 px-5 py-10 sm:px-9"
    >
      <div className="mb-8 text-center">
        <p className="mb-2 text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
          There’s more to discover
        </p>
        <h2
          id="browse-again-title"
          className="text-2xl font-medium tracking-tight"
        >
          A different mood. A new collection.
        </h2>
      </div>
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-8 sm:gap-x-12">
        {homeCategories.map((category) => (
          <CategoryStripCard
            key={category.name}
            category={category}
            locale={locale}
          />
        ))}
      </div>
    </section>
  );
}
