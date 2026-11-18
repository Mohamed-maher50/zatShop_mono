import { getTranslations } from "next-intl/server";

import { SectionTitle } from "@/components";
import { Link } from "@/lib/navigation";

import type { CollectionProduct } from "../types/collection-product.types";
import { ProductCard } from "./product-card";

interface ProductRecommendationsProps {
  products: CollectionProduct[];
  variant?: "recommended" | "subcategory";
}

export async function ProductRecommendations({
  products,
  variant = "recommended",
}: ProductRecommendationsProps) {
  if (products.length === 0) return null;

  const t = await getTranslations("productDetail");

  return (
    <section className="border-t py-16 sm:py-24">
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {t(
              variant === "subcategory"
                ? "sameSubcategory"
                : "continueExploring",
            )}
          </p>
          <SectionTitle>
            {t(
              variant === "subcategory"
                ? "moreFromThisCollection"
                : "youMayAlsoLike",
            )}
          </SectionTitle>
        </div>
        <Link
          href="/products"
          className="border-b border-foreground pb-1 text-xs"
        >
          {t("viewAll")}
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((product) => (
          <ProductCard key={product.id} {...product} />
        ))}
      </div>
    </section>
  );
}
