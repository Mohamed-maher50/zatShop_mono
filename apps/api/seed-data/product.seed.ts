import type { Types } from "mongoose";

import { faker } from "@faker-js/faker";

import type { SeedImage } from "./types.js";
import { createSeedImage, createSeedSlug, roundCurrency } from "./utils.js";

export interface ProductSeed {
  brand?: Types.ObjectId;
  category: Types.ObjectId;
  description: string;
  imageCover: SeedImage;
  images: SeedImage[];
  isFreeShipping: boolean;
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  slug: string;
  sold: number;
  stock: number;
  subcategory: Types.ObjectId[];
  title: string;
}

export interface ProductSeedOptions {
  brandId?: Types.ObjectId;
  categoryId: Types.ObjectId;
  subcategoryIds?: Types.ObjectId[];
}

export const createProductSeed = ({
  brandId,
  categoryId,
  subcategoryIds = [],
}: ProductSeedOptions): ProductSeed => {
  const title = faker.commerce.productName();
  const imageCover = createSeedImage(title);
  const price = roundCurrency(
    Number(faker.commerce.price({ max: 10_000, min: 50 })),
  );
  const hasDiscount = faker.datatype.boolean(0.45);

  return {
    brand: brandId,
    category: categoryId,
    description: faker.commerce.productDescription(),
    imageCover,
    images: [imageCover, createSeedImage(title)],
    isFreeShipping: faker.datatype.boolean(),
    price,
    priceAfterDiscount: hasDiscount
      ? roundCurrency(price * faker.number.float({ max: 0.9, min: 0.5 }))
      : undefined,
    ratingsAverage: faker.number.float({ fractionDigits: 1, max: 5, min: 1 }),
    ratingsQuantity: faker.number.int({ max: 2_000, min: 0 }),
    slug: createSeedSlug(title),
    sold: faker.number.int({ max: 1_000, min: 0 }),
    stock: faker.number.int({ max: 500, min: 0 }),
    subcategory: subcategoryIds,
    title,
  };
};
