import type { Types } from "mongoose";

import { faker } from "@faker-js/faker";

export interface PointsBalanceSeed {
  availableBalance: number;
  lifetimeEarned: number;
  pendingBalance: number;
  userId: Types.ObjectId;
}

export const createPointsBalanceSeed = (
  userId: Types.ObjectId,
): PointsBalanceSeed => {
  const lifetimeEarned = faker.number.int({ max: 5_000, min: 0 });
  const availableBalance = faker.number.int({ max: lifetimeEarned, min: 0 });

  return {
    availableBalance,
    lifetimeEarned,
    pendingBalance: faker.number.int({ max: 500, min: 0 }),
    userId,
  };
};
