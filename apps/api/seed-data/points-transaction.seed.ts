import type { Types } from "mongoose";

import { faker } from "@faker-js/faker";

import type { PointsTransactionType } from "../types/pointsTransactionType.js";

export interface PointsTransactionSeed {
  activationDate: Date;
  amount: number;
  expiresAt: Date;
  orderId: Types.ObjectId;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  type: PointsTransactionType;
  userId: Types.ObjectId;
}

export interface PointsTransactionSeedOptions {
  orderId: Types.ObjectId;
  userId: Types.ObjectId;
}

export const createPointsTransactionSeed = ({
  orderId,
  userId,
}: PointsTransactionSeedOptions): PointsTransactionSeed => ({
  activationDate: faker.date.recent({ days: 30 }),
  amount: faker.number.int({ max: 1_000, min: 1 }),
  expiresAt: faker.date.future({ years: 1 }),
  orderId,
  status: faker.helpers.arrayElement(["PENDING", "CONFIRMED", "CANCELLED"]),
  type: faker.helpers.arrayElement(["EARN", "REDEEM", "EXPIRE", "REVERSAL"]),
  userId,
});
