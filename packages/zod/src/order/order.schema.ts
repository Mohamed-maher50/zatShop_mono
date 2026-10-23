import { z } from "zod";

import { addressSchema } from "../address";
import { entityIdParamsSchema, mongoObjectIdSchema } from "../shared";

export const orderPaymentMethodSchema = z.enum(["cash", "card"], {
  message: "يرجى اختيار طريقة الدفع.",
});

export const orderShippingAddressSchema = addressSchema;

export const createOrderSchema = z.object({
  shippingAddress: orderShippingAddressSchema,
});

export const checkoutOrderFormSchema = createOrderSchema.extend({
  cartId: mongoObjectIdSchema,
  method: orderPaymentMethodSchema,
});

export const orderCartParamsSchema = z.object({
  cartId: mongoObjectIdSchema,
});
export const orderParamsSchema = entityIdParamsSchema;
