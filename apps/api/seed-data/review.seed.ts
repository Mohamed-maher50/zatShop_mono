import type { Types } from "mongoose";

import { faker } from "@faker-js/faker";

export interface ReviewSeed {
  product: Types.ObjectId;
  rating: number;
  review: string;
  user: Types.ObjectId;
}

export interface ReviewSeedOptions {
  productId: Types.ObjectId;
  userId: Types.ObjectId;
}

export const createReviewSeed = ({
  productId,
  userId,
}: ReviewSeedOptions): ReviewSeed => ({
  product: productId,
  rating: faker.number.int({ max: 5, min: 1 }),
  review: faker.lorem.sentences({ max: 3, min: 1 }),
  user: userId,
});
