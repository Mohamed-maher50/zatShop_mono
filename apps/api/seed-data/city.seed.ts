import type { Types } from "mongoose";

import { faker } from "@faker-js/faker";

import { createUniqueSeedName } from "./utils.js";

export interface CitySeed {
  government_id: Types.ObjectId;
  isActive: boolean;
  name: string;
}

export const createCitySeed = (governmentId: Types.ObjectId): CitySeed => ({
  government_id: governmentId,
  isActive: faker.datatype.boolean(0.9),
  name: createUniqueSeedName(faker.location.city()),
});
