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
import { attachSingleUploadToBody } from "../middlewares/attachUploadToBody.js";
import { validate } from "../middlewares/requestValidation.js";
import { imageFileSchema } from "../schemas/uploads/imageUpload.schema.js";
import subCategoryRoute from "./subCategoryRoute.js";

const router = express.Router();

const createCategoryRequestSchema = createCategorySchema
  .partial({ image: true })
  .extend({ uploadedFile: imageFileSchema.optional() })
  .superRefine(({ image, uploadedFile }, context) => {
    if (!image && !uploadedFile) {
      context.addIssue({
        code: "custom",
        message: "صورة الفئة مطلوبة.",
        path: ["image"],
      });
    }
  })
  .transform(({ uploadedFile: _uploadedFile, ...body }) => body);

const updateCategoryRequestSchema = updateCategorySchema
  .extend({ uploadedFile: imageFileSchema.optional() })
  .superRefine((body, context) => {
    if (!body.image && !body.name && !body.uploadedFile) {
      context.addIssue({
        code: "custom",
        message: "أدخل اسم الفئة أو صورتها لتحديثها.",
        path: ["_form"],
      });
    }
  })
  .transform(({ uploadedFile: _uploadedFile, ...body }) => body);

router.use("/:categoryId/subcategories", subCategoryRoute);

router
  .route("/")
  .get(getCategories)
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadCategoryImage,
    attachSingleUploadToBody,
    validate({ body: createCategoryRequestSchema }),
    setCategorySlug,
    resizeImage,
    createCategory,
  )
  .delete(authController.auth, authController.allowedTo("admin"), deleteAll);

router
  .route("/:id")
  .get(validate({ params: categoryParamsSchema }), getCategory)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadCategoryImage,
    attachSingleUploadToBody,
    validate({
      body: updateCategoryRequestSchema,
      params: categoryParamsSchema,
    }),
    setCategorySlug,
    resizeImage,
    updateCategory,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    validate({ params: categoryParamsSchema }),
    deleteCategory,
  );

export default router;
