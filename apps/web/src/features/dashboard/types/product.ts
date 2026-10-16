import type { Brand } from "./brands";
import type { Category } from "./categories";
import type { Subcategory } from "./subcategories";

export interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  priceAfterDiscount?: number;
  imageCover: { url: string };
  images: Array<{ url: string; id?: string; alt?: string }>;
  slug: string;
  stock: number;
  sold: number;
  TotalStock: number;
  TotalSold: number;
  category: Category;
  subcategory?: Subcategory[];
  brand: Brand;
  ratingsAverage?: number;
  variants: Array<{
    attributes: Record<string, string>;
    price: number;
    stock: number;
    sku: string;
    images?: Array<{ url: string; alt: string; id?: string }>;
  }>;
  options: Array<{ name: string; values: string[] }>;
}
