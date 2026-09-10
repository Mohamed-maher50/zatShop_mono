import { z } from "zod";

import { entityIdParamsSchema, mongoObjectIdSchema } from "../shared";
import { egyptianPhoneSchema } from "../user";

export const orderPaymentMethodSchema = z.enum(["cash", "card"], {
  message: "يرجى اختيار طريقة الدفع.",
});

export const orderShippingAddressSchema = z.object({
  address: z.string().trim().min(1, "العنوان مطلوب.").max(300),
  apartment: z.string().trim().max(100).optional(),
  city: z.string().trim().min(1, "المدينة مطلوبة.").max(100),
  firstName: z.string().trim().min(1, "الاسم الأول مطلوب.").max(100),
  governorate: z.string().trim().min(1, "المحافظة مطلوبة.").max(100),
  lastName: z.string().trim().min(1, "اسم العائلة مطلوب.").max(100),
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
