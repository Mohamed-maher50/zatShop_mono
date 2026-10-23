import { faker } from "@faker-js/faker";

import {
  createSeedImage,
  createSeedSlug,
  createUniqueSeedName,
} from "./utils.js";

export interface CategorySeed {
  image: string;
  name: string;
  slug: string;
}

export const createCategorySeed = (): CategorySeed => {
  const name = createUniqueSeedName(faker.commerce.department(), 32);

  return {
    image: createSeedImage(name).url,
    name,
    slug: createSeedSlug(name),
  };
};
