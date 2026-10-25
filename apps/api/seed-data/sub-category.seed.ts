import type { Types } from "mongoose";

import { faker } from "@faker-js/faker";

import { createSeedSlug, createUniqueSeedName } from "./utils.js";

export interface SubCategorySeed {
  category: Types.ObjectId;
  name: string;
  slug: string;
}

export const createSubCategorySeed = (
  categoryId: Types.ObjectId,
): SubCategorySeed => {
  const name = createUniqueSeedName(faker.commerce.productAdjective(), 32);

  return {
    category: categoryId,
    name,
    slug: createSeedSlug(name),
  };
};
