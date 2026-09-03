import type { z } from "zod";

import type {
  couponParamsSchema,
  couponSchema,
  createCouponRequestSchema,
  createCouponSchema,
  updateCouponRequestSchema,
  updateCouponSchema,
} from "./coupon.schema";

export type CouponFormValues = z.infer<typeof couponSchema>;
export type CouponParams = z.infer<typeof couponParamsSchema>;
export type CreateCouponInput = z.infer<typeof createCouponSchema>;
export type CreateCouponRequest = z.infer<typeof createCouponRequestSchema>;
export type UpdateCouponInput = z.infer<typeof updateCouponSchema>;
export type UpdateCouponRequest = z.infer<typeof updateCouponRequestSchema>;
