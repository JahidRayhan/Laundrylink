import { Router } from "express";
import { createZone, getZones, updateZone, deleteZone } from "../controllers/zone.controller";
import { protect, restrictTo } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/", protect, getZones); // any authenticated role can read (needed at order placement)
router.post("/", protect, restrictTo(ROLES.ADMIN, ROLES.SUPER_ADMIN), createZone);
router.put("/:id", protect, restrictTo(ROLES.ADMIN, ROLES.SUPER_ADMIN), updateZone);
router.delete("/:id", protect, restrictTo(ROLES.ADMIN, ROLES.SUPER_ADMIN), deleteZone);

export default router;
