import {
  categoryParamsSchema,
  createCategorySchema,
  updateCategorySchema,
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
import {
  hasObjectFields,
  zodValidatorMiddleware,
} from "../middlewares/zodValidatorMiddleware.js";
import { imageFileSchema } from "../schemas/uploads/imageUpload.schema.js";
import subCategoryRoute from "./subCategoryRoute.js";

const router = express.Router();

const hasImage = (body: unknown, file: unknown): boolean =>
  (hasObjectFields(body) && Boolean(body.image)) || Boolean(file);

router.use("/:categoryId/subcategories", subCategoryRoute);

router
  .route("/")
  .get(getCategories)
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadCategoryImage,
    zodValidatorMiddleware(
      {
        body: createCategorySchema.partial({ image: true }),
        file: imageFileSchema.optional(),
      },
      {
        validate: ({ body, file }) =>
          hasImage(body, file)
            ? undefined
            : { field: "image", message: "Category image is required" },
      },
    ),
    setCategorySlug,
    resizeImage,
    createCategory,
  )
  .delete(deleteAll);

router
  .route("/:id")
  .get(zodValidatorMiddleware({ params: categoryParamsSchema }), getCategory)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadCategoryImage,
    zodValidatorMiddleware(
      {
        body: updateCategorySchema,
        file: imageFileSchema.optional(),
        params: categoryParamsSchema,
      },
      {
        validate: ({ body, file }) =>
          hasObjectFields(body) || file
            ? undefined
            : {
                field: "_form",
                message: "Provide a category name or image to update",
              },
      },
    ),
    setCategorySlug,
    resizeImage,
    updateCategory,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware({ params: categoryParamsSchema }),
    deleteCategory,
  );

export default router;
