import {
  categoryParamsRequestSchema,
  createCategoryRequestSchema,
  updateCategoryRequestSchema,
} from "@repo/zod";
import express from "express";

import * as authController from "../controllers/authController.js";
import {
  createCategory,
  deleteAll,
  deleteCategory,
  getCategories,
  getCategory,
  resizeImage,
  setCategorySlug,
  updateCategory,
  uploadCategoryImage,
} from "../controllers/categoryController.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";
import subCategoryRoute from "./subCategoryRoute.js";

const router = express.Router();

router.use("/:categoryId/subcategories", subCategoryRoute);

router
  .route("/")
  .get(getCategories)
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadCategoryImage,
    zodValidatorMiddleware(createCategoryRequestSchema, {
      getAdditionalInput: ({ file }) => (file ? { file } : {}),
    }),
    setCategorySlug,
    resizeImage,
    createCategory,
  )
  .delete(deleteAll);

router
  .route("/:id")
  .get(zodValidatorMiddleware(categoryParamsRequestSchema), getCategory)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadCategoryImage,
    zodValidatorMiddleware(updateCategoryRequestSchema, {
      getAdditionalInput: ({ file }) => (file ? { file } : {}),
    }),
    setCategorySlug,
    resizeImage,
    updateCategory,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware(categoryParamsRequestSchema),
    deleteCategory,
  );

export default router;
