import type { ErrorRequestHandler } from "express-zod-safe";
import validate, { setGlobalOptions } from "express-zod-safe";

import { ApiValidationError } from "../utils/apiError.js";
import {
  mapZodIssuesToValidationErrors,
  mergeValidationErrors,
} from "../utils/validationErrors.js";

const validationErrorHandler: ErrorRequestHandler = (errors, request, res) => {
  const validationErrors = errors.reduce(
    (result, { errors: zodError, type }) =>
      mergeValidationErrors(
        result,
        mapZodIssuesToValidationErrors(zodError.issues, type),
      ),
    {},
  );
  const error = new ApiValidationError(
    request.t("errors.validation"),
    validationErrors,
  );

  res.status(error.statusCode).json({
    errors: error.errors,
    message: error.message,
    status: error.status,
  });
};

setGlobalOptions({
  defaultSchemaObject: "lax",
  handler: validationErrorHandler,
  missingSchemaBehavior: "any",
});

export { validate };
