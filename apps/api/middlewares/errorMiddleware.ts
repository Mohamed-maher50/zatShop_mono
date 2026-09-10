import type { ErrorRequestHandler, Request, Response } from "express";

import { MulterError } from "multer";

import { isDevelopmentEnvironment } from "../config/env.js";
import { ApiError, ApiValidationError } from "../utils/apiError.js";
import mongoose from "mongoose";
import type { TFunction } from "i18next";
const { MongoServerError } = mongoose.mongo;
interface ErrorMetadata extends Error {
  code?: unknown;
  statusCode?: unknown;
}
const ERRORS_MESSAGES_MAP: Record<
  string,
  {
    i18n: boolean;
    value: string;
  }
> = {
  JsonWebTokenError: {
    i18n: true,
    value: "errors.invalidToken",
  },
  TokenExpiredError: {
    value: "errors.expiredToken",
    i18n: true,
  },
  ValidationError: {
    value: "errors.validation",
    i18n: true,
  },
};

const getErrorMessageMap = <Err extends Error>(
  err: Err,
  i18n: TFunction,
): string => {
  const errorMessage = ERRORS_MESSAGES_MAP[err.name];

  if (!errorMessage.i18n && errorMessage.value) return err.name || "حدث خطاء";

  if (errorMessage.i18n) return i18n(errorMessage.value) || errorMessage.value;

  return errorMessage.value;
};
const getStatusCode = (error: unknown): number => {
  if (error instanceof ApiError) {
    return error.statusCode;
  }

  if (error instanceof Error) {
    const { statusCode } = error as ErrorMetadata;
    if (typeof statusCode === "number") {
      return statusCode;
    }
  }

  return 500;
};

const getErrorMessage = (error: unknown, request: Request): string =>
  error instanceof Error ? error.message : request.t("errors.unexpected");

const handleDuplicateFieldsDatabaseError = (
  error: Error,
  request: Request,
): ApiError => {
  const value =
    error.message.match(/(["'])(?:(?=(\\?))\2.)*?\1/)?.[0] ?? "unknown";
  return new ApiError(request.t("errors.duplicateField", { value }), 400);
};

const normalizeError = (
  error: unknown,
  request: Request,
): ApiError | ApiValidationError => {
  if (error instanceof ApiError) return error;

  if (error instanceof MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Image must be 5 MB or smaller"
        : error.message;

    return new ApiError(message, 400);
  }

  if (
    error instanceof mongoose.Error &&
    error.cause instanceof MongoServerError
  ) {
    const { code } = error as ErrorMetadata;
    if (code === 11000) {
      const path = Object.keys(error.cause.keyValue ?? {})[0];

      return handleDuplicateFieldsDatabaseError(error, request);
    }
    const responseApiErrorMessage = getErrorMessageMap(error, request.t);
    return new ApiError(responseApiErrorMessage, 400);
  }

  return new ApiError(getErrorMessage(error, request), getStatusCode(error));
};

const sendErrorForDevelopment = (error: ApiError, response: Response): void => {
  response.status(error.statusCode).json({
    error,
    message: error.message,
    stack: error.stack,
    status: error.status,
  });
};

const sendErrorForProduction = (error: ApiError, response: Response): void => {
  response.status(error.statusCode).json({
    message: error.message,
    status: error.status,
  });
};

const globalError: ErrorRequestHandler = (error, request, response, _next) => {
  const appError = normalizeError(error, request);

  if (isDevelopmentEnvironment()) {
    sendErrorForDevelopment(appError, response);
    return;
  }

  sendErrorForProduction(appError, response);
};

export { globalError };
export default globalError;
