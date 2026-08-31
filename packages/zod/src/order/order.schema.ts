import { z } from "zod";

import { entityIdParamsSchema, mongoObjectIdSchema } from "../shared";
import { egyptianPhoneSchema } from "../user";

export const orderPaymentMethodSchema = z.enum(["cash", "card"], {
  message: "Please choose a payment method",
});

export const orderShippingAddressSchema = z.object({
  address: z.string().trim().min(1, "Address is required").max(300),
  apartment: z.string().trim().max(100).optional(),
  city: z.string().trim().min(1, "City is required").max(100),
  firstName: z.string().trim().min(1, "First name is required").max(100),
  governorate: z.string().trim().min(1, "Governorate is required").max(100),
  lastName: z.string().trim().min(1, "Last name is required").max(100),
  phone: egyptianPhoneSchema,
});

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

export const createCashOrderRequestSchema = z.object({
  body: createOrderSchema,
  params: orderCartParamsSchema,
});

export const createCardOrderRequestSchema = z.object({
  body: createOrderSchema,
  params: orderCartParamsSchema,
});

export const orderParamsRequestSchema = z.object({
  params: orderParamsSchema,
});
