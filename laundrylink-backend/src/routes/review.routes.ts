import { Router } from "express";
import { submitReview, getShopReviews } from "../controllers/review.controller";
import { protect, restrictTo } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

router.post("/", protect, restrictTo(ROLES.CUSTOMER), submitReview);
router.get("/shop/:shopId", getShopReviews); // public

export default router;
