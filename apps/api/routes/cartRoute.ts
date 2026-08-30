import express from "express";

import * as authController from "../controllers/authController.js";
import {
  addProductToCart,
  applyCouponToCart,
  clearLoggedUserCart,
  getLoggedUserCart,
  removeCartProduct,
  updateCartProductCount,
} from "../controllers/cartController.js";
import {
  createItemValidator,
  removeItemValidator,
  updateItemValidator,
} from "../utils/validators/cartValidator.js";

const router = express.Router();

router.use(
  authController.auth,
  authController.allowedTo("user", "admin", "manager"),
);

router.route("/applyCoupon").put(applyCouponToCart);

router
  .route("/")
  .post(createItemValidator, addProductToCart)
  .get(getLoggedUserCart)
  .delete(clearLoggedUserCart);

router
  .route("/:sku")
  .put(updateItemValidator, updateCartProductCount)
  .delete(removeItemValidator, removeCartProduct);

export default router;
