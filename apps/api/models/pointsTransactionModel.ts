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
      min: [0, "validation.pointsTransaction.amount.min"],
    },
    type: {
      type: String,
      enum: {
        values: ["EARN", "REDEEM", "EXPIRE", "REVERSAL"],
        message: "validation.pointsTransaction.type.invalid",
      },
    },
    status: {
      type: String,
      enum: {
        values: ["PENDING", "CONFIRMED", "CANCELLED"],
        message: "validation.pointsTransaction.status.invalid",
      },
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
