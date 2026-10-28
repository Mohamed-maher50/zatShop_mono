import { z } from "zod";
import { cartItemSchema } from "@/features/shopping";

export const contactSchema = z.object({
  firstName: z.string().trim().min(2, "Enter at least 2 characters.").max(60),
  lastName: z.string().trim().min(2, "Enter at least 2 characters.").max(60),
  email: z.string().trim().email("Enter a valid email address.").max(160),
  phone: z
    .string()
    .trim()
    .regex(
      /^[+\d\s()-]{8,20}$/,
      "Enter a valid phone number (8–20 characters).",
    ),
});
export const addressSchema = z.object({
  address: z
    .string()
    .trim()
    .min(5, "Enter your street and building number.")
    .max(180),
  apartment: z.string().trim().max(80),
  city: z.string().trim().min(2, "Enter your city.").max(80),
  governorate: z.string().trim().min(2, "Enter your governorate.").max(80),
  postalCode: z
    .string()
    .trim()
    .max(12)
    .regex(/^[\w -]*$/, "Enter a valid postal code."),
});
export const savedAddressSchema = addressSchema.extend({
  id: z.string().min(1).max(80),
  label: z.string().trim().min(1, "Give this address a name.").max(40),
});
export const addressBookEntrySchema = savedAddressSchema.omit({ id: true });
export const accountSchema = z.object({
  details: contactSchema.nullable(),
  address: addressSchema.nullable(),
  // Optional only to preserve profiles saved before the address book existed.
  addresses: z.array(savedAddressSchema).optional(),
  defaultAddressId: z.string().min(1).max(80).nullable().optional(),
});
export const demoOrderSchema = z.object({
  id: z.string().min(1).max(80),
  createdAt: z.string().datetime(),
  items: z.array(cartItemSchema).min(1).max(100),
  subtotal: z.number().finite().nonnegative(),
  shipping: z.number().finite().nonnegative(),
  total: z.number().finite().nonnegative(),
  delivery: z.enum(["standard", "express"]),
});
export const demoOrdersSchema = z.array(demoOrderSchema).max(50);
export type ContactDetails = z.infer<typeof contactSchema>;
export type ShippingAddress = z.infer<typeof addressSchema>;
export type SavedAddress = z.infer<typeof savedAddressSchema>;
export type AddressBookEntry = z.infer<typeof addressBookEntrySchema>;
export type AccountDetails = z.infer<typeof accountSchema>;
export type DemoOrder = z.infer<typeof demoOrderSchema>;
