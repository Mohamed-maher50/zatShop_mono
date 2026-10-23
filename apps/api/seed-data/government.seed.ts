import { faker } from "@faker-js/faker";

import { createUniqueSeedName } from "./utils.js";

export interface GovernmentSeed {
  code?: string;
  isActive: boolean;
  name: string;
}

export const createGovernmentSeed = (): GovernmentSeed => ({
  code: faker.location.zipCode("??"),
  isActive: faker.datatype.boolean(0.9),
  name: createUniqueSeedName(faker.location.state()),
});
