import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { LaundryShop } from "../models/LaundryShop";
import { VERIFICATION_STATUS, LISTING_STATUS, ROLES } from "../config/constants";

// FR-16/UC-2 step 1-3: shop owner registers their business + uploads docs.
// Starts unverified & unlisted until Admin approves and fee is paid.
export const registerShop = catchAsync(async (req: Request, res: Response) => {
  const { shopName, description, address, phone, email, logo, verificationDocs, zoneId } =
    req.body;

  if (!shopName || !address || !phone || !email) {
    throw new ApiError(400, "shopName, address, phone, and email are required.");
  }

  const shop = await LaundryShop.create({
    ownerId: req.user!.id,
    shopName,
    description,
    address,
    phone,
    email,
    logo,
    verificationDocs,
    zoneId,
  });

  res.status(201).json({
    success: true,
    message: "Shop registered. Awaiting admin verification and listing fee payment.",
    data: shop,
  });
});

// FR-6: customers search/browse. Only orderable shops shown to customers;
// shop owners/admins can see everything via query flag.
export const getShops = catchAsync(async (req: Request, res: Response) => {
  const isPrivileged =
    req.user && [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(req.user.role as any);

  const filter: Record<string, unknown> = {};
  if (!isPrivileged) {
    filter.verificationStatus = VERIFICATION_STATUS.VERIFIED;
    filter.listingStatus = LISTING_STATUS.ACTIVE;
    filter.isActive = true;
  }

  if (req.query.zoneId) filter.zoneId = req.query.zoneId;
  if (req.query.search) {
    filter.shopName = { $regex: req.query.search as string, $options: "i" };
  }

  const shops = await LaundryShop.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: shops.length, data: shops });
});

// FR-7: shop details
export const getShopById = catchAsync(async (req: Request, res: Response) => {
  const shop = await LaundryShop.findById(req.params.id);
  if (!shop) throw new ApiError(404, "Shop not found.");
  res.status(200).json({ success: true, data: shop });
});

// Shop owner's own shop (for dashboard use)
export const getMyShop = catchAsync(async (req: Request, res: Response) => {
  const shop = await LaundryShop.findOne({ ownerId: req.user!.id });
  if (!shop) throw new ApiError(404, "You have not registered a shop yet.");
  res.status(200).json({ success: true, data: shop });
});

export const updateMyShop = catchAsync(async (req: Request, res: Response) => {
  const shop = await LaundryShop.findOne({ ownerId: req.user!.id });
  if (!shop) throw new ApiError(404, "You have not registered a shop yet.");

  const editable = ["shopName", "description", "address", "phone", "email", "logo", "zoneId"];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) (shop as any)[field] = req.body[field];
  });

  await shop.save();
  res.status(200).json({ success: true, message: "Shop updated.", data: shop });
});
