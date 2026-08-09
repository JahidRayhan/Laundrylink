import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { Review } from "../models/Review";
import { Order } from "../models/Order";
import { DeliveryPartner } from "../models/DeliveryPartner";
import { ORDER_STATUS } from "../config/constants";

// FR-14/FR-15/BR-4/UC-7: customer reviews a completed order. One review per order.
export const submitReview = catchAsync(async (req: Request, res: Response) => {
  const { orderId, shopRating, deliveryRating, comment } = req.body;

  if (!orderId || (!shopRating && !deliveryRating)) {
    throw new ApiError(400, "orderId and at least one of shopRating/deliveryRating are required.");
  }

  const order = await Order.findOne({ _id: orderId, customerId: req.user!.id });
  if (!order) throw new ApiError(404, "Order not found.");

  // BR-4: customers can only review completed orders.
  if (order.orderStatus !== ORDER_STATUS.COMPLETED) {
    throw new ApiError(400, "You can only review completed orders.");
  }

  const existing = await Review.findOne({ orderId });
  if (existing) throw new ApiError(409, "This order has already been reviewed.");

  const review = await Review.create({
    customerId: req.user!.id,
    orderId,
    shopId: order.shopId,
    deliveryPartnerId: order.deliveryPartnerId,
    shopRating,
    deliveryRating,
    comment,
  });

  // Update denormalized delivery partner rating average.
  if (order.deliveryPartnerId && deliveryRating) {
    const partner = await DeliveryPartner.findById(order.deliveryPartnerId);
    if (partner) {
      const newCount = partner.ratingCount + 1;
      const newAvg = (partner.rating * partner.ratingCount + deliveryRating) / newCount;
      partner.rating = Math.round(newAvg * 10) / 10;
      partner.ratingCount = newCount;
      await partner.save();
    }
  }

  res.status(201).json({ success: true, message: "Review submitted.", data: review });
});

export const getShopReviews = catchAsync(async (req: Request, res: Response) => {
  const reviews = await Review.find({ shopId: req.params.shopId }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: reviews.length, data: reviews });
});
