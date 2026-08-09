import { Request, Response, NextFunction } from "express";
import { verifyToken, JwtPayload } from "../utils/jwt";
import { ApiError } from "../utils/ApiError";
import { Role } from "../config/constants";
import { User } from "../models/User";

// Extend Express's Request type so `req.user` is typed everywhere downstream.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

// FR-4: JWT authentication. Reads "Authorization: Bearer <token>".
export const protect = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      throw new ApiError(401, "Not authenticated. Missing or invalid token.");
    }

    const token = header.split(" ")[1];
    const decoded = verifyToken(token);

    // Confirm the user still exists and isn't suspended (BR: Admins can
    // suspend fraudulent accounts - a stale JWT shouldn't bypass that).
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      throw new ApiError(401, "Account not found or has been suspended.");
    }

    req.user = decoded;
    next();
  } catch (err) {
    if (err instanceof ApiError) return next(err);
    next(new ApiError(401, "Invalid or expired token."));
  }
};

// FR-5: role-based access control. Usage: restrictTo(ROLES.ADMIN, ROLES.SUPER_ADMIN)
export const restrictTo = (...allowedRoles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, "You do not have permission to perform this action.")
      );
    }
    next();
  };
};
