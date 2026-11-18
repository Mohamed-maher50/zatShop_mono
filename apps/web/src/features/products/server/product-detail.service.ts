import "server-only";

import { apiClient } from "@/lib";

import type {
  ProductDetail,
  ProductDetailPageData,
} from "../types/product-detail.types";
import { getCollectionProducts } from "./collection-products.service";

function getPriceFormatter(locale: string) {
  return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "currency",
    currency: "EGP",
  });
}

export async function getProductDetailPageData(
  id: string,
  locale: string,
): Promise<ProductDetailPageData | null> {
  const { data, error, response } = await apiClient.GET("/products/{id}", {
    params: { path: { id } },
  });

  if (response.status === 404) return null;
  if (!response.ok || error || !data?.data) {
    throw new Error("Unable to load product details");
  }

  const source = data.data;
  const formatter = getPriceFormatter(locale);
  const category =
    typeof source.category === "string"
      ? undefined
      : {
          id: source.category._id ?? "",
          name: source.category.name,
          slug: source.category.slug,
        };
  const brand =
    !source.brand || typeof source.brand === "string"
      ? undefined
      : { name: source.brand.name };
  const amount = source.priceAfterDiscount ?? source.price;
  const gallery = [
    { url: source.imageCover.url, alt: source.title },
    ...(source.images ?? []).map((image) => ({
      url: image.url,
      alt: image.alt ?? source.title,
    })),
  ].filter(
    (image, index, images) =>
      images.findIndex((candidate) => candidate.url === image.url) === index,
  );

  const product: ProductDetail = {
    id: source._id ?? id,
    slug: source.slug,
    title: source.title,
    description: source.description,
    imageCover: source.imageCover.url,
    images: gallery,
    price: source.price,
    priceAfterDiscount: source.priceAfterDiscount ?? undefined,
    formattedPrice: formatter.format(amount),
    formattedOriginalPrice:
      source.priceAfterDiscount != null
        ? formatter.format(source.price)
        : undefined,
    stock: source.stock,
    sold: source.sold ?? 0,
    rating: source.ratingsAverage ?? 0,
    reviewCount: source.ratingsQuantity ?? 0,
    freeShipping: source.isFreeShipping ?? false,
    category,
    brand,
  };

  let relatedProducts: ProductDetailPageData["relatedProducts"] = [];
  try {
    const products = await getCollectionProducts({
      categorySlugs: category?.slug ? [category.slug] : [],
      limit: 4,
      locale,
      sort: "-ratingsQuantity",
    });
    relatedProducts = products
      .filter((candidate) => candidate.id !== product.id)
      .slice(0, 3);
  } catch (relatedError) {
    console.error("Failed to load related products", relatedError);
  }

  return { product, relatedProducts };
}
