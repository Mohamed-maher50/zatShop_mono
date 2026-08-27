import mongoose from "mongoose";

interface CouponEntity {
  active?: boolean;
  discount: number;
  expire: Date;
  name: string;
}

const couponSchema = new mongoose.Schema<CouponEntity>(
  {
    name: {
      required: [true, "coupon name required"],
      trim: true,
      type: String,
      unique: true,
    },
    expire: {
      required: [true, "coupon expire time required"],
      type: Date,
    },
    discount: {
      required: [true, "coupon discount required"],
      type: Number,
    },
    active: {
      default: true,
      type: Boolean,
    },
  },
  { timestamps: true },
);

const CouponModel = mongoose.model<CouponEntity>("Coupon", couponSchema);

export { CouponModel };
export default CouponModel;
