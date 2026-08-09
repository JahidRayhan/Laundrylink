import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { Order } from "../models/Order";
import { Service } from "../models/Service";
import { LaundryShop } from "../models/LaundryShop";
import { DeliveryZone } from "../models/DeliveryZone";
import { Delivery } from "../models/Delivery";
import { Notification } from "../models/Notification";
import { postOrderCompletionLedgerEntries } from "../services/ledger.service";
import { ORDER_STATUS, VERIFICATION_STATUS, LISTING_STATUS } from "../config/constants";

// FR-9/FR-10/UC-4: place an order. This is where zone-based delivery pricing
// (Addendum §2) and the commission snapshot (Addendum §1) both get applied.
export const placeOrder = catchAsync(async (req: Request, res: Response) => {
  const { shopId, items, pickupAddress, deliveryAddress, scheduledPickupTime } = req.body;

  if (!shopId || !items?.length || !pickupAddress || !deliveryAddress) {
    throw new ApiError(
      400,
      "shopId, items, pickupAddress, and deliveryAddress are required."
    );
  }

  const shop = await LaundryShop.findById(shopId);
  if (!shop) throw new ApiError(404, "Shop not found.");

  // BR-2: only verified + listed shops can receive orders.
  if (
    shop.verificationStatus !== VERIFICATION_STATUS.VERIFIED ||
    shop.listingStatus !== LISTING_STATUS.ACTIVE
  ) {
    throw new ApiError(400, "This shop is not currently accepting orders.");
  }

  // Resolve & snapshot each line item from the live Service catalog.
  const serviceIds = items.map((i: any) => i.serviceId);
  const services = await Service.find({ _id: { $in: serviceIds }, shopId, isActive: true });

  if (services.length !== serviceIds.length) {
    throw new ApiError(400, "One or more selected services are invalid or unavailable.");
  }

  let totalPrice = 0;
  const orderItems = items.map((i: any) => {
    const svc = services.find((s) => s._id.toString() === i.serviceId)!;
    const quantity = i.quantity || 1;
    totalPrice += svc.price * quantity;
    return {
      serviceId: svc._id,
      serviceName: svc.serviceName,
      unitPrice: svc.price,
      quantity,
    };
  });

  // FR-47: resolve delivery pricing from the shop's zone, with a platform
  // default fallback (FR-48) so order placement never hard-fails on missing
  // zone config.
  let deliveryCharge = 100; // fallback default charge
  let partnerPayout = 60; // fallback default payout
  let zoneId = shop.zoneId;

  if (shop.zoneId) {
    const zone = await DeliveryZone.findById(shop.zoneId);
    if (zone && zone.isActive) {
      deliveryCharge = zone.baseCharge;
      partnerPayout = zone.partnerPayout;
      zoneId = zone._id;
    }
  }

  const grandTotal = totalPrice + deliveryCharge;

  const order = await Order.create({
    customerId: req.user!.id,
    shopId,
    items: orderItems,
    totalPrice,
    deliveryCharge,
    grandTotal,
    zoneId,
    partnerPayout, // snapshot now; commissionAmount stays 0 until completion
    pickupAddress,
    deliveryAddress,
    scheduledPickupTime,
  });

  // Create the paired Delivery tracking record (Addendum flow: pickup/delivery
  // assignment is tracked separately from order status).
  await Delivery.create({ orderId: order._id, status: "Unassigned" });

  // FR-12: notify the shop owner of a new order.
  await Notification.create({
    userId: shop.ownerId,
    title: "New Order Received",
    message: `You have a new order (#${order._id.toString().slice(-6)}).`,
    type: "NewOrder",
    relatedOrderId: order._id,
  });

  res.status(201).json({ success: true, message: "Order placed successfully.", data: order });
});

// FR-11: customer views their orders
export const getMyOrders = catchAsync(async (req: Request, res: Response) => {
  const orders = await Order.find({ customerId: req.user!.id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: orders.length, data: orders });
});

// Shop owner: orders for their shop
export const getShopOrders = catchAsync(async (req: Request, res: Response) => {
  const shop = await LaundryShop.findOne({ ownerId: req.user!.id });
  if (!shop) throw new ApiError(404, "You have not registered a shop yet.");

  const orders = await Order.find({ shopId: shop._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: orders.length, data: orders });
});

export const getOrderById = catchAsync(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found.");
  res.status(200).json({ success: true, data: order });
});

// FR-20/FR-21/UC-5: shop accepts/rejects and progresses order status.
// BR-7: orders can only be cancelled before processing begins - enforced here.
const SHOP_ALLOWED_TRANSITIONS: Record<string, string[]> = {
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.SHOP_ACCEPTED, ORDER_STATUS.REJECTED],
  [ORDER_STATUS.SHOP_ACCEPTED]: [ORDER_STATUS.PICKUP_ASSIGNED],
  [ORDER_STATUS.PICKED_UP]: [ORDER_STATUS.PROCESSING],
  [ORDER_STATUS.PROCESSING]: [ORDER_STATUS.READY_FOR_DELIVERY],
};

export const updateOrderStatusByShop = catchAsync(async (req: Request, res: Response) => {
  const { status } = req.body;
  const shop = await LaundryShop.findOne({ ownerId: req.user!.id });
  if (!shop) throw new ApiError(404, "You have not registered a shop yet.");

  const order = await Order.findOne({ _id: req.params.id, shopId: shop._id });
  if (!order) throw new ApiError(404, "Order not found for your shop.");

  const allowed = SHOP_ALLOWED_TRANSITIONS[order.orderStatus] || [];
  if (!allowed.includes(status)) {
    throw new ApiError(
      400,
      `Cannot move order from "${order.orderStatus}" to "${status}".`
    );
  }

  order.orderStatus = status;
  await order.save();

  await Notification.create({
    userId: order.customerId,
    title: "Order Update",
    message: `Your order is now: ${status}.`,
    type: status === ORDER_STATUS.SHOP_ACCEPTED ? "OrderAccepted" : "System",
    relatedOrderId: order._id,
  });

  res.status(200).json({ success: true, data: order });
});

// Customer cancels (BR-7: only before processing begins)
export const cancelOrder = catchAsync(async (req: Request, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, customerId: req.user!.id });
  if (!order) throw new ApiError(404, "Order not found.");

  const cancellableStates = [ORDER_STATUS.PENDING, ORDER_STATUS.SHOP_ACCEPTED];
  if (!cancellableStates.includes(order.orderStatus as any)) {
    throw new ApiError(400, "Order can no longer be cancelled - processing has begun.");
  }

  order.orderStatus = ORDER_STATUS.CANCELLED;
  await order.save();

  res.status(200).json({ success: true, message: "Order cancelled.", data: order });
});

// UC-6 step 5 / FR-49: mark delivered & completed. In a fuller build this
// would be triggered by the delivery partner's "confirm delivery" action;
// exposed here as a direct endpoint for the prototype's simpler flow.
// This is the point where commission is calculated and ledger entries fire.
export const completeOrder = catchAsync(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found.");

  if (order.orderStatus === ORDER_STATUS.COMPLETED) {
    throw new ApiError(400, "Order is already completed.");
  }

  const shop = await LaundryShop.findById(order.shopId);
  if (!shop) throw new ApiError(404, "Associated shop not found.");

  // FR-44: commission calculated on totalPrice only (Addendum BR-12), snapshot
  // using the shop's commission rate at completion time.
  order.commissionAmount = Math.round((order.totalPrice * shop.commissionRate) / 100);
  order.orderStatus = ORDER_STATUS.COMPLETED;
  order.paymentStatus = "Paid"; // COD assumed collected on delivery
  await order.save();

  await Delivery.findOneAndUpdate(
    { orderId: order._id },
    { status: "Delivered", deliveredAt: new Date() }
  );

  // FR-49: write ledger entries for commission owed + delivery partner payout
  await postOrderCompletionLedgerEntries(order);

  await Notification.create({
    userId: order.customerId,
    title: "Order Completed",
    message: "Your laundry has been delivered. Thank you for using LaundryLink!",
    type: "OrderCompleted",
    relatedOrderId: order._id,
  });

  res.status(200).json({ success: true, message: "Order marked completed.", data: order });
});
