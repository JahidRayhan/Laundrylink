import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { Service } from "../models/Service";
import { LaundryShop } from "../models/LaundryShop";

// Helper: confirm the logged-in shop owner actually owns the shop they're
// trying to modify services for.
const getOwnedShopOrThrow = async (userId: string) => {
  const shop = await LaundryShop.findOne({ ownerId: userId });
  if (!shop) throw new ApiError(404, "You have not registered a shop yet.");
  return shop;
};

// FR-18: create service
export const createService = catchAsync(async (req: Request, res: Response) => {
  const shop = await getOwnedShopOrThrow(req.user!.id);
  const { serviceName, description, price, estimatedTime } = req.body;

  if (!serviceName || price === undefined) {
    throw new ApiError(400, "serviceName and price are required.");
  }

  const service = await Service.create({
    shopId: shop._id,
    serviceName,
    description,
    price,
    estimatedTime,
  });

  res.status(201).json({ success: true, data: service });
});

// FR-19: update price / details
export const updateService = catchAsync(async (req: Request, res: Response) => {
  const shop = await getOwnedShopOrThrow(req.user!.id);

  const service = await Service.findOne({ _id: req.params.id, shopId: shop._id });
  if (!service) throw new ApiError(404, "Service not found for your shop.");

  const editable = ["serviceName", "description", "price", "estimatedTime", "isActive"];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) (service as any)[field] = req.body[field];
  });

  await service.save();
  res.status(200).json({ success: true, data: service });
});

export const deleteService = catchAsync(async (req: Request, res: Response) => {
  const shop = await getOwnedShopOrThrow(req.user!.id);
  const service = await Service.findOneAndDelete({ _id: req.params.id, shopId: shop._id });
  if (!service) throw new ApiError(404, "Service not found for your shop.");
  res.status(200).json({ success: true, message: "Service removed." });
});

// Public: list a shop's active services (for customer browsing)
export const getServicesByShop = catchAsync(async (req: Request, res: Response) => {
  const services = await Service.find({ shopId: req.params.shopId, isActive: true });
  res.status(200).json({ success: true, count: services.length, data: services });
});

// Shop owner: manage full catalog including inactive items
export const getMyServices = catchAsync(async (req: Request, res: Response) => {
  const shop = await getOwnedShopOrThrow(req.user!.id);
  const services = await Service.find({ shopId: shop._id });
  res.status(200).json({ success: true, count: services.length, data: services });
});
