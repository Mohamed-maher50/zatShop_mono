import type { z } from "zod";

import type {
  checkoutOrderFormSchema,
  createOrderSchema,
  orderCartParamsSchema,
  orderParamsSchema,
  orderPaymentMethodSchema,
  orderShippingAddressSchema,
} from "./order.schema";

export type OrderPaymentMethod = z.infer<typeof orderPaymentMethodSchema>;
export type OrderShippingAddress = z.infer<typeof orderShippingAddressSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CheckoutOrderFormValues = z.input<typeof checkoutOrderFormSchema>;
export type OrderCartParams = z.infer<typeof orderCartParamsSchema>;
export type OrderParams = z.infer<typeof orderParamsSchema>;
