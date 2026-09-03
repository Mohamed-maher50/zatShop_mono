import type multer from "multer";
import { z } from "zod";
import ApiError from "../../utils/apiError.js";

const imageMimeTypeSchema = z.string().startsWith("image/");

export const imageOnlyFilter = (
  _request: Express.Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback,
): void => {
  const validation = imageMimeTypeSchema.safeParse(file.mimetype);
  if (!validation.success)
    return callback(new ApiError("Only image files are allowed", 400));

  callback(null, true);
};
