import express from "express";

import * as authController from "../controllers/authController.js";
import {
  createProduct,
  deleteProduct,
  getProduct,
  getProducts,
  updateProduct,
} from "../controllers/productController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
import {
  createProductValidator,
  deleteProductValidator,
  getProductValidator,
  updateProductValidator,
} from "../utils/validators/productValidator.js";
import reviewRoute from "./reviewRoute.js";

const router = express.Router();

// POST  /products/n1b1213ga2/reviews
// GET   /products/n1b1213ga2/reviews
// GET   /products/n1b1213ga2/reviews/jjh132hh4
router.use("/:productId/reviews", reviewRoute);

router
  .route("/")
  .get(executeDeletedMiddleware, getProducts)
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    createProductValidator,
    createProduct,
  );

// router.use(idValidation);
router
  .route("/:id")
  .get(getProductValidator, getProduct)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    updateProductValidator,
    updateProduct,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    deleteProductValidator,
    deleteProduct,
  );

export default router;
