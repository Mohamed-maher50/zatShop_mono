import type { Types } from "mongoose";
export type PointsTransactionType = "EARN" | "REDEEM" | "EXPIRE" | "REVERSAL";
export interface PointsTransactionEntity {
  orderId: Types.ObjectId;
  userId: Types.ObjectId;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  activationDate: Date;
  amount: number;
  expiresAt: Date;
  type: PointsTransactionType;
}
