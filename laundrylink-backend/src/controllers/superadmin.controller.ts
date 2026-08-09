import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { User } from "../models/User";
import { PlatformConfig } from "../models/PlatformConfig";
import { LaundryShop } from "../models/LaundryShop";
import { ROLES } from "../config/constants";

// FR-39: Super Admin creates Admin accounts (never self-registered, unlike
// customer/shop_owner/delivery_partner in auth.controller.register).
export const createAdmin = catchAsync(async (req: Request, res: Response) => {
  const { fullName, email, phone, password } = req.body;

  if (!fullName || !email || !phone || !password) {
    throw new ApiError(400, "fullName, email, phone, and password are required.");
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, "An account with this email already exists.");

  const admin = await User.create({
    fullName,
    email,
    phone,
    password,
    role: ROLES.ADMIN,
  });

  res.status(201).json({
    success: true,
    message: "Admin account created.",
    data: { id: admin._id, fullName: admin.fullName, email: admin.email, role: admin.role },
  });
});

// FR-40/FR-41: view & update platform-wide defaults (singleton config doc,
// created lazily on first read).
const getOrCreateConfig = async () => {
  let config = await PlatformConfig.findOne();
  if (!config) config = await PlatformConfig.create({});
  return config;
};

export const getPlatformConfig = catchAsync(async (_req: Request, res: Response) => {
  const config = await getOrCreateConfig();
  res.status(200).json({ success: true, data: config });
});

export const updatePlatformConfig = catchAsync(async (req: Request, res: Response) => {
  const config = await getOrCreateConfig();

  const editable = [
    "defaultCommissionRate",
    "defaultListingFee",
    "defaultDeliveryBaseCharge",
    "defaultDeliveryPartnerPayout",
  ];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) (config as any)[field] = req.body[field];
  });

  await config.save();
  res.status(200).json({ success: true, message: "Platform settings updated.", data: config });
});

// FR-45: Super Admin can override a specific shop's commission rate
// (e.g. a promotional lower rate for a new partner shop).
export const overrideShopCommission = catchAsync(async (req: Request, res: Response) => {
  const { commissionRate } = req.body;
  if (commissionRate === undefined || commissionRate < 0 || commissionRate > 100) {
    throw new ApiError(400, "commissionRate must be a number between 0 and 100.");
  }

  const shop = await LaundryShop.findByIdAndUpdate(
    req.params.shopId,
    { commissionRate },
    { new: true }
  );
  if (!shop) throw new ApiError(404, "Shop not found.");

  res.status(200).json({
    success: true,
    message: `Commission rate for ${shop.shopName} updated to ${commissionRate}%. Applies to future orders only.`,
    data: shop,
  });
});

export const getPlatformAnalytics = catchAsync(async (_req: Request, res: Response) => {
  const [totalUsers, totalShops, totalAdmins] = await Promise.all([
    User.countDocuments(),
    LaundryShop.countDocuments(),
    User.countDocuments({ role: ROLES.ADMIN }),
  ]);

  res.status(200).json({ success: true, data: { totalUsers, totalShops, totalAdmins } });
});
