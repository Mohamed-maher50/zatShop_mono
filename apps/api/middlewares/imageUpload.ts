import type { RequestHandler } from "express";

import multer from "multer";

import { ApiError } from "../utils/apiError.js";

const imageOnlyFilter = (
  _request: Express.Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback,
): void => {
  if (file.mimetype.startsWith("image")) {
    callback(null, true);
    return;
  }

  callback(new ApiError("Only images allowed", 400));
};

export const uploadSingleImage = (fieldName: string): RequestHandler => {
  const upload = multer({
    fileFilter: imageOnlyFilter,
    storage: multer.memoryStorage(),
  });

  return upload.single(fieldName);
};
