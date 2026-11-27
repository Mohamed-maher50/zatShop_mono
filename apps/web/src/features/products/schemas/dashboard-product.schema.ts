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
  discountType: z.enum(["fixed", "percentage"]),
  discountValue: z.string(),
  stock: z.coerce.number().int().min(0),
  isFreeShipping: z.boolean(),
  imageCover: imageFile.optional(),
  existingImages: z.array(z.object({
    url: z.string().url(),
    id: z.string().nullable().optional(),
    alt: z.string().nullable().optional(),
  })),
  images: z.array(imageFile).max(5),
}).superRefine(({ price, discountType, discountValue, existingImages, images }, context) => {
  if (discountValue && (!Number.isFinite(Number(discountValue)) || Number(discountValue) <= 0 || (discountType === "fixed" ? Number(discountValue) >= price : Number(discountValue) > 100))) {
    context.addIssue({ code: "custom", path: ["discountValue"], message: "Enter a valid discount for the selected type." });
  }
  if (existingImages.length + images.length > 5) {
    context.addIssue({ code: "custom", path: ["images"], message: "The gallery can contain up to five images." });
  }
});

export type DashboardProductInput = z.infer<typeof dashboardProductSchema>;
