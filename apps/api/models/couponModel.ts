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
      required: [true, "validation.coupon.name.required"],
      trim: true,
      type: String,
      unique: true,
    },
    expire: {
      required: [true, "validation.coupon.expire.required"],
      type: Date,
    },
    discount: {
      required: [true, "validation.coupon.discount.required"],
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
