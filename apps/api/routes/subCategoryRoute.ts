import express from "express";
import {
  createSubcategorySchema,
  subcategoryParamsSchema,
  subcategoryParentParamsSchema,
  updateSubcategorySchema,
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
    zodValidatorMiddleware({ params: subcategoryParentParamsSchema }),
    createFilterObj,
    executeDeletedMiddleware,
    getSubCategories,
  )
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    setCategoryIdBody,
    zodValidatorMiddleware({
      body: createSubcategorySchema,
      params: subcategoryParentParamsSchema,
    }),
    setSubcategorySlug,
    createSubCategory,
  );
router
  .route("/:id")
  .get(
    zodValidatorMiddleware({ params: subcategoryParamsSchema }),
    getSubCategory,
  )
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    zodValidatorMiddleware({
      body: updateSubcategorySchema,
      params: subcategoryParamsSchema,
    }),
    setSubcategorySlug,
    updateSubCategory,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware({ params: subcategoryParamsSchema }),
    deleteSubCategory,
  );
export default router;
