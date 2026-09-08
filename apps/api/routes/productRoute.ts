import express from "express";
import {
  createProductSchema,
  productParamsSchema,
  updateProductSchema,
} from "@repo/zod";

import * as authController from "../controllers/authController.js";
import {
  createProduct,
  deleteProduct,
  getProduct,
  getProducts,
  updateProduct,
  setProductSlug,
  validateProductRelations,
} from "../controllers/productController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";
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
    zodValidatorMiddleware({ body: createProductSchema }),
    setProductSlug,
    validateProductRelations,
    createProduct,
  );

// router.use(idValidation);
router
  .route("/:id")
  .get(zodValidatorMiddleware({ params: productParamsSchema }), getProduct)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    zodValidatorMiddleware({
      body: updateProductSchema,
      params: productParamsSchema,
    }),
    setProductSlug,
    updateProduct,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware({ params: productParamsSchema }),
    deleteProduct,
  );

export default router;
