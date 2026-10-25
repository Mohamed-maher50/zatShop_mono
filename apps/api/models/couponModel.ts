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
    },
    type: {
      type: String,
      enum: ["fixed", "percentage"],
      validate: {
        validator: function (value: string) {
          if (value === "percentage") return this.discount <= 100;
          return true;
        },
        message: "Percentage discount cannot exceed 100",
      },
    },
    active: {
      default: true,
      type: Boolean,
    },
  },
  { timestamps: true },
);

export type Coupon = InferSchemaType<typeof couponSchema>;
export type CouponeTypeName = Coupon["type"];

const CouponModel = mongoose.model<Coupon>("Coupon", couponSchema);

export { CouponModel };
export default CouponModel;
