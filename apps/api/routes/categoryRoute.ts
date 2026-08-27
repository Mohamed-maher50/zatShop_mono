import express from "express";

import * as authController from "../controllers/authController.js";
import {
  createCategory,
  deleteAll,
  deleteCategory,
  getCategories,
  getCategory,
  resizeImage,
  updateCategory,
  uploadCategoryImage,
} from "../controllers/categoryController.js";
import subCategoryRoute from "./subCategoryRoute.js";
import {
  createCategoryValidator,
  deleteCategoryValidator,
  getCategoryValidator,
  updateCategoryValidator,
} from "../utils/validators/categoryValidator.js";

const router = express.Router();

router.use("/:categoryId/subcategories", subCategoryRoute);

router
  .route("/")
  .get(getCategories)
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    createCategoryValidator,
    createCategory,
  )
  .delete(deleteAll);

router
  .route("/:id")
  .get(getCategoryValidator, getCategory)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadCategoryImage,
    resizeImage,
    updateCategoryValidator,
    updateCategory,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    deleteCategoryValidator,
    deleteCategory,
  );

export default router;
