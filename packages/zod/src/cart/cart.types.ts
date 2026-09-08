import type { z } from "zod";

import type {
  applyCartCouponSchema,
  cartAddItemSchema,
  cartSkuParamsSchema,
  cartUpdateQuantitySchema,
} from "./cart.schema";

export type CartAddItemInput = z.infer<typeof cartAddItemSchema>;
export type CartUpdateQuantityInput = z.infer<typeof cartUpdateQuantitySchema>;
export type ApplyCartCouponInput = z.infer<typeof applyCartCouponSchema>;
export type CartSkuParams = z.infer<typeof cartSkuParamsSchema>;
