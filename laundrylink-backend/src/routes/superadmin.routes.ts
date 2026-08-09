import { Router } from "express";
import {
  createAdmin,
  getPlatformConfig,
  updatePlatformConfig,
  overrideShopCommission,
  getPlatformAnalytics,
} from "../controllers/superadmin.controller";
import { protect, restrictTo } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.use(protect, restrictTo(ROLES.SUPER_ADMIN));

router.post("/admins", createAdmin);
router.get("/config", getPlatformConfig);
router.put("/config", updatePlatformConfig);
router.put("/shops/:shopId/commission", overrideShopCommission);
router.get("/analytics", getPlatformAnalytics);

export default router;
