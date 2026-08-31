import type multer from "multer";
import ApiError from "../../utils/apiError.js";

export const imageOnlyFilter = (
  _request: Express.Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback,
): void => {
  if (!file.mimetype.startsWith("image/"))
    return callback(new ApiError("Only images allowed", 400));

  callback(null, true);
};
