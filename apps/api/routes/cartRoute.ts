import express from "express";
import {
  applyCartCouponSchema,
  cartAddItemSchema,
  cartSkuParamsSchema,
  cartUpdateQuantitySchema,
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
import { validate } from "../middlewares/requestValidation.js";

const router = express.Router();

router.use(
  authController.auth,
  authController.allowedTo("user", "admin", "manager"),
);

router
  .route("/applyCoupon")
  .put(validate({ body: applyCartCouponSchema }), applyCouponToCart);

router
  .route("/")
  .post(validate({ body: cartAddItemSchema }), addProductToCart)
  .get(getLoggedUserCart)
  .delete(clearLoggedUserCart);

router
  .route("/:sku")
  .put(
    validate({
      body: cartUpdateQuantitySchema,
      params: cartSkuParamsSchema,
    }),
    updateCartProductCount,
  )
  .delete(validate({ params: cartSkuParamsSchema }), removeCartProduct);

export default router;
