import { z } from "zod";

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;

export const imageMimeTypeSchema = z
  .string()
  .startsWith("image/", "يجب أن يكون الملف صورة.");

export const createImageFileSchema = (fieldName: string) =>
  z
    .object({
      buffer: z.instanceof(Buffer),
      encoding: z.string(),
      fieldname: z.literal(fieldName),
      mimetype: imageMimeTypeSchema,
      originalname: z.string().min(1, "اسم الملف مطلوب."),
      size: z
        .number()
        .int()
        .positive("لا يمكن أن يكون الملف فارغًا.")
        .max(MAX_IMAGE_UPLOAD_BYTES, "يجب ألا يتجاوز حجم الصورة 5 ميجابايت."),
    })
    .passthrough();

export const imageFileSchema = createImageFileSchema("image");

export const productFilesSchema = z.object({
  imageCover: z.array(createImageFileSchema("imageCover")).length(1).optional(),
  images: z.array(createImageFileSchema("images")).max(5).optional(),
});

export type ProductImageUpload = z.infer<typeof productFilesSchema>;
