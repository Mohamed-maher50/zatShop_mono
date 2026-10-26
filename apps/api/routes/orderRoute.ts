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
import { validate } from "../middlewares/requestValidation.js";
import {
  createOrderSchema,
  orderCartParamsSchema,
  orderParamsSchema,
} from "@repo/zod";

const router = express.Router();
router.use(authController.auth);

router.post(
  "/checkout-session/:cartId",
  validate({
    body: createOrderSchema,
    params: orderCartParamsSchema,
  }),
  checkoutSession,
);

router.route("/:cartId").post(
  authController.allowedTo("user", "admin"),
  validate({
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
    validate({ params: orderParamsSchema }),
    getSpecificOrder,
  );

router.patch(
  "/:id/pay",
  authController.allowedTo("admin", "manager"),
  validate({ params: orderParamsSchema }),
  updateOrderToPaid,
);
router.patch(
  "/:id/deliver",
  authController.allowedTo("admin", "manager"),
  validate({ params: orderParamsSchema }),
  updateOrderToDelivered,
);

export default router;
