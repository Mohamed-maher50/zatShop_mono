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
  createOrderSchema,
  orderCartParamsSchema,
  orderParamsSchema,
} from "@repo/zod";

const router = express.Router();
router.use(authController.auth);

router.post(
  "/checkout-session/:cartId",
  zodValidatorMiddleware({
    body: createOrderSchema,
    params: orderCartParamsSchema,
  }),
  checkoutSession,
);

router.route("/:cartId").post(
  authController.allowedTo("user", "admin"),
  zodValidatorMiddleware({
    body: createOrderSchema,
    params: orderCartParamsSchema,
  }),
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
    zodValidatorMiddleware({ params: orderParamsSchema }),
    getSpecificOrder,
  );

router.patch(
  "/:id/pay",
  zodValidatorMiddleware({ params: orderParamsSchema }),
  updateOrderToPaid,
);
router.patch(
  "/:id/deliver",
  zodValidatorMiddleware({ params: orderParamsSchema }),
  updateOrderToDelivered,
);

export default router;
