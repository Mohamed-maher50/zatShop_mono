import type multer from "multer";

import { imageMimeTypeSchema } from "../../schemas/uploads/imageUpload.schema.js";
import { ApiValidationError } from "../../utils/apiError.js";

export const imageOnlyFilter = (
  request: Express.Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback,
): void => {
  const validation = imageMimeTypeSchema.safeParse(file.mimetype);
  if (!validation.success)
    return callback(
      new ApiValidationError(request.t("errors.validation"), {
        [file.fieldname]: validation.error.issues.map((issue) => issue.message),
      }),
    );

  callback(null, true);
};
