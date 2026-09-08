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
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";

const router = express.Router();

router.use(
  authController.auth,
  authController.allowedTo("user", "admin", "manager"),
);

router
  .route("/applyCoupon")
  .put(
    zodValidatorMiddleware({ body: applyCartCouponSchema }),
    applyCouponToCart,
  );

router
  .route("/")
  .post(zodValidatorMiddleware({ body: cartAddItemSchema }), addProductToCart)
  .get(getLoggedUserCart)
  .delete(clearLoggedUserCart);

router
  .route("/:sku")
  .put(
    zodValidatorMiddleware({
      body: cartUpdateQuantitySchema,
      params: cartSkuParamsSchema,
    }),
    updateCartProductCount,
  )
  .delete(
    zodValidatorMiddleware({ params: cartSkuParamsSchema }),
    removeCartProduct,
  );

export default router;
