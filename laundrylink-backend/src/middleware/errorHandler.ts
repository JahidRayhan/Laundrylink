import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";

// Catches errors forwarded via next(err) (including from catchAsync) and
// returns the standardized { success, message } shape described in SRS
// Section 27, with appropriate HTTP status codes.
export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // Mongoose duplicate key error (e.g. email already registered)
  if (typeof err === "object" && err !== null && "code" in err && (err as any).code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with this value already exists.",
    });
  }

  // Mongoose validation error
  if (err instanceof Error && err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
};

export const notFound = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};
