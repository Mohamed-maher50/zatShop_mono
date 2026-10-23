import { faker } from "@faker-js/faker";

export interface ContactSeed {
  email: string;
  message: string;
  name: string;
  status: "open" | "closed";
  subject: "product" | "order" | "feedback" | "partnership" | "other";
}

export const createContactSeed = (): ContactSeed => ({
  email: faker.internet.email().toLowerCase(),
  message: faker.lorem.paragraph(),
  name: faker.person.fullName(),
  status: faker.helpers.arrayElement(["open", "closed"]),
  subject: faker.helpers.arrayElement([
    "product",
    "order",
    "feedback",
    "partnership",
    "other",
  ]),
});
