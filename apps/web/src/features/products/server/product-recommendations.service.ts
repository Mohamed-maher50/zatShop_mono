import "server-only";

import type { CollectionProduct } from "../types/collection-product.types";
import { getCollectionProducts } from "./collection-products.service";

interface ProductRecommendationsQuery {
  categorySlug?: string;
  locale: string;
  productId: string;
  subcategoryIds: readonly string[];
}

export interface ProductRecommendationGroups {
  recommendedProducts: CollectionProduct[];
  subcategoryProducts: CollectionProduct[];
}

export async function getProductRecommendations({
  categorySlug,
  locale,
  productId,
  subcategoryIds,
}: ProductRecommendationsQuery): Promise<ProductRecommendationGroups> {
  try {
    const [categoryProducts, subcategoryCandidates] = await Promise.all([
      getCollectionProducts({
        categorySlugs: categorySlug ? [categorySlug] : [],
        limit: 24,
        locale,
        sort: "-ratingsQuantity",
      }),
      subcategoryIds.length > 0
        ? getCollectionProducts({
            limit: 11,
            locale,
            sort: "-createdAt",
            subcategoryIds,
          })
        : [],
    ]);

    const subcategoryProducts = subcategoryCandidates
      .filter((candidate) => candidate.id !== productId)
      .slice(0, 10);
    const excludedIds = new Set([
      productId,
      ...subcategoryProducts.map((product) => product.id),
    ]);
    const recommendedProducts = categoryProducts
      .filter((candidate) => !excludedIds.has(candidate.id))
      .slice(0, 10);

    return { recommendedProducts, subcategoryProducts };
  } catch (error) {
    console.error("Failed to load product recommendations", error);
    return { recommendedProducts: [], subcategoryProducts: [] };
  }
}
