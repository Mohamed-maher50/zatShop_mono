import { faker } from "@faker-js/faker";

import type { SeedImage } from "./types.js";

export const createSeedImage = (alt: string): SeedImage => ({
  alt,
  url: faker.image.url({ height: 800, width: 1200 }),
});

export const createSeedSlug = (value: string): string =>
  `${faker.helpers.slugify(value).toLowerCase()}-${faker.string.alphanumeric({
    casing: "lower",
    length: 6,
  })}`;

export const createUniqueSeedName = (
  value: string,
  maximumLength = 64,
): string => {
  const suffix = faker.string.alphanumeric({ casing: "lower", length: 6 });
  const base = value.slice(0, maximumLength - suffix.length - 1);

  return `${base}-${suffix}`;
};

export const roundCurrency = (value: number): number =>
  Number(value.toFixed(2));
