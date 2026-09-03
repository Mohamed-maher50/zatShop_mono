import type { ErrorRequestHandler, Response } from "express";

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

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "An unexpected error occurred";

const handleDuplicateFieldsDatabaseError = (error: Error): ApiError => {
  const value =
    error.message.match(/(["'])(?:(?=(\\?))\2.)*?\1/)?.[0] ?? "unknown";
  return new ApiError(
    `Duplicate field value: ${value}. Please use another value!`,
    400,
  );
};

const normalizeError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error;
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
      return handleDuplicateFieldsDatabaseError(error);
    }

    if (error.name === "ValidationError") {
      return new ApiError(error.message, 400);
    }
    if (error.name === "JsonWebTokenError") {
      return new ApiError("Invalid Token. please login again", 401);
    }

    if (error.name === "TokenExpiredError") {
      return new ApiError("Expired Token. please login again", 401);
    }
  }

  return new ApiError(getErrorMessage(error), getStatusCode(error));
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

const globalError: ErrorRequestHandler = (error, _request, response, _next) => {
  const appError = normalizeError(error);

  if (isDevelopmentEnvironment()) {
    sendErrorForDevelopment(appError, response);
    return;
  }

  sendErrorForProduction(appError, response);
};

export { globalError };
export default globalError;
