import { model, Schema, Types } from "mongoose";
interface pointsBalanceEntity {
  userId: Types.ObjectId;
  availableBalance: number;
  lifetimeEarned: number;
  pendingBalance: number;
}
const pointsBalanceSchema = new Schema<pointsBalanceEntity>(
  {
    userId: {
      type: Types.ObjectId,
      ref: "User",
    },
    availableBalance: {
      type: Number,
      default: 0,
    },
    lifetimeEarned: {
      type: Number,
      default: 0,
    },
    pendingBalance: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: {
      updatedAt: "lastUpdatedAt",
    },
  },
);

const pointsBalanceModel = model<pointsBalanceEntity>(
  "pointsBalance",
  pointsBalanceSchema,
);
export default pointsBalanceModel;
