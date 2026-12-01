export type ErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "INVALID_TRANSITION"
  | "RESOLUTION_REQUIRED"
  | "INVALID_REFUND"
  | "DUPLICATE_LIVE_REQUEST"
  | "REQUEST_LOCKED"
  | "REMOVAL_NOT_ALLOWED"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  status: number;
  code: ErrorCode;
  details?: unknown;

  constructor(
    status: number,
    code: ErrorCode,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function errorBody(error: AppError) {
  return {
    error: {
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    },
  };
}
