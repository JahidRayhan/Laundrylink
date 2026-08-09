import { Router } from "express";
import {
  registerShop,
  getShops,
  getShopById,
  getMyShop,
  updateMyShop,
} from "../controllers/shop.controller";
import { protect, restrictTo } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.get("/", getShops); // public browsing (optionally authenticated for privileged view)
router.get("/mine", protect, restrictTo(ROLES.SHOP_OWNER), getMyShop);
router.put("/mine", protect, restrictTo(ROLES.SHOP_OWNER), updateMyShop);
router.get("/:id", getShopById);
router.post("/", protect, restrictTo(ROLES.SHOP_OWNER), registerShop);

export default router;
