// Custom error class so controllers can `throw new ApiError(404, "Shop not found")`
// and the central error handler (middleware/errorHandler.ts) turns it into the
// standardized { success, message } response described in SRS Section 27.
export class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}
