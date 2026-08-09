import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { Notification } from "../models/Notification";

// FR-12: customers (and other roles) receive notifications.
export const getMyNotifications = catchAsync(async (req: Request, res: Response) => {
  const notifications = await Notification.find({ userId: req.user!.id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: notifications.length, data: notifications });
});

export const markAsRead = catchAsync(async (req: Request, res: Response) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!.id },
    { isRead: true },
    { new: true }
  );
  res.status(200).json({ success: true, data: notification });
});
