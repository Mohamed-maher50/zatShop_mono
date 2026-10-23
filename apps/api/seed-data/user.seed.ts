import type { Types } from "mongoose";

import { faker } from "@faker-js/faker";

import type { SeedAddress } from "./types.js";
import { createSeedSlug } from "./utils.js";

export interface UserSeed {
  addresses: SeedAddress[];
  email: string;
  image: string;
  name: string;
  password: string;
  phone: string;
  points_balance: number;
  role: "user" | "manager" | "admin";
  slug: string;
  wishlist: Types.ObjectId[];
}

export interface UserSeedOptions {
  addressId?: Types.ObjectId;
  cityId?: Types.ObjectId;
  governmentId?: Types.ObjectId;
  wishlist?: Types.ObjectId[];
}

export const createUserSeed = ({
  addressId,
  cityId,
  governmentId,
  wishlist = [],
}: UserSeedOptions = {}): UserSeed => {
  const name = faker.person.fullName();
  const phone = `01${faker.string.numeric(9)}`;

  return {
    addresses:
      cityId || governmentId
        ? [
            {
              _id: addressId,
              address: faker.location.streetAddress(),
              apartment: faker.location.secondaryAddress(),
              city: cityId,
              fullName: name,
              governorate: governmentId,
              isDefault: true,
              phone,
            },
          ]
        : [],
    email: `seed-${faker.string.uuid()}@example.test`,
    image: faker.image.avatar(),
    name,
    password: "SeedPassword123!",
    phone,
    points_balance: faker.number.int({ max: 5_000, min: 0 }),
    role: faker.helpers.arrayElement(["user", "manager", "admin"]),
    slug: createSeedSlug(name),
    wishlist,
  };
};
