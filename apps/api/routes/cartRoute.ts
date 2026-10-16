import express from "express";
import {
  applyCartCouponSchema,
  cartAddItemSchema,
  cartProductParamsSchema,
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
  .route("/:productId")
  .put(
    validate({
      body: cartUpdateQuantitySchema,
      params: cartProductParamsSchema,
    }),
    updateCartProductCount,
  )
  .delete(validate({ params: cartProductParamsSchema }), removeCartProduct);

export default router;
