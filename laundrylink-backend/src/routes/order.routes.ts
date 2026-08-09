import { Router } from "express";
import {
  placeOrder,
  getMyOrders,
  getShopOrders,
  getOrderById,
  updateOrderStatusByShop,
  cancelOrder,
  completeOrder,
} from "../controllers/order.controller";
import { protect, restrictTo } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.post("/", protect, restrictTo(ROLES.CUSTOMER), placeOrder);
router.get("/mine", protect, restrictTo(ROLES.CUSTOMER), getMyOrders);
router.get("/shop", protect, restrictTo(ROLES.SHOP_OWNER), getShopOrders);
router.get("/:id", protect, getOrderById);
router.put("/:id/status", protect, restrictTo(ROLES.SHOP_OWNER), updateOrderStatusByShop);
router.put("/:id/cancel", protect, restrictTo(ROLES.CUSTOMER), cancelOrder);
router.put(
  "/:id/complete",
  protect,
  restrictTo(ROLES.DELIVERY_PARTNER, ROLES.ADMIN, ROLES.SUPER_ADMIN),
  completeOrder
);

export default router;
