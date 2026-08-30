import { z } from "zod";

export const brandSchema = z.object({
  name: z.string().min(3, "Brand name must be at least 3 characters").max(32),
  image: z.url("Must be a valid URL"),
});

export type BrandFormValues = z.infer<typeof brandSchema>;

const uploadedBrandImageSchema = z
  .object({
    fieldname: z.literal("image"),
    mimetype: z.string().startsWith("image/"),
  })
  .passthrough();

export const createBrandRequestSchema = z
  .object({
    body: brandSchema.partial({ image: true }),
    file: uploadedBrandImageSchema.optional(),
  })
  .superRefine(({ body, file }, context) => {
    if (!body.image && !file) {
      context.addIssue({
        code: "custom",
        path: ["body", "image"],
        message: "Brand image is required",
      });
    }
  });
