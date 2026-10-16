import { Brand } from "./brands";
import { Category } from "./categories";
import { Subcategory } from "./subcategories";
export interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  priceAfterDiscount?: number;
  isFreeShipping: boolean;
  imageCover: {
    url: string;
  };
  images: Array<{
    url: string;
    id?: string;
    alt?: string;
  }>;
  slug: string;
  stock: number;
  sold: number;
  category: Category;
  ratingsQuantity: number;
  subcategory?: Subcategory[];
  reviews: [];
  brand: Brand;
  ratingsAverage: number;
}
