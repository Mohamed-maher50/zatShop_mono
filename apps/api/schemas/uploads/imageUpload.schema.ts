import { z } from "zod";

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;

export const imageMimeTypeSchema = z
  .string()
  .startsWith("image/", "File must be an image");

export const createImageFileSchema = (fieldName: string) =>
  z
    .object({
      buffer: z.instanceof(Buffer),
      encoding: z.string(),
      fieldname: z.literal(fieldName),
      mimetype: imageMimeTypeSchema,
      originalname: z.string().min(1, "File name is required"),
      size: z
        .number()
        .int()
        .positive("File cannot be empty")
        .max(MAX_IMAGE_UPLOAD_BYTES, "Image must be 5 MB or smaller"),
    })
    .passthrough();

export const imageFileSchema = createImageFileSchema("image");

export const productFilesSchema = z.object({
  imageCover: z.array(createImageFileSchema("imageCover")).length(1).optional(),
  images: z.array(createImageFileSchema("images")).max(5).optional(),
});
