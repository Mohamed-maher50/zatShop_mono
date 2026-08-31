import express from "express";

import * as authController from "../controllers/authController.js";
import {
  checkoutSession,
  createCashOrder,
  filterOrdersForLoggedUser,
  getAllOrders,
  getSpecificOrder,
  updateOrderToDelivered,
  updateOrderToPaid,
} from "../controllers/orderService.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";
import {
  createCardOrderRequestSchema,
  createCashOrderRequestSchema,
  orderParamsRequestSchema,
} from "@repo/zod";

const router = express.Router();
router.use(authController.auth);

router.post(
  "/checkout-session/:cartId",
  zodValidatorMiddleware(createCardOrderRequestSchema),
  checkoutSession,
);

router
  .route("/:cartId")
  .post(
    authController.allowedTo("user", "admin"),
    zodValidatorMiddleware(createCashOrderRequestSchema),
    createCashOrder,
  );

router
  .route("/")
  .get(
    authController.allowedTo("user", "admin", "manager"),
    filterOrdersForLoggedUser,
    getAllOrders,
  );

router
  .route("/:id")
  .get(
    authController.allowedTo("user", "admin", "manager"),
    zodValidatorMiddleware(orderParamsRequestSchema),
    getSpecificOrder,
  );

router.patch(
  "/:id/pay",
  zodValidatorMiddleware(orderParamsRequestSchema),
  updateOrderToPaid,
);
router.patch(
  "/:id/deliver",
  zodValidatorMiddleware(orderParamsRequestSchema),
  updateOrderToDelivered,
);

export default router;
