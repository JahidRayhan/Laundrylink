import { Request, Response, NextFunction, RequestHandler } from "express";

// Wraps an async controller so rejected promises are forwarded to Express's
// error handler instead of crashing the process or needing try/catch everywhere.
export const catchAsync = (fn: RequestHandler): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
