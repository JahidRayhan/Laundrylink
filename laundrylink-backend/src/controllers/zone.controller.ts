import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { DeliveryZone } from "../models/DeliveryZone";

// FR-46: Admin creates/edits delivery zones with tier + pricing.
export const createZone = catchAsync(async (req: Request, res: Response) => {
  const { zoneName, difficultyTier, baseCharge, partnerPayout } = req.body;

  if (!zoneName || !difficultyTier || baseCharge === undefined || partnerPayout === undefined) {
    throw new ApiError(400, "zoneName, difficultyTier, baseCharge, and partnerPayout are required.");
  }

  if (partnerPayout > baseCharge) {
    throw new ApiError(400, "partnerPayout cannot exceed baseCharge (platform would lose money on delivery).");
  }

  const zone = await DeliveryZone.create({ zoneName, difficultyTier, baseCharge, partnerPayout });
  res.status(201).json({ success: true, data: zone });
});

export const getZones = catchAsync(async (_req: Request, res: Response) => {
  const zones = await DeliveryZone.find().sort({ zoneName: 1 });
  res.status(200).json({ success: true, count: zones.length, data: zones });
});

export const updateZone = catchAsync(async (req: Request, res: Response) => {
  const zone = await DeliveryZone.findById(req.params.id);
  if (!zone) throw new ApiError(404, "Zone not found.");

  const editable = ["zoneName", "difficultyTier", "baseCharge", "partnerPayout", "isActive"];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) (zone as any)[field] = req.body[field];
  });

  if (zone.partnerPayout > zone.baseCharge) {
    throw new ApiError(400, "partnerPayout cannot exceed baseCharge.");
  }

  await zone.save();
  res.status(200).json({ success: true, data: zone });
});

export const deleteZone = catchAsync(async (req: Request, res: Response) => {
  const zone = await DeliveryZone.findByIdAndDelete(req.params.id);
  if (!zone) throw new ApiError(404, "Zone not found.");
  res.status(200).json({ success: true, message: "Zone deleted." });
});
