import type { RequestHandler } from "express";

import multer from "multer";

import { imageOnlyFilter } from "../lib/multer/checkUploadedImageType.js";
import { MAX_IMAGE_UPLOAD_BYTES } from "../schemas/uploads/imageUpload.schema.js";

export const uploadSingleImage = (fieldName: string): RequestHandler => {
  const upload = multer({
    fileFilter: imageOnlyFilter,
    limits: { fileSize: MAX_IMAGE_UPLOAD_BYTES },
    storage: multer.memoryStorage(),
  });
  return upload.single(fieldName);
};
