import { Router } from "express";
import {
  verifyShop,
  activateShopListing,
  verifyDeliveryPartner,
  getPendingShops,
  getPendingPartners,
  listAllPartners,
  setUserActiveStatus,
  listAllUsers,
  getShopBalance,
  getPartnerBalance,
  settleBalance,
  getReportsSummary,
} from "../controllers/admin.controller";
import { protect, restrictTo } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

// All admin routes require Admin or Super Admin.
router.use(protect, restrictTo(ROLES.ADMIN, ROLES.SUPER_ADMIN));

router.get("/shops/pending", getPendingShops);
router.put("/shops/:id/verify", verifyShop);
router.put("/shops/:id/activate-listing", activateShopListing);

router.get("/partners/pending", getPendingPartners);
router.get("/partners", listAllPartners);
router.put("/partners/:id/verify", verifyDeliveryPartner);

router.get("/users", listAllUsers);
router.put("/users/:id/status", setUserActiveStatus);

router.get("/ledger/shop/:shopId", getShopBalance);
router.get("/ledger/partner/:partnerId", getPartnerBalance);
router.post("/ledger/settle", settleBalance);

router.get("/reports/summary", getReportsSummary);

export default router;
