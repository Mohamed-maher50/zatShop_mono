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
  resolveProductCategorySlug,
  resolveProductSearchFilters,
  saveUploadedProductImages,
  updateProduct,
  setProductSlug,
  uploadProductImages,
  validateProductRelations,
} from "../controllers/productController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
import { validate } from "../middlewares/requestValidation.js";
import reviewRoute from "./reviewRoute.js";

const router = express.Router();
// POST  /products/n1b1213ga2/reviews
// GET   /products/n1b1213ga2/reviews
// GET   /products/n1b1213ga2/reviews/jjh132hh4
router.use("/:productId/reviews", reviewRoute);

router
  .route("/")
  .get(
    executeDeletedMiddleware,
    resolveProductCategorySlug,
    resolveProductSearchFilters,
    getProducts,
  )
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    validate({ body: createProductSchema }),
    setProductSlug,
    validateProductRelations,
    createProduct,
  );

router.post(
  "/images",
  authController.auth,
  authController.allowedTo("admin", "manager"),
  uploadProductImages,
  saveUploadedProductImages,
);

// router.use(idValidation);
router
  .route("/:id")
  .get(validate({ params: productParamsSchema }), getProduct)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    validate({
      body: updateProductSchema,
      params: productParamsSchema,
    }),
    setProductSlug,
    updateProduct,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    validate({ params: productParamsSchema }),
    deleteProduct,
  );

export default router;
