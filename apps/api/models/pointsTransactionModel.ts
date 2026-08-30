import mongoose, { Types } from "mongoose";
import type { PointsTransactionEntity } from "../types/pointsTransactionType.js";

const PointsTransactionSchema = new mongoose.Schema<PointsTransactionEntity>(
  {
    orderId: {
      type: Types.ObjectId,
      ref: "Order",
    },
    userId: {
      type: Types.ObjectId,
      ref: "User",
    },
    activationDate: {
      type: Date,
    },
    amount: {
      type: Number,
      default: 0,
      min: 0,
    },
    type: {
      type: String,
      enum: ["EARN", "REDEEM", "EXPIRE", "REVERSAL"],
    },
    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "CANCELLED"],
      default: "PENDING",
    },
    expiresAt: {
      type: Date,
      default: () => {
        const date = new Date();
        date.setFullYear(date.getFullYear() + 1);
        return date;
      },
    },
  },
  { timestamps: true },
);

const PointsTransactionModel = mongoose.model<PointsTransactionEntity>(
  "PointsTransaction",
  PointsTransactionSchema,
);
PointsTransactionSchema.index(
  {
    orderId: 1,
    userId: 1,
  },
  {
    unique: true,
  },
);
export default PointsTransactionModel;
