import type { RequestHandler } from "express";

import multer from "multer";
// import { imageOnlyFilter } from "../lib/multer/checkUploadedImageType.js";

export const uploadSingleImage = (fieldName: string): RequestHandler => {
  const upload = multer({
    // fileFilter: imageOnlyFilter,
    storage: multer.memoryStorage(),
  });
  return upload.single(fieldName);
};
