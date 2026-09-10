import type { ErrorRequestHandler, Response } from "express";

import { isDevelopmentEnvironment } from "../config/env.js";
import { ApiError, ApiValidationError } from "../utils/apiError.js";
import { normalizeError } from "./errorNormalizers.js";

const getPublicErrorResponse = (error: ApiError) => ({
  ...(error instanceof ApiValidationError ? { errors: error.errors } : {}),
  message: error.message,
  status: error.status,
});

const sendErrorForDevelopment = (error: ApiError, response: Response): void => {
  response.status(error.statusCode).json({
    ...getPublicErrorResponse(error),
    error,
    stack: error.stack,
  });
};

const sendErrorForProduction = (error: ApiError, response: Response): void => {
  response.status(error.statusCode).json(getPublicErrorResponse(error));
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
