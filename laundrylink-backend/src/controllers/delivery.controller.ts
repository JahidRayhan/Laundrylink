import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { DeliveryPartner } from "../models/DeliveryPartner";
import { Delivery } from "../models/Delivery";
import { Order } from "../models/Order";
import { Notification } from "../models/Notification";
import { VERIFICATION_STATUS, ORDER_STATUS } from "../config/constants";

// FR-24/FR-25/UC-3: delivery partner registers + uploads verification docs.
export const registerPartner = catchAsync(async (req: Request, res: Response) => {
  const { fullName, phone, email, nidNumber, selfieImage, nidFront, nidBack, vehicleType, zoneId } =
    req.body;

  if (!fullName || !phone || !email || !nidNumber || !selfieImage || !nidFront || !nidBack) {
    throw new ApiError(400, "Full name, phone, email, NID number, selfie, and NID images are required.");
  }

  const existing = await DeliveryPartner.findOne({ userId: req.user!.id });
  if (existing) throw new ApiError(409, "You have already registered as a delivery partner.");

  const partner = await DeliveryPartner.create({
    userId: req.user!.id,
    fullName,
    phone,
    email,
    nidNumber,
    selfieImage,
    nidFront,
    nidBack,
    vehicleType,
    zoneId,
  });

  res.status(201).json({
    success: true,
    message: "Registration submitted. Awaiting admin verification.",
    data: partner,
  });
});

export const getMyPartnerProfile = catchAsync(async (req: Request, res: Response) => {
  const partner = await DeliveryPartner.findOne({ userId: req.user!.id });
  if (!partner) throw new ApiError(404, "Delivery partner profile not found.");
  res.status(200).json({ success: true, data: partner });
});

// FR-... availability toggle, used by the partner app before accepting jobs
export const setAvailability = catchAsync(async (req: Request, res: Response) => {
  const { isAvailable } = req.body;
  const partner = await DeliveryPartner.findOneAndUpdate(
    { userId: req.user!.id },
    { isAvailable: Boolean(isAvailable) },
    { new: true }
  );
  if (!partner) throw new ApiError(404, "Delivery partner profile not found.");
  res.status(200).json({ success: true, data: partner });
});

// Unassigned deliveries a verified, available partner can pick up.
// Prototype scope (per SRS §32/limitations): pull-based listing rather than
// automatic push-dispatch - partner browses & accepts, no auto-matching engine.
export const getAvailableDeliveries = catchAsync(async (req: Request, res: Response) => {
  const partner = await DeliveryPartner.findOne({ userId: req.user!.id });
  if (!partner) throw new ApiError(404, "Delivery partner profile not found.");
  if (partner.verificationStatus !== VERIFICATION_STATUS.VERIFIED) {
    throw new ApiError(403, "Your account is not yet verified.");
  }

  const deliveries = await Delivery.find({ status: "Unassigned" })
    .populate("orderId")
    .sort({ createdAt: 1 });

  res.status(200).json({ success: true, count: deliveries.length, data: deliveries });
});

// FR-27/BR-6: accept a delivery assignment. A partner cannot hold multiple
// active assignments simultaneously (prototype limitation, enforced here).
export const acceptDelivery = catchAsync(async (req: Request, res: Response) => {
  const partner = await DeliveryPartner.findOne({ userId: req.user!.id });
  if (!partner) throw new ApiError(404, "Delivery partner profile not found.");
  if (partner.verificationStatus !== VERIFICATION_STATUS.VERIFIED) {
    throw new ApiError(403, "Your account is not yet verified.");
  }

  const activeAssignment = await Delivery.findOne({
    deliveryPartnerId: partner._id,
    status: { $in: ["Assigned", "PickedUp"] },
  });
  if (activeAssignment) {
    throw new ApiError(409, "You already have an active delivery. Complete it before accepting another.");
  }

  const delivery = await Delivery.findOne({ _id: req.params.deliveryId, status: "Unassigned" });
  if (!delivery) throw new ApiError(404, "Delivery not available for assignment.");

  delivery.deliveryPartnerId = partner._id;
  delivery.status = "Assigned";
  delivery.assignedAt = new Date();
  await delivery.save();

  const order = await Order.findByIdAndUpdate(
    delivery.orderId,
    { deliveryPartnerId: partner._id, orderStatus: ORDER_STATUS.PICKUP_ASSIGNED },
    { new: true }
  );

  if (order) {
    await Notification.create({
      userId: order.customerId,
      title: "Delivery Partner Assigned",
      message: `${partner.fullName} will handle your pickup.`,
      type: "PickupAssigned",
      relatedOrderId: order._id,
    });
  }

  res.status(200).json({ success: true, message: "Delivery accepted.", data: delivery });
});

// FR-28: confirm pickup from shop
export const confirmPickup = catchAsync(async (req: Request, res: Response) => {
  const partner = await DeliveryPartner.findOne({ userId: req.user!.id });
  if (!partner) throw new ApiError(404, "Delivery partner profile not found.");

  const delivery = await Delivery.findOne({
    _id: req.params.deliveryId,
    deliveryPartnerId: partner._id,
    status: "Assigned",
  });
  if (!delivery) throw new ApiError(404, "Assigned delivery not found.");

  delivery.status = "PickedUp";
  delivery.pickedUpAt = new Date();
  await delivery.save();

  await Order.findByIdAndUpdate(delivery.orderId, { orderStatus: ORDER_STATUS.PICKED_UP });

  res.status(200).json({ success: true, message: "Pickup confirmed.", data: delivery });
});

// FR-29: confirm final delivery to customer. Order completion (commission +
// ledger) is handled separately via PUT /orders/:id/complete so that flow
// stays the single source of truth for settlement.
export const confirmDelivery = catchAsync(async (req: Request, res: Response) => {
  const partner = await DeliveryPartner.findOne({ userId: req.user!.id });
  if (!partner) throw new ApiError(404, "Delivery partner profile not found.");

  const delivery = await Delivery.findOne({
    _id: req.params.deliveryId,
    deliveryPartnerId: partner._id,
    status: "PickedUp",
  });
  if (!delivery) throw new ApiError(404, "In-progress delivery not found.");

  await Order.findByIdAndUpdate(delivery.orderId, { orderStatus: ORDER_STATUS.OUT_FOR_DELIVERY });

  res.status(200).json({
    success: true,
    message: "Marked out for delivery. Confirm final handoff via order completion.",
    data: delivery,
  });
});

// FR-30: GPS location update
export const updateLocation = catchAsync(async (req: Request, res: Response) => {
  const { longitude, latitude, deliveryId } = req.body;
  if (longitude === undefined || latitude === undefined) {
    throw new ApiError(400, "longitude and latitude are required.");
  }

  const delivery = await Delivery.findByIdAndUpdate(
    deliveryId,
    { currentLocation: { type: "Point", coordinates: [longitude, latitude] } },
    { new: true }
  );
  if (!delivery) throw new ApiError(404, "Delivery not found.");

  res.status(200).json({ success: true, data: delivery });
});

// FR-31: earnings history (unsettled + settled ledger credits for this partner)
export const getMyDeliveryHistory = catchAsync(async (req: Request, res: Response) => {
  const partner = await DeliveryPartner.findOne({ userId: req.user!.id });
  if (!partner) throw new ApiError(404, "Delivery partner profile not found.");

  const deliveries = await Delivery.find({ deliveryPartnerId: partner._id })
    .populate("orderId")
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, count: deliveries.length, data: deliveries });
});
