import type { Product } from "@/features/products";

export function getLocalizedAlternates(
  path: string,
  locale: string,
  origin: string,
  translatedLocales: readonly string[] = [],
) {
  const url = (language: string) => `${origin}/${language}${path}`;

  return translatedLocales.length > 0
    ? {
        canonical: url(locale),
        languages: Object.fromEntries(
          translatedLocales.map((language) => [language, url(language)]),
        ),
      }
    : { canonical: url(locale) };
}

type ProductSeoData = Pick<
  Product,
  | "title"
  | "description"
  | "imageCover"
  | "images"
  | "price"
  | "priceAfterDiscount"
  | "stock"
>;

export function getProductStructuredData(product: ProductSeoData, url: string) {
  const origin = new URL(url).origin;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: [
      ...new Set(
        [product.imageCover, ...(product.images ?? [])].map((image) =>
          new URL(image.url, origin).toString(),
        ),
      ),
    ],
    offers: {
      "@type": "Offer",
      url,
      price: product.priceAfterDiscount ?? product.price,
      priceCurrency: "EGP",
      availability: `https://schema.org/${product.stock > 0 ? "InStock" : "OutOfStock"}`,
    },
  };
}
