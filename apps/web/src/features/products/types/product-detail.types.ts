import type { CollectionProduct } from "./collection-product.types";

export interface ProductDetail {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageCover: string;
  images: { url: string; alt: string }[];
  price: number;
  priceAfterDiscount?: number;
  formattedPrice: string;
  formattedOriginalPrice?: string;
  stock: number;
  sold: number;
  rating: number;
  reviewCount: number;
  freeShipping: boolean;
  category?: { id: string; name: string; slug?: string };
  brand?: { name: string };
}

export interface ProductDetailPageData {
  product: ProductDetail;
  relatedProducts: CollectionProduct[];
}
