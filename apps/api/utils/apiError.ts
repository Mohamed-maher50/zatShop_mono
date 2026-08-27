export type ErrorStatus = "error" | "fail";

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

export default ApiError;
