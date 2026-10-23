import { Types } from "mongoose";

import { faker } from "@faker-js/faker";

import {
  createSeedImage,
  createSeedSlug,
  createUniqueSeedName,
} from "./utils.js";

export interface BrandSeed {
  _id: Types.ObjectId;
  image: string;
  name: string;
  slug: string;
}

export const createBrandSeed = (): BrandSeed => {
  const name = createUniqueSeedName(faker.company.name(), 32);

  return {
    _id: new Types.ObjectId(),
    image: createSeedImage(name).url,
    name,
    slug: createSeedSlug(name),
  };
};
