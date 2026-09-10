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
import { validate } from "../middlewares/requestValidation.js";

const router = express.Router();

router.use(authController.auth, authController.allowedTo("admin", "manager"));

router
  .route("/")
  .get(getCoupons)
  .post(validate({ body: createCouponSchema }), createCoupon);

router
  .route("/:id")
  .get(validate({ params: couponParamsSchema }), getCoupon)
  .put(
    validate({
      body: updateCouponSchema,
      params: couponParamsSchema,
    }),
    updateCoupon,
  )
  .delete(validate({ params: couponParamsSchema }), deleteCoupon);

export default router;
