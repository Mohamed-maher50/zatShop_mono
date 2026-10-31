import { z } from "zod";

const imageFile = z.custom<File>(
  (value) => typeof File !== "undefined" && value instanceof File,
  "Choose an image.",
);

export const dashboardProductSchema = z.object({
  title: z.string().trim().min(3),
  description: z.string().trim().min(10),
  category: z.string().min(1),
  brand: z.string(),
  price: z.coerce.number().positive(),
  priceAfterDiscount: z.string(),
  stock: z.coerce.number().int().min(0),
  isFreeShipping: z.boolean(),
  imageCover: imageFile.optional(),
  existingImages: z.array(z.object({
    url: z.string().url(),
    id: z.string().nullable().optional(),
    alt: z.string().nullable().optional(),
  })),
  images: z.array(imageFile).max(5),
}).superRefine(({ price, priceAfterDiscount, existingImages, images }, context) => {
  if (priceAfterDiscount && (Number(priceAfterDiscount) <= 0 || Number(priceAfterDiscount) >= price)) {
    context.addIssue({ code: "custom", path: ["priceAfterDiscount"], message: "Discounted price must be below the price." });
  }
  if (existingImages.length + images.length > 5) {
    context.addIssue({ code: "custom", path: ["images"], message: "The gallery can contain up to five images." });
  }
});

export type DashboardProductInput = z.infer<typeof dashboardProductSchema>;
