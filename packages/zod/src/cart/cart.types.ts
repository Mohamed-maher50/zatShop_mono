import type { z } from "zod";

import type {
  applyCartCouponRequestSchema,
  applyCartCouponSchema,
  cartAddItemSchema,
  cartSkuParamsSchema,
  cartUpdateQuantitySchema,
  createCartItemRequestSchema,
  updateCartItemRequestSchema,
} from "./cart.schema";

export type CartAddItemInput = z.infer<typeof cartAddItemSchema>;
export type CartUpdateQuantityInput = z.infer<typeof cartUpdateQuantitySchema>;
export type ApplyCartCouponInput = z.infer<typeof applyCartCouponSchema>;
export type CartSkuParams = z.infer<typeof cartSkuParamsSchema>;
export type CreateCartItemRequest = z.infer<
  typeof createCartItemRequestSchema
>;
export type UpdateCartItemRequest = z.infer<
  typeof updateCartItemRequestSchema
>;
export type ApplyCartCouponRequest = z.infer<
  typeof applyCartCouponRequestSchema
>;
