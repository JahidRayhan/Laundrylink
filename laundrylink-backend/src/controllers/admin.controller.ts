import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { LaundryShop } from "../models/LaundryShop";
import { DeliveryPartner } from "../models/DeliveryPartner";
import { User } from "../models/User";
import { LedgerEntry } from "../models/Ledger";
import { getBalanceSummary } from "../services/ledger.service";
import { VERIFICATION_STATUS, LISTING_STATUS, LEDGER_OWNER_TYPE } from "../config/constants";

// FR-32: verify/reject a shop's identity documents.
export const verifyShop = catchAsync(async (req: Request, res: Response) => {
  const { decision } = req.body; // "Verified" | "Rejected"
  if (![VERIFICATION_STATUS.VERIFIED, VERIFICATION_STATUS.REJECTED].includes(decision)) {
    throw new ApiError(400, 'decision must be "Verified" or "Rejected".');
  }

  const shop = await LaundryShop.findByIdAndUpdate(
    req.params.id,
    { verificationStatus: decision },
    { new: true }
  );
  if (!shop) throw new ApiError(404, "Shop not found.");

  res.status(200).json({ success: true, message: `Shop ${decision.toLowerCase()}.`, data: shop });
});

// FR-43/UC-2 step 5b: mark listing fee paid, activating the shop's listing.
// Simulated payment for the prototype - no real gateway.
export const activateShopListing = catchAsync(async (req: Request, res: Response) => {
  const shop = await LaundryShop.findById(req.params.id);
  if (!shop) throw new ApiError(404, "Shop not found.");

  if (shop.verificationStatus !== VERIFICATION_STATUS.VERIFIED) {
    throw new ApiError(400, "Shop must be verified before its listing can be activated.");
  }

  shop.listingStatus = LISTING_STATUS.ACTIVE;
  await shop.save();

  res.status(200).json({
    success: true,
    message: "Listing fee marked as paid. Shop is now live on the platform.",
    data: shop,
  });
});

// FR-33: verify/reject a delivery partner.
export const verifyDeliveryPartner = catchAsync(async (req: Request, res: Response) => {
  const { decision } = req.body;
  if (![VERIFICATION_STATUS.VERIFIED, VERIFICATION_STATUS.REJECTED].includes(decision)) {
    throw new ApiError(400, 'decision must be "Verified" or "Rejected".');
  }

  const partner = await DeliveryPartner.findByIdAndUpdate(
    req.params.id,
    { verificationStatus: decision },
    { new: true }
  );
  if (!partner) throw new ApiError(404, "Delivery partner not found.");

  res.status(200).json({
    success: true,
    message: `Delivery partner ${decision.toLowerCase()}.`,
    data: partner,
  });
});

export const getPendingShops = catchAsync(async (_req: Request, res: Response) => {
  const shops = await LaundryShop.find({ verificationStatus: VERIFICATION_STATUS.PENDING });
  res.status(200).json({ success: true, count: shops.length, data: shops });
});

export const getPendingPartners = catchAsync(async (_req: Request, res: Response) => {
  const partners = await DeliveryPartner.find({ verificationStatus: VERIFICATION_STATUS.PENDING });
  res.status(200).json({ success: true, count: partners.length, data: partners });
});

// General partner listing (optionally filtered by verificationStatus) - used by
// admin UI features like the settlement ledger lookup that need to reference
// any partner, not just ones awaiting verification.
export const listAllPartners = catchAsync(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.verificationStatus = req.query.status;

  const partners = await DeliveryPartner.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: partners.length, data: partners });
});

// FR-34: suspend/reactivate any user account (BR: fraud handling)
export const setUserActiveStatus = catchAsync(async (req: Request, res: Response) => {
  const { isActive } = req.body;
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: Boolean(isActive) },
    { new: true }
  );
  if (!user) throw new ApiError(404, "User not found.");

  res.status(200).json({
    success: true,
    message: isActive ? "Account reactivated." : "Account suspended.",
    data: user,
  });
});

export const listAllUsers = catchAsync(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.role) filter.role = req.query.role;

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: users.length, data: users });
});

// FR-50: view running balances (settlement dashboard)
export const getShopBalance = catchAsync(async (req: Request, res: Response) => {
  const summary = await getBalanceSummary(LEDGER_OWNER_TYPE.SHOP, req.params.shopId);
  res.status(200).json({ success: true, data: summary });
});

export const getPartnerBalance = catchAsync(async (req: Request, res: Response) => {
  const summary = await getBalanceSummary(LEDGER_OWNER_TYPE.DELIVERY_PARTNER, req.params.partnerId);
  res.status(200).json({ success: true, data: summary });
});

// FR-51: manually mark a set of ledger entries as settled (simulated payout cycle).
export const settleBalance = catchAsync(async (req: Request, res: Response) => {
  const { ownerType, ownerId } = req.body;
  if (!ownerType || !ownerId) throw new ApiError(400, "ownerType and ownerId are required.");

  const result = await LedgerEntry.updateMany(
    { ownerType, ownerId, isSettled: false },
    { isSettled: true, settledAt: new Date() }
  );

  res.status(200).json({
    success: true,
    message: `${result.modifiedCount} ledger entries marked as settled.`,
  });
});

// FR-38: basic platform reporting (counts - enough for a prototype dashboard)
export const getReportsSummary = catchAsync(async (_req: Request, res: Response) => {
  const [totalShops, verifiedShops, totalPartners, verifiedPartners, totalCustomers] =
    await Promise.all([
      LaundryShop.countDocuments(),
      LaundryShop.countDocuments({ verificationStatus: VERIFICATION_STATUS.VERIFIED }),
      DeliveryPartner.countDocuments(),
      DeliveryPartner.countDocuments({ verificationStatus: VERIFICATION_STATUS.VERIFIED }),
      User.countDocuments({ role: "customer" }),
    ]);

  res.status(200).json({
    success: true,
    data: { totalShops, verifiedShops, totalPartners, verifiedPartners, totalCustomers },
  });
});
