import type { z } from "zod";

import type {
  couponParamsSchema,
  couponSchema,
  createCouponSchema,
  updateCouponSchema,
} from "./coupon.schema";

export type CouponFormValues = z.infer<typeof couponSchema>;
export type CouponParams = z.infer<typeof couponParamsSchema>;
export type CreateCouponInput = z.infer<typeof createCouponSchema>;
export type UpdateCouponInput = z.infer<typeof updateCouponSchema>;
