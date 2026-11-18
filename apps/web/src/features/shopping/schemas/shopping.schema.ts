import { z } from "zod";

export const cartProductSchema = z.object({
  id: z.string().min(1).max(200),
  name: z.string().min(1).max(250),
  imageSrc: z.string().refine((value) => {
    if (value.startsWith("/")) return !value.startsWith("//");
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }),
  price: z.number().finite().positive(),
});
export const cartItemSchema = cartProductSchema.extend({
  quantity: z.number().int().min(1).max(99),
});
export const shoppingSchema = z.object({
  items: z.array(cartItemSchema).max(100),
  favorites: z.array(z.string().min(1).max(200)).max(300),
});
export type CartProduct = z.infer<typeof cartProductSchema>;
export type CartItem = z.infer<typeof cartItemSchema>;
export type ShoppingState = z.infer<typeof shoppingSchema>;
