import express from "express";
import {
  createSubcategoryRequestSchema,
  subcategoryParamsRequestSchema,
  subcategoryParentParamsRequestSchema,
  updateSubcategoryRequestSchema,
} from "@repo/zod";

import {
  getSubCategories,
  createSubCategory,
  getSubCategory,
  updateSubCategory,
  deleteSubCategory,
  setCategoryIdBody,
  createFilterObj,
  setSubcategorySlug,
} from "../controllers/subCategoryController.js";
import * as authController from "../controllers/authController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";

// mergeParams: allow us to access parameters on other routers
// ex: we access categoryId from category router
const router = express.Router({ mergeParams: true });

router
  .route("/")
  .get(
    zodValidatorMiddleware(subcategoryParentParamsRequestSchema),
    createFilterObj,
    executeDeletedMiddleware,
    getSubCategories,
  )
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    setCategoryIdBody,
    zodValidatorMiddleware(createSubcategoryRequestSchema),
    setSubcategorySlug,
    createSubCategory,
  );
router
  .route("/:id")
  .get(zodValidatorMiddleware(subcategoryParamsRequestSchema), getSubCategory)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    zodValidatorMiddleware(updateSubcategoryRequestSchema),
    setSubcategorySlug,
    updateSubCategory,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware(subcategoryParamsRequestSchema),
    deleteSubCategory,
  );
export default router;
