import {
  couponParamsSchema,
  createCouponSchema,
  updateCouponSchema,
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
  .post(zodValidatorMiddleware({ body: createCouponSchema }), createCoupon);

router
  .route("/:id")
  .get(zodValidatorMiddleware({ params: couponParamsSchema }), getCoupon)
  .put(
    zodValidatorMiddleware({
      body: updateCouponSchema,
      params: couponParamsSchema,
    }),
    updateCoupon,
  )
  .delete(zodValidatorMiddleware({ params: couponParamsSchema }), deleteCoupon);

export default router;
