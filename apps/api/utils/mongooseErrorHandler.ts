import type { Request } from "express";
import type { ValidationErrors } from "./apiError.js";

import mongoose from "mongoose";

import { ApiValidationError } from "./apiError.js";

const { MongoServerError } = mongoose.mongo;

export class MongooseErrorHandler {
  /**
   * Creates a handler that localizes errors with the current request locale.
   *
   * @param request - The request that provides the translation function.
   */
  public constructor(private readonly request: Request) {}

  /**
   * Converts supported Mongoose errors into API validation errors.
   *
   * @param error - The error thrown by Mongoose or MongoDB.
   * @returns A localized validation error, or `null` when the error is unsupported.
   */
  public normalize(error: unknown): ApiValidationError | null {
    if (error instanceof mongoose.Error.ValidationError) {
      return this.normalizeValidationError(error);
    }

    if (error instanceof mongoose.Error.CastError) {
      return this.normalizeCastError(error);
    }

    const mongoServerError = this.getMongoServerError(error);
    if (mongoServerError?.code === 11000) {
      return this.normalizeDuplicateKeyError(mongoServerError);
    }

    return null;
  }

  /**
   * Wraps field errors in the API's localized validation-error response.
   *
   * @param errors - Validation messages grouped by field path.
   * @returns The API validation error sent to the client.
   */
  private createValidationError(errors: ValidationErrors): ApiValidationError {
    return new ApiValidationError(this.request.t("errors.validation"), errors);
  }

  /**
   * Extracts a MongoDB server error, including errors stored as an Error cause.
   *
   * @param error - The unknown error to inspect.
   * @returns The MongoDB server error, or `null` when it is not present.
   */
  private getMongoServerError(
    error: unknown,
  ): mongoose.mongo.MongoServerError | null {
    if (error instanceof MongoServerError) return error;

    if (error instanceof Error && error.cause instanceof MongoServerError) {
      return error.cause;
    }

    return null;
  }

  /**
   * Converts an invalid Mongoose-cast value into a localized field error.
   *
   * @param error - The Mongoose cast error containing the invalid path and value.
   * @returns A localized API validation error for that field.
   */
  private normalizeCastError(
    error: mongoose.Error.CastError,
  ): ApiValidationError {
    return this.createValidationError({
      [error.path]: [
        this.request.t("validation.invalidValue", {
          value: String(error.value),
        }),
      ],
    });
  }

  /**
   * Converts a MongoDB duplicate-key error into a localized field error.
   *
   * @param error - The MongoDB server error with duplicate-key metadata.
   * @returns A localized API validation error for the duplicated field.
   */
  private normalizeDuplicateKeyError(
    error: mongoose.mongo.MongoServerError,
  ): ApiValidationError {
    const [field = "_root", value = "unknown"] =
      Object.entries(error.keyValue ?? {})[0] ?? [];
    const message = this.request.t("errors.duplicateField", {
      value: String(value),
    });

    return this.createValidationError({ [field]: [message] });
  }

  /**
   * Translates every Mongoose schema validation message by its configured key.
   *
   * @param error - The Mongoose validation error containing field-level errors.
   * @returns A localized API validation error with messages grouped by field path.
   */
  private normalizeValidationError(
    error: mongoose.Error.ValidationError,
  ): ApiValidationError {
    const errors = Object.entries(error.errors).reduce<ValidationErrors>(
      (result, [key, validationError]) => {
        const field = validationError.path || key;
        const translatedMessage = this.request.t(validationError.message);
        const message =
          translatedMessage === validationError.message
            ? validationError.message
            : translatedMessage;
        result[field] = [...(result[field] ?? []), message];

        return result;
      },
      {},
    );

    return this.createValidationError(errors);
  }
}
