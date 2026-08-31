import {
  couponParamsRequestSchema,
  createCouponRequestSchema,
  updateCouponRequestSchema,
} from "@repo/zod";
import express from "express";

import * as authController from "../controllers/authController.js";
import {
  createCoupon,
  deleteCoupon,
  getCoupon,
  getCoupons,
  updateCoupon,
} from "../controllers/couponController.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";

const router = express.Router();

router.use(authController.auth, authController.allowedTo("admin", "manager"));

router
  .route("/")
  .get(getCoupons)
  .post(zodValidatorMiddleware(createCouponRequestSchema), createCoupon);

router
  .route("/:id")
  .get(zodValidatorMiddleware(couponParamsRequestSchema), getCoupon)
  .put(zodValidatorMiddleware(updateCouponRequestSchema), updateCoupon)
  .delete(zodValidatorMiddleware(couponParamsRequestSchema), deleteCoupon);

export default router;
