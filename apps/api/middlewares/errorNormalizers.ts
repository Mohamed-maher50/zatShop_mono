import type { Request } from "express";
import type { TFunction } from "i18next";
import type { ValidationErrors } from "../utils/apiError.js";

import { MulterError } from "multer";
import { ZodError } from "zod";

import { ApiError, ApiValidationError } from "../utils/apiError.js";
import { MongooseErrorHandler } from "../utils/mongooseErrorHandler.js";
import { mapZodIssuesToValidationErrors } from "../utils/validationErrors.js";

interface ErrorMetadata extends Error {
  statusCode?: unknown;
}

interface ErrorMessageDefinition {
  i18n: boolean;
  value: string;
}

const ERROR_MESSAGES: Record<string, ErrorMessageDefinition> = {
  JsonWebTokenError: {
    i18n: true,
    value: "errors.invalidToken",
  },
  TokenExpiredError: {
    i18n: true,
    value: "errors.expiredToken",
  },
};

const getMappedErrorMessage = (error: Error, translate: TFunction): string => {
  const definition = ERROR_MESSAGES[error.name];

  if (!definition) return error.message;
  if (definition.i18n) return translate(definition.value) || definition.value;

  return definition.value;
};

const getStatusCode = (error: unknown): number => {
  if (error instanceof ApiError) return error.statusCode;

  if (error instanceof Error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    )
      return 401;
    const { statusCode } = error as ErrorMetadata;
    if (typeof statusCode === "number") return statusCode;
  }

  return 500;
};

const getErrorMessage = (error: unknown, request: Request): string =>
  error instanceof Error
    ? getMappedErrorMessage(error, request.t)
    : request.t("errors.unexpected");

const createValidationError = (
  request: Request,
  errors: ValidationErrors,
): ApiValidationError =>
  new ApiValidationError(request.t("errors.validation"), errors);

const normalizeMulterError = (
  error: MulterError,
  request: Request,
): ApiValidationError => {
  const message =
    error.code === "LIMIT_FILE_SIZE"
      ? request.t("errors.imageTooLarge")
      : error.message;
  return createValidationError(request, {
    [error.field ?? "file"]: [message],
  });
};

export const normalizeError = (error: unknown, request: Request): ApiError => {
  if (error instanceof ApiError) return error;

  if (error instanceof ZodError) {
    return createValidationError(
      request,
      mapZodIssuesToValidationErrors(error.issues),
    );
  }

  if (error instanceof MulterError) {
    return normalizeMulterError(error, request);
  }

  const mongooseError = new MongooseErrorHandler(request).normalize(error);
  if (mongooseError) return mongooseError;

  return new ApiError(getErrorMessage(error, request), getStatusCode(error));
};
