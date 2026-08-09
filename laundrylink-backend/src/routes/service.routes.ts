import { Router } from "express";
import {
  createService,
  updateService,
  deleteService,
  getServicesByShop,
  getMyServices,
} from "../controllers/service.controller";
import { protect, restrictTo } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/shop/:shopId", getServicesByShop); // public
router.get("/mine", protect, restrictTo(ROLES.SHOP_OWNER), getMyServices);
router.post("/", protect, restrictTo(ROLES.SHOP_OWNER), createService);
router.put("/:id", protect, restrictTo(ROLES.SHOP_OWNER), updateService);
router.delete("/:id", protect, restrictTo(ROLES.SHOP_OWNER), deleteService);

export default router;
