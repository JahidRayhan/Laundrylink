import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { User } from "../models/User";
import { signToken } from "../utils/jwt";
import { ROLES } from "../config/constants";

// FR-1: registration. Public roles only (customer, shop_owner, delivery_partner) -
// admin/super_admin accounts are created by Super Admin (FR-39), never self-registered.
export const register = catchAsync(async (req: Request, res: Response) => {
  const { fullName, email, phone, password, role, address } = req.body;

  if (!fullName || !email || !phone || !password) {
    throw new ApiError(400, "fullName, email, phone, and password are required.");
  }

  const publicRoles: string[] = [
    ROLES.CUSTOMER,
    ROLES.SHOP_OWNER,
    ROLES.DELIVERY_PARTNER,
  ];
  const assignedRole = publicRoles.includes(role) ? role : ROLES.CUSTOMER;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const user = await User.create({
    fullName,
    email,
    phone,
    password,
    role: assignedRole,
    address,
  });

  const token = signToken({ id: user._id.toString(), role: user.role });

  res.status(201).json({
    success: true,
    message: "Account created successfully.",
    data: {
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    },
  });
});

// FR-2: secure login
export const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required.");
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password.");
  }

  if (!user.isActive) {
    throw new ApiError(403, "This account has been suspended. Contact support.");
  }

  const token = signToken({ id: user._id.toString(), role: user.role });

  res.status(200).json({
    success: true,
    message: "Login successful.",
    data: {
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    },
  });
});

// Client-side token discard is enough for a JWT-only prototype; this endpoint
// exists mainly to give the mobile/web apps a consistent "logout" call to make.
export const logout = catchAsync(async (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "Logged out successfully." });
});

export const getMe = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw new ApiError(404, "User not found.");

  res.status(200).json({ success: true, data: user });
});
