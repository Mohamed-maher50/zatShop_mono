import "server-only";

import { getLocale, getTranslations } from "next-intl/server";

import { ProductCard } from "../components/product-card";
import { getProducts } from "./products.queries";

interface RelatedProductsProps {
  categoryId: string;
  currentProductId: string;
}

export async function RelatedProducts({
  categoryId,
  currentProductId,
}: RelatedProductsProps) {
  const [t, locale] = await Promise.all([
    getTranslations("productDetails"),
    getLocale(),
  ]);
  let result: Awaited<ReturnType<typeof getProducts>>;

  try {
    result = await getProducts({ category: categoryId, limit: 5, page: 1 });
  } catch (cause) {
    console.error("Failed to load related products", cause);
    return null;
  }

  const products = (result.data ?? [])
    .filter((product) => product._id !== currentProductId)
    .slice(0, 4);
  if (products.length === 0) return null;

  const formatter = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "currency",
    currency: "EGP",
  });

  return (
    <section
      aria-labelledby="related-products"
      className="mt-20 border-t pt-8 sm:mt-28"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {t("relatedEyebrow")}
          </p>
          <h2
            id="related-products"
            className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl"
          >
            {t("relatedTitle")}
          </h2>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
        {products.map((product) => (
          <ProductCard
            key={product._id ?? product.slug}
            id={product._id ?? product.slug}
            href={product._id ? `/products/${product._id}` : undefined}
            imageSrc={product.imageCover.url}
            imageAlt={product.title}
            name={product.title}
            amount={product.priceAfterDiscount ?? product.price}
            price={formatter.format(
              product.priceAfterDiscount ?? product.price,
            )}
            rating={product.ratingsAverage ?? 0}
            reviewCount={product.ratingsQuantity ?? 0}
          />
        ))}
      </div>
    </section>
  );
}
