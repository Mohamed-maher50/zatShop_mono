import type { Request } from "express";
import type { TFunction } from "i18next";
import type { ValidationErrors } from "../utils/apiError.js";

import mongoose from "mongoose";
import { MulterError } from "multer";
import { ZodError } from "zod";

import { ApiError, ApiValidationError } from "../utils/apiError.js";
import { mapZodIssuesToValidationErrors } from "../utils/validationErrors.js";

const { MongoServerError } = mongoose.mongo;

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

const normalizeMongooseValidationError = (
  error: mongoose.Error.ValidationError,
  request: Request,
): ApiValidationError => {
  const errors = Object.entries(error.errors).reduce<ValidationErrors>(
    (result, [key, validationError]) => {
      const field = validationError.path || key;
      result[field] = [...(result[field] ?? []), validationError.message];

      return result;
    },
    {},
  );

  return createValidationError(request, errors);
};

const normalizeMongooseCastError = (
  error: mongoose.Error.CastError,
  request: Request,
): ApiValidationError =>
  createValidationError(request, { [error.path]: [error.message] });

const getMongoServerError = (
  error: unknown,
): mongoose.mongo.MongoServerError | null => {
  if (error instanceof MongoServerError) return error;

  if (error instanceof Error && error.cause instanceof MongoServerError) {
    return error.cause;
  }

  return null;
};

const normalizeDuplicateKeyError = (
  error: mongoose.mongo.MongoServerError,
  request: Request,
): ApiValidationError => {
  const [field = "_root", value = "unknown"] =
    Object.entries(error.keyValue ?? {})[0] ?? [];
  const message = request.t("errors.duplicateField", { value: String(value) });

  return createValidationError(request, { [field]: [message] });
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

  if (error instanceof mongoose.Error.ValidationError) {
    return normalizeMongooseValidationError(error, request);
  }

  if (error instanceof mongoose.Error.CastError) {
    return normalizeMongooseCastError(error, request);
  }

  const mongoServerError = getMongoServerError(error);
  if (mongoServerError?.code === 11000) {
    return normalizeDuplicateKeyError(mongoServerError, request);
  }

  return new ApiError(getErrorMessage(error, request), getStatusCode(error));
};
