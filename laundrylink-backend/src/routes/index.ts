import { Router } from "express";
import authRoutes from "./auth.routes";
import shopRoutes from "./shop.routes";
import serviceRoutes from "./service.routes";
import orderRoutes from "./order.routes";
import deliveryRoutes from "./delivery.routes";
import adminRoutes from "./admin.routes";
import superadminRoutes from "./superadmin.routes";
import zoneRoutes from "./zone.routes";
import reviewRoutes from "./review.routes";
import notificationRoutes from "./notification.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/shops", shopRoutes);
router.use("/services", serviceRoutes);
router.use("/orders", orderRoutes);
router.use("/delivery-partners", deliveryRoutes);
router.use("/admin", adminRoutes);
router.use("/superadmin", superadminRoutes);
router.use("/zones", zoneRoutes);
router.use("/reviews", reviewRoutes);
router.use("/notifications", notificationRoutes);

export default router;
