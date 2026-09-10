export type ErrorStatus = "error" | "fail";

export type ValidationErrors = Record<string, string[]>;

export class ApiError extends Error {
  public readonly isOperational = true;
  public readonly status: ErrorStatus;
  public readonly statusCode: number;

  public constructor(message: string, statusCode: number) {
    super(message);

    this.name = "ApiError";
    this.statusCode = statusCode;
    this.status = statusCode >= 400 && statusCode < 500 ? "fail" : "error";

    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export class ApiValidationError extends ApiError {
  public readonly errors: ValidationErrors;

  public constructor(
    message: string,
    errors: ValidationErrors,
    statusCode = 400,
  ) {
    super(message, statusCode);

    this.errors = errors;
    this.name = "ApiValidationError";
    Object.setPrototypeOf(this, ApiValidationError.prototype);
  }
}

export default ApiError;
