import { Router } from "express";
import {
  registerPartner,
  getMyPartnerProfile,
  setAvailability,
  getAvailableDeliveries,
  acceptDelivery,
  confirmPickup,
  confirmDelivery,
  updateLocation,
  getMyDeliveryHistory,
} from "../controllers/delivery.controller";
import { protect, restrictTo } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.post("/register", protect, restrictTo(ROLES.DELIVERY_PARTNER), registerPartner);
router.get("/me", protect, restrictTo(ROLES.DELIVERY_PARTNER), getMyPartnerProfile);
router.put("/availability", protect, restrictTo(ROLES.DELIVERY_PARTNER), setAvailability);
router.get("/available", protect, restrictTo(ROLES.DELIVERY_PARTNER), getAvailableDeliveries);
router.put("/:deliveryId/accept", protect, restrictTo(ROLES.DELIVERY_PARTNER), acceptDelivery);
router.put("/:deliveryId/pickup", protect, restrictTo(ROLES.DELIVERY_PARTNER), confirmPickup);
router.put("/:deliveryId/deliver", protect, restrictTo(ROLES.DELIVERY_PARTNER), confirmDelivery);
router.put("/location", protect, restrictTo(ROLES.DELIVERY_PARTNER), updateLocation);
router.get("/history", protect, restrictTo(ROLES.DELIVERY_PARTNER), getMyDeliveryHistory);

export default router;
