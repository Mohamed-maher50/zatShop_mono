import express from "express";
import {
  applyCartCouponRequestSchema,
  cartSkuParamsRequestSchema,
  createCartItemRequestSchema,
  updateCartItemRequestSchema,
} from "@repo/zod";

import * as authController from "../controllers/authController.js";
import {
  addProductToCart,
  applyCouponToCart,
  clearLoggedUserCart,
  getLoggedUserCart,
  removeCartProduct,
  updateCartProductCount,
} from "../controllers/cartController.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";

const router = express.Router();

router.use(
  authController.auth,
  authController.allowedTo("user", "admin", "manager"),
);

router
  .route("/applyCoupon")
  .put(zodValidatorMiddleware(applyCartCouponRequestSchema), applyCouponToCart);

router
  .route("/")
  .post(zodValidatorMiddleware(createCartItemRequestSchema), addProductToCart)
  .get(getLoggedUserCart)
  .delete(clearLoggedUserCart);

router
  .route("/:sku")
  .put(zodValidatorMiddleware(updateCartItemRequestSchema), updateCartProductCount)
  .delete(zodValidatorMiddleware(cartSkuParamsRequestSchema), removeCartProduct);

export default router;
