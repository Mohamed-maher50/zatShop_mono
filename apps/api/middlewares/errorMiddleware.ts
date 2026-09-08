import type { ErrorRequestHandler, Request, Response } from "express";

import { MulterError } from "multer";

import { isDevelopmentEnvironment } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";
import mongoose, { MongooseError } from "mongoose";

interface ErrorMetadata extends Error {
  code?: unknown;
  statusCode?: unknown;
}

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

const normalizeError = (error: unknown, request: Request): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Image must be 5 MB or smaller"
        : error.message;

    return new ApiError(message, 400);
  }

  if (error instanceof MongooseError) {
    console.log("Validation errors:", error);
  }
  // console.log(error);
  // if (error instanceof MongooseError) {
  //   console.log(error.message);
  //   console.log(error.stack);
  //   console.log(error.name);
  // }

  if (error instanceof Error) {
    const { code } = error as ErrorMetadata;
    if (code === 11000) {
      console.log("Duplicate field error:", error.message);
      return handleDuplicateFieldsDatabaseError(error, request);
    }

    if (error.name === "ValidationError") {
      return new ApiError(error.message, 400);
    }
    if (error.name === "JsonWebTokenError") {
      return new ApiError(request.t("errors.invalidToken"), 401);
    }

    if (error.name === "TokenExpiredError") {
      return new ApiError(request.t("errors.expiredToken"), 401);
    }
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
