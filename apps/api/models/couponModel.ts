import mongoose, { type InferSchemaType } from "mongoose";

const couponSchema = new mongoose.Schema(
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
      min: 1,
      validate: {
        validator: function (
          this: { type?: string | null },
          value: number,
        ): boolean {
          return this.type === "fixed" || value <= 100;
        },
        message: "Percentage discount cannot exceed 100",
      },
    },
    type: {
      type: String,
      enum: ["fixed", "percentage"],
      default: "percentage",
    },
    active: {
      default: true,
      type: Boolean,
    },
  },
  { optimisticConcurrency: true, timestamps: true },
);

export type Coupon = InferSchemaType<typeof couponSchema>;
export type CouponeTypeName = Coupon["type"];

const CouponModel = mongoose.model<Coupon>("Coupon", couponSchema);

export { CouponModel };
export default CouponModel;
